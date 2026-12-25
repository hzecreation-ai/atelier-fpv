import { buildAvecPiece, buildComplet, buildSans, moteur, tableau } from '../../../tests/jeux/builds';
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
  // 1,3 × 0,8 = 1,04 Ah ; 3 A × 4 = 12 A en vol stationnaire ; fourchette ± 15 %.
  it.each<[StyleVol, number, number, number]>([
    ['calme', 4.33333, 3.68333, 4.98333], // 1,04 ÷ 14,4 × 60
    ['freestyle', 2.6, 2.21, 2.99], // 1,04 ÷ 24 × 60
    ['course', 1.73333, 1.47333, 1.99333], // 1,04 ÷ 36 × 60
  ])('%s', (style, valeur, basse, haute) => {
    const temps = tempsVol(TROIS_AMPERES, style);
    expect(temps).toMatchObject({ qualite: 'approchee', manquants: [], explication: { cle: 'cal.temps_vol.tableau' } });
    verifier(temps, valeur, basse, haute);
  });

  it('garde la qualité « exacte » du courant', () => {
    const mesures = [{ gaz_pct: 10, poussee_g: 100, courant_a: 2 }, ...points];
    expect(tempsVol(buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, 1650), points: mesures }])), 'calme').qualite).toBe('exacte');
  });

  it('applique le facteur de correction (VOL-3)', () => {
    verifier(tempsVol(TROIS_AMPERES, 'freestyle', 1.5), 3.9, 3.315, 4.485);
    verifier(tempsVol(SANS_TABLEAU, 'calme', 0.5), 7.68021, 3.8401, 11.52031);
  });
});

describe('tempsVol sans tableau : repli par puissance moyenne', () => {
  // 1,04 Ah × 6 × 3,7 V = 23,088 Wh ; 170 W/kg × 0,5305 kg = 90,185 W en vol calme ; ± 50 %.
  it.each<[StyleVol, number, number, number]>([
    ['calme', 15.36042, 7.68021, 23.04064], // 23,088 ÷ 90,185 × 60
    ['freestyle', 9.21625, 4.60813, 13.82438], // × 1,2 ÷ 2
    ['course', 6.14417, 3.07208, 9.21625], // × 1,2 ÷ 3
  ])('%s', (style, valeur, basse, haute) => {
    const temps = tempsVol(SANS_TABLEAU, style);
    expect(temps).toMatchObject({
      qualite: 'tres_approximative',
      manquants: [{ role: 'moteur', donnee: 'poussee', nom: 'Moteur 2207' }],
      explication: { cle: 'cal.temps_vol.repli' },
    });
    verifier(temps, valeur, basse, haute);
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

  it.each([undefined, null, NaN, 0, -1, 1.5, 2, '1'])('quantité de batteries « %s » : citée une fois', (quantite) => {
    const temps = tempsVol(avecBatterie({}, quantite), 'calme');
    sansChiffre(temps);
    expect(temps.manquants).toEqual([{ role: 'batterie', donnee: 'quantite', nom: 'Lipo 6S' }]);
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
