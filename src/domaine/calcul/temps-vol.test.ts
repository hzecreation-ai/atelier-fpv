import { buildAvecPiece, buildComplet, buildSans, helice, moteur, tableau } from '../../../tests/jeux/builds';
import type { BuildResolu } from '../modele/build';
import type { StyleVol } from '../parametres';

import { tempsVol } from './temps-vol';

/** 530,5 g et 1300 mAh ; 132,625 g par moteur, soit 3 A (moitié de 6 A pour 265,25 g). */
const points = [{ gaz_pct: 30, poussee_g: 265.25, courant_a: 6 }, { gaz_pct: 100, poussee_g: 1650, courant_a: 40 }];
const TROIS_AMPERES = buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points }]));
const SANS_TABLEAU = buildAvecPiece('moteur', moteur());

function avecBatterie(caracteristiques: object, quantite: unknown): BuildResolu {
  const build = buildAvecPiece('batterie', { caracteristiques: { s: 6, capacite_mah: 1300, ...caracteristiques } });
  return { ...build, lignes: build.lignes.map((l) => (l.role === 'batterie' ? { ...l, quantite: quantite as number } : l)) };
}

function verifier(temps: ReturnType<typeof tempsVol>, valeur: number, basse: number, haute: number) {
  expect(temps.valeur).toBeCloseTo(valeur, 4);
  expect(temps.fourchette_min?.basse).toBeCloseTo(basse, 4);
  expect(temps.fourchette_min?.haute).toBeCloseTo(haute, 4);
}

describe('tempsVol avec un tableau de poussée', () => {
  // 1,3 × 0,8 = 1,04 Ah ; 3 A × 4 = 12 A en vol stationnaire ; sous le tableau : − 25 % / + 30 %.
  it.each<[StyleVol, number, number, number]>([
    ['calme', 4.33333, 3.25, 5.63333], // 1,04 ÷ 14,4 × 60
    ['freestyle', 2.6, 1.95, 3.38], // 1,04 ÷ 24 × 60
    ['course', 1.73333, 1.3, 2.25333], // 1,04 ÷ 36 × 60
  ])('%s', (style, valeur, basse, haute) => {
    const temps = tempsVol(TROIS_AMPERES, style);
    expect(temps).toMatchObject({ qualite: 'approchee', manquants: [], explication: { cle: 'cal.temps_vol.tableau' } });
    verifier(temps, valeur, basse, haute);
  });

  // 2 + 32,625 ÷ 100 × (5 − 2) = 2,97875 A ; 1,04 ÷ (2,97875 × 8) × 60 ; − 25 % / + 15 %.
  it.each([
    ['tableau exact', 3.6, 'exacte'],
    ['tableau approché : la marge suit la lecture, pas la qualité', 4, 'approchee'],
  ] as const)('entre deux mesures, %s', (_cas, pas_po, qualite) => {
    const mesures = [[10, 100, 2], [20, 200, 5], [100, 1650, 40]].map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
    const temps = tempsVol(buildAvecPiece('moteur', moteur([{ ...tableau(5.1, pas_po, 3, 6, 1650), points: mesures }])), 'freestyle');
    expect(temps.qualite).toBe(qualite);
    verifier(temps, 2.6185, 1.9639, 3.0113);
  });

  it('applique le facteur de correction (VOL-3)', () => {
    verifier(tempsVol(TROIS_AMPERES, 'freestyle', 1.5), 3.9, 2.925, 5.07);
    verifier(tempsVol(SANS_TABLEAU, 'calme', 0.5), 4.3521, 2.17605, 6.52815);
  });
});

describe('tempsVol sans tableau : repli par puissance moyenne', () => {
  // 1,04 Ah × 6 × 3,7 V = 23,088 Wh ; 250 W/kg × 0,5305 kg = 132,625 W en vol stationnaire ; ± 50 %.
  it.each<[StyleVol, number, number, number]>([
    ['calme', 8.7042, 4.3521, 13.0564], // 23,088 ÷ (132,625 × 1,2) × 60
    ['freestyle', 5.2225, 2.6113, 7.8338], // × 2
    ['course', 3.4817, 1.7408, 5.2225], // × 3
  ])('%s', (style, valeur, basse, haute) => {
    const temps = tempsVol(SANS_TABLEAU, style);
    expect(temps).toMatchObject({
      qualite: 'tres_approximative',
      manquants: [{ role: 'moteur', donnee: 'poussee', nom: 'Moteur 2207' }],
      explication: { cle: 'cal.temps_vol.repli' },
    });
    verifier(temps, valeur, basse, haute);
  });

  it.each([
    [5.1, 500], [4, 500], [3.9, 600], [1.22, 600], [undefined, 600], [NaN, 600], [-5, 600],
  ])('hélice de %s pouces, freestyle : %s W/kg', (diametre_po, puissance_w_kg) => {
    const { lignes } = SANS_TABLEAU;
    const build = { ...SANS_TABLEAU, lignes: lignes.map((l) => (l.role === 'helice' ? { ...l, piece: helice(diametre_po, 3.6, 3) } : l)) };
    const temps = tempsVol(build, 'freestyle');
    expect(temps.explication.parametres).toMatchObject({ puissance_w_kg });
    // 23,088 Wh ÷ (0,5305 kg × puissance) × 60
    expect(temps.valeur).toBeCloseTo(2611.2535 / puissance_w_kg, 4);
  });

  it('poussée saisie sans tableau : repli, car elle ne donne pas le courant', () => {
    expect(tempsVol({ ...SANS_TABLEAU, poussee_saisie_g: 1650 }, 'calme').qualite).toBe('tres_approximative');
  });

  it('tableau incohérent : repli, jamais le chiffre du tableau', () => {
    const inverses = points.map((p, i) => ({ ...p, courant_a: points[1 - i].courant_a }));
    const temps = tempsVol(buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points: inverses }])), 'calme');
    expect(temps).toMatchObject({ qualite: 'tres_approximative', manquants: [{ role: 'moteur', donnee: 'courant_a' }] });
  });
});

describe('tempsVol : pas de chiffre', () => {
  function sansChiffre(temps: ReturnType<typeof tempsVol>) {
    expect(temps.valeur).toBeUndefined();
    expect(temps.fourchette_min).toBeUndefined();
    expect(temps.qualite).toBe('manquante');
  }

  it('trop lourd pour voler : alerte, sans repli', () => {
    for (const build of [TROIS_AMPERES, SANS_TABLEAU]) {
      const temps = tempsVol({ ...build, poussee_saisie_g: 130 }, 'calme');
      sansChiffre(temps);
      expect(temps).toMatchObject({ alerte: 'ne_vole_pas', manquants: [], explication: { cle: 'cal.courant.ne_vole_pas' } });
    }
  });

  it.each([undefined, null, NaN, Infinity, 0, -1300, '1300'])('capacité « %s »', (capacite_mah) => {
    const temps = tempsVol(avecBatterie({ capacite_mah }, 1), 'calme');
    sansChiffre(temps);
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 'capacite_mah', nom: 'Lipo 6S' }]);
  });

  it.each([undefined, null, NaN, Infinity, 0, -6, 1.5, '6'])('nombre d’éléments « %s »', (s) => {
    const temps = tempsVol(avecBatterie({ s }, 1), 'calme');
    sansChiffre(temps);
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 's', nom: 'Lipo 6S' }]);
  });

  it.each([undefined, null, NaN, 0, -1, 1.5, '1'])('quantité de batteries « %s » : citée une fois', (quantite) => {
    const temps = tempsVol(avecBatterie({}, quantite), 'calme');
    sansChiffre(temps);
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 'quantite', nom: 'Lipo 6S' }]);
  });

  it('plusieurs batteries : texte dédié, rien à citer', () => {
    const temps = tempsVol(avecBatterie({}, 2), 'calme');
    sansChiffre(temps);
    expect(temps).toMatchObject({ manquants: [], explication: { cle: 'cal.temps_vol.plusieurs_batteries' } });
  });

  it('plusieurs batteries et une autre donnée manquante : elle seule est citée', () => {
    const temps = tempsVol(avecBatterie({ capacite_mah: undefined }, 2), 'calme');
    sansChiffre(temps);
    expect(temps.explication.cle).toBe('cal.temps_vol.manquant');
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 'capacite_mah', nom: 'Lipo 6S' }]);
  });

  it('batterie absente : citée une fois', () => {
    const temps = tempsVol(buildSans('batterie'), 'calme');
    sansChiffre(temps);
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 'piece' }]);
  });

  it('poids inconnu : chaque pièce citée, même du même rôle', () => {
    const build = buildComplet();
    const lignes = [...build.lignes, ...['Vis', 'Antenne'].map((libelle_divers) => ({ role: 'divers' as const, quantite: 1, libelle_divers }))];
    const temps = tempsVol({ ...build, lignes }, 'calme');
    sansChiffre(temps);
    expect(temps.manquants.map((m) => m.nom)).toEqual(['Vis', 'Antenne']);
  });

  it.each([undefined, 'cinema', 'constructor'])('style « %s »', (style) => {
    const temps = tempsVol(TROIS_AMPERES, style as StyleVol);
    sansChiffre(temps);
    expect(temps.explication.cle).toBe('cal.temps_vol.style_manquant');
  });

  it.each([0, -1, NaN, Infinity])('facteur de correction « %s »', (facteur) => {
    const temps = tempsVol(TROIS_AMPERES, 'calme', facteur);
    sansChiffre(temps);
    expect(temps.explication.cle).toBe('cal.temps_vol.correction_invalide');
  });
});
