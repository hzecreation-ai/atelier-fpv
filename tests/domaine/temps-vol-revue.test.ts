/**
 * Tests de la revue du ticket 003 : temps recalculés à la main (sans reprendre le code), limites
 * exactes, données absurdes venues d'une base ou d'un import, et bon sens sur des builds tirés au hasard.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import type { BuildResolu, LigneBuild, RoleBuild } from '@/domaine/modele/build';
import type { StyleVol } from '@/domaine/parametres';

import { buildAvecPiece, buildComplet, helice, moteur, tableau } from '../jeux/builds';

const STYLES = ['calme', 'freestyle', 'course'] as const;
type Attendu = Record<StyleVol, [valeur: number, basse: number, haute: number]>;
type Mesure = [gaz_pct: unknown, poussee_g: unknown, courant_a: unknown];

/** Remplace des champs de la pièce d'un rôle, sans contrôle de type (données abîmées). */
function modifier(build: BuildResolu, role: RoleBuild, champs: object, caracteristiques: object = {}): BuildResolu {
  return {
    ...build,
    lignes: build.lignes.map((l) =>
      l.role === role && l.role !== 'divers'
        ? ({ ...l, piece: { ...l.piece, ...champs, caracteristiques: { ...l.piece?.caracteristiques, ...caracteristiques } } } as LigneBuild)
        : l,
    ),
  };
}

function avecMesures(mesures: readonly Mesure[], build = buildComplet()): BuildResolu {
  const points = mesures.map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
  return modifier(build, 'moteur', {}, { poussee: [{ ...tableau(5.1, 3.6, 3, 6, null), points }] });
}

function verifier(build: BuildResolu, attendu: Attendu) {
  for (const style of STYLES) {
    const { valeur, fourchette_min } = tempsVol(build, style);
    const [centre, basse, haute] = attendu[style];
    expect(valeur).toBeCloseTo(centre, 4);
    expect(fourchette_min?.basse).toBeCloseTo(basse, 4);
    expect(fourchette_min?.haute).toBeCloseTo(haute, 4);
  }
}

const CINQ_POUCES: BuildResolu = {
  id: 'c5', nom: '5 pouces du catalogue',
  lignes: [
    'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3',
    'esc-speedybee-bls-55a-30x30', 'fc-speedybee-f405-v4-30x30', 'batterie-tattu-r-line-v6-6s-1300-160c-st',
    'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
  ].map((id) => {
    const piece = chargerCatalogue().pieceParId(id);
    return { role: piece?.categorie, quantite: 1, piece } as LigneBuild;
  }),
};

// 6,2 + 4 × 1,45 + 4 × 0,16 + 4,1 (carte tout-en-un) + 1,5 + 8,2 = 26,44 g
const WHOOP_AIO: BuildResolu = {
  id: 'w', nom: 'Whoop 1S, carte tout-en-un',
  lignes: [
    { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: 6.2, caracteristiques: {} } },
    { role: 'moteur', quantite: 4, piece: { ...moteur([{ helice: { diametre_po: 1.22, pas_po: 0.8, pales: 3 }, s: 1, points: [{ gaz_pct: 50, poussee_g: 8, courant_a: 0.8 }, { gaz_pct: 100, poussee_g: 18.5, courant_a: 2.6 }] }]), poids_g: 1.45 } },
    { role: 'helice', quantite: 4, piece: { ...helice(1.22, 0.8, 3), poids_g: 0.16 } },
    { role: 'fc', quantite: 1, piece: { id: 'a', categorie: 'fc', nom: 'AIO', poids_g: 4.1, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 5 } } },
    { role: 'camera', quantite: 1, piece: { id: 'k', categorie: 'camera', nom: 'Caméra', poids_g: 1.5, caracteristiques: {} } },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo 1S', poids_g: 8.2, caracteristiques: { s: 1, capacite_mah: 300 } } },
  ],
};

describe('recalculs à la main de la revue', () => {
  it('5 pouces du catalogue, sous la première mesure puis par le repli', () => {
    // 131,8 g ; 8,23 × 131,8 ÷ 864 = 1,255456 A
    verifier(CINQ_POUCES, { calme: [10.3548, 7.7661, 13.4612], freestyle: [6.2129, 4.6597, 8.0767], course: [4.1419, 3.1064, 5.3845] });
    // 23,088 Wh ÷ (250 × style × 0,5272 kg) × 60
    verifier(modifier(CINQ_POUCES, 'moteur', {}, { poussee: undefined }), { calme: [8.7587, 4.3794, 13.1381], freestyle: [5.2552, 2.6276, 7.8829], course: [3.5035, 1.7517, 5.2552] });
  });

  it('même quad alourdi à 4 000 g : entre deux mesures du vrai tableau', () => {
    const lourd = modifier(CINQ_POUCES, 'chassis', { poids_g: 136.5 + 4000 - 527.2 });
    // 1 000 g ; 8,23 + (1000 − 864) ÷ (1021 − 864) × (11,86 − 8,23) = 11,374459 A
    expect(courantStationnaire(lourd)).toMatchObject({ lecture: 'dans_tableau', valeur: expect.closeTo(11.374459, 5) });
    verifier(lourd, { calme: [1.1429, 0.8572, 1.3143], freestyle: [0.6857, 0.5143, 0.7886], course: [0.4572, 0.3429, 0.5257] });
  });

  it('build d’exemple entre deux mesures, les trois styles', () => {
    // Haut : valeur centrale du repli, plus grande que + 15 % (ticket 040).
    verifier(avecMesures([[10, 100, 2], [20, 200, 5], [100, 1650, 40]]), { calme: [4.3642, 3.2732, 8.7042], freestyle: [2.6185, 1.9639, 5.2225], course: [1.7457, 1.3093, 3.4817] });
  });

  it('repli de chaque côté de 4,0 pouces, les trois styles', () => {
    const sansTableau = modifier(buildComplet(), 'moteur', {}, { poussee: undefined });
    verifier(modifier(sansTableau, 'helice', {}, { diametre_po: 4 }), { calme: [8.7042, 4.3521, 13.0564], freestyle: [5.2225, 2.6113, 7.8338], course: [3.4817, 1.7408, 5.2225] });
    verifier(modifier(sansTableau, 'helice', {}, { diametre_po: 3.9 }), { calme: [7.2535, 3.6268, 10.8803], freestyle: [4.3521, 2.1761, 6.5282], course: [2.9014, 1.4507, 4.3521] });
  });

  it('whoop avec carte tout-en-un : même temps avec ou sans tableau (ticket 040)', () => {
    expect(poidsTotal(WHOOP_AIO).avecBatterie.valeur).toBe(26.44);
    // 0,888 Wh ÷ (300 W/kg × style × 0,02644 kg) × 60
    verifier(WHOOP_AIO, { calme: [5.5976, 2.7988, 8.3964], freestyle: [3.3585, 1.6793, 5.0378], course: [2.239, 1.1195, 3.3585] });
    verifier(modifier(WHOOP_AIO, 'moteur', {}, { poussee: undefined }), { calme: [5.5976, 2.7988, 8.3964], freestyle: [3.3585, 1.6793, 5.0378], course: [2.239, 1.1195, 3.3585] });
  });
});

describe('limites exactes du poids (132,625 g par moteur)', () => {
  it.each<[string, Mesure[], number, 'dans_tableau' | 'sous_tableau', number]>([
    ['égal à la première mesure', [[20, 132.625, 1.5], [100, 1650, 40]], 1.5, 'dans_tableau', 1.15],
    ['juste sous la première mesure', [[20, 132.626, 1.5], [100, 1650, 40]], 1.49999, 'sous_tableau', 1.3],
    ['égal à la dernière mesure', [[50, 60, 1], [100, 132.625, 1.5]], 1.5, 'dans_tableau', 1.15],
  ])('%s', (_cas, mesures, courant_a, lecture, haut) => {
    const build = avecMesures(mesures);
    const courant = courantStationnaire(build);
    expect(courant.lecture).toBe(lecture);
    expect(courant.valeur).toBeCloseTo(courant_a, 4);
    const temps = tempsVol(build, 'calme');
    expect(temps.alerte).toBeUndefined();
    expect((temps.fourchette_min?.haute ?? 0) / (temps.valeur ?? 1)).toBeCloseTo(haut, 5);
  });

  it('juste au-delà de la dernière mesure : ne vole pas, aucun chiffre', () => {
    const temps = tempsVol(avecMesures([[50, 60, 2], [100, 132.624, 5]]), 'calme');
    expect(temps).toMatchObject({ alerte: 'ne_vole_pas', qualite: 'manquante', manquants: [] });
    expect(temps.valeur).toBeUndefined();
    expect(temps.fourchette_min).toBeUndefined();
  });
});

const ABSURDES = [undefined, null, NaN, Infinity, -Infinity, -5, 0, '7', '', {}, [], true];
const montrer = (v: unknown) => (typeof v === 'object' ? JSON.stringify(v) : typeof v === 'string' ? `'${v}'` : String(v));

describe('données absurdes : jamais un chiffre faux', () => {
  const REPLI = tempsVol(modifier(buildComplet(), 'moteur', {}, { poussee: undefined }), 'freestyle').valeur;

  it.each(ABSURDES.map((v) => [montrer(v), v]))('%s : aucun temps si poids, capacité, S ou correction illisible', (_nom, v) => {
    const cas: [string, BuildResolu][] = [
      ['capacite_mah', modifier(buildComplet(), 'batterie', {}, { capacite_mah: v })],
      ['s', modifier(buildComplet(), 'batterie', {}, { s: v })],
      ...(['chassis', 'moteur', 'helice', 'fc', 'batterie'] as const).map((role): [string, BuildResolu] => ['poids_g', modifier(buildComplet(), role, { poids_g: v })]),
    ];
    for (const [donnee, build] of cas) {
      const temps = tempsVol(build, 'freestyle');
      expect(temps).toMatchObject({ qualite: 'manquante', manquants: [{ donnee }] });
      expect(temps.valeur).toBeUndefined();
      expect(temps.fourchette_min).toBeUndefined();
    }
    if (v !== undefined) {
      expect(tempsVol(buildComplet(), 'freestyle', v as number)).toMatchObject({ qualite: 'manquante', explication: { cle: 'cal.temps_vol.correction_invalide' } });
    }
  });

  it.each(ABSURDES.map((v) => [montrer(v), v]))('%s dans le tableau : repli annoncé, ou mesure ignorée et « approchee »', (_nom, v) => {
    const replis = [
      avecMesures([[50, 600, 9], [100, v, 40]]), // plein gaz illisible
      avecMesures([[50, 600, v], [100, 1650, v]]), // aucun courant
      modifier(buildComplet(), 'moteur', {}, { poussee: [{ ...tableau(5.1, 3.6, 3, 6, 1650), s: v }] }),
      modifier(buildComplet(), 'moteur', {}, { poussee: [{ ...tableau(5.1, 3.6, 3, 6, 1650), helice: { diametre_po: v, pas_po: 3.6, pales: 3 } }] }),
    ];
    for (const build of replis) {
      const temps = tempsVol(build, 'freestyle');
      expect(temps.qualite).toBe('tres_approximative');
      expect(temps.manquants).toHaveLength(1);
      expect(temps.valeur).toBe(REPLI);
    }
    // Mesure abîmée entre deux bonnes : 1,489375 A comme sans elle.
    for (const abimee of [[15, v, 1.5], [15, 150, v]] as Mesure[]) {
      const temps = tempsVol(avecMesures([[10, 100, 1], abimee, [20, 200, 2.5], [100, 1650, 40]]), 'freestyle');
      expect(temps.qualite).toBe('approchee');
      expect(temps.valeur).toBeCloseTo(5.2371, 4);
    }
  });

  // Remarque M1 de la revue, corrigée au ticket 038.
  it.each<[string, BuildResolu]>([
    ['courant infime', avecMesures([[50, 600, 1e-6], [100, 1650, 40]])],
    ['capacité infime', modifier(buildComplet(), 'batterie', {}, { capacite_mah: 1e-6 })],
    ['capacité démesurée', modifier(buildComplet(), 'batterie', {}, { capacite_mah: 1e305 })],
  ])('%s : jamais 0 ni l’infini', (_cas, build) => {
    const temps = tempsVol(build, 'freestyle');
    expect(temps).toEqual({ qualite: 'manquante', manquants: [], explication: { cle: 'cal.temps_vol.non_calculable', parametres: {} } });
  });
});

// BUG-003, corrigé au ticket 038 : structure abîmée (et non valeur abîmée). Suite : structure-abimee.test.ts.
it.each<[string, BuildResolu]>([
  ['caracteristiques de la batterie à null', buildAvecPiece('batterie', { caracteristiques: null })],
  ['caracteristiques du moteur à null', buildAvecPiece('moteur', { caracteristiques: null })],
  ['poussee qui n’est pas une liste', modifier(buildComplet(), 'moteur', {}, { poussee: {} })],
  ['tableau de poussée à null', modifier(buildComplet(), 'moteur', {}, { poussee: [null] })],
  ['points qui ne sont pas une liste', modifier(buildComplet(), 'moteur', {}, { poussee: [{ ...tableau(5.1, 3.6, 3, 6, 1650), points: 'abc' }] })],
  ['mesure à null', modifier(buildComplet(), 'moteur', {}, { poussee: [{ ...tableau(5.1, 3.6, 3, 6, 1650), points: [null] }] })],
])('BUG-003, %s : pas d’exception', (_cas, build) => {
  expect(() => pousseeMaxDuBuild(build)).not.toThrow();
  expect(() => tempsVol(build, 'freestyle')).not.toThrow();
});

/** Générateur à graine fixe (mulberry32) : les mêmes builds à chaque passage. */
function hasard(graine: number): () => number {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('bon sens sur 5 000 builds tirés au hasard (graine fixe)', () => {
  const tirage = hasard(20261225);
  const entre = (min: number, max: number) => min + tirage() * (max - min);

  /** Tableau croissant dont le premier point va du ralenti à la moitié des gaz, mélangé. */
  function mesuresAuHasard(): Mesure[] {
    const max_g = entre(15, 2500);
    const max_a = entre(1, 60);
    const nombre = 2 + Math.floor(tirage() * 8);
    const depart = entre(0.02, 0.5);
    return Array.from({ length: nombre }, (_, i): Mesure => {
      const part = depart + ((1 - depart) * i) / (nombre - 1);
      return [i === nombre - 1 ? 100 : part * 100, max_g * part, max_a * part ** 1.5];
    }).sort(() => tirage() - 0.5);
  }

  const minutes = (build: BuildResolu, style: StyleVol = 'freestyle') => tempsVol(build, style);

  /** `expect` seulement en cas d'écart : 80 000 comparaisons, la moitié du temps du test (BUG-010). `NaN` échoue. */
  function auMoins(plus: number | undefined, moins: number | undefined, strict = false) {
    const [a, b] = [plus ?? NaN, moins ?? NaN];
    if (!(strict ? a > b : a >= b)) expect(`${a} ${strict ? '>' : '>='} ${b}`).toBe('vrai');
  }

  it('fourchette ordonnée, styles ordonnés, effet du poids et de la capacité', () => {
    const vus = { dans_tableau: 0, sous_tableau: 0, repli: 0, ne_vole_pas: 0, au_dela_tableau: 0, courant_inconnu: 0 };
    for (let i = 0; i < 5000; i++) {
      const avecTableau = tirage() < 0.8;
      const capacite_mah = entre(200, 6000);
      const chassis_g = entre(1, 3000);
      let build = modifier(buildComplet(), 'batterie', {}, { capacite_mah });
      build = modifier(build, 'chassis', { poids_g: chassis_g });
      build = avecTableau ? avecMesures(mesuresAuHasard(), build) : modifier(build, 'moteur', {}, { poussee: undefined });

      const temps = STYLES.map((style) => minutes(build, style));
      const lecture = courantStationnaire(build).lecture;
      vus[temps[0].alerte ?? lecture ?? 'repli']++;

      const leger = minutes(modifier(build, 'chassis', { poids_g: chassis_g * entre(0.3, 1) }));
      if (temps[1].valeur === undefined) {
        const pousseeMax_g = pousseeMaxDuBuild(build).valeur ?? Infinity;
        auMoins(poidsTotal(build).avecBatterie.valeur ?? 0, pousseeMax_g, true);
        continue;
      }
      for (const { valeur, fourchette_min } of temps) {
        auMoins(valeur, fourchette_min?.basse, true);
        auMoins(fourchette_min?.haute, valeur, true);
        auMoins(fourchette_min?.basse, 0, true);
      }
      const [calme, freestyle, course] = temps.map((t) => t.valeur ?? NaN);
      auMoins(calme, freestyle, true);
      auMoins(freestyle, course, true);

      const plusGrosse = minutes(modifier(build, 'batterie', {}, { capacite_mah: capacite_mah * entre(1, 3) }));
      auMoins(plusGrosse.valeur, freestyle);
      // Plus léger : jamais moins de temps, ni au centre ni dans la fourchette.
      auMoins(leger.valeur, freestyle);
      auMoins(leger.fourchette_min?.basse, temps[1].fourchette_min?.basse);
      auMoins(leger.fourchette_min?.haute, temps[1].fourchette_min?.haute);
    }
    // Sans cela, le tirage pourrait ne passer que par un seul cas de calcul.
    // Sans poussée saisie, le quad ne vole pas : jamais « au-delà du tableau » ; tous les courants sont lisibles.
    const { au_dela_tableau, courant_inconnu, ...atteints } = vus;
    expect(au_dela_tableau + courant_inconnu).toBe(0);
    expect(Math.min(...Object.values(atteints))).toBeGreaterThan(200);
  });

  it('pas de saut de la valeur en passant la première mesure', () => {
    const autour = [132.624, 132.626].map((g) => tempsVol(avecMesures([[30, g, 3], [60, 600, 12], [100, 1650, 40]]), 'freestyle').valeur ?? NaN);
    expect(autour[0] / autour[1]).toBeCloseTo(1, 3);
  });

  // Remarque M2 de la revue, tranchée par le PO au ticket 038 (règle 1).
  it('quad au-delà du tableau malgré une poussée saisie : aucun temps, pas de repli', () => {
    const build = { ...modifier(buildComplet(), 'chassis', { poids_g: 6700 - 410 }), poussee_saisie_g: 3000 };
    expect(tempsVol(build, 'freestyle')).toMatchObject({ qualite: 'manquante', manquants: [], explication: { cle: 'cal.temps_vol.au_dela_tableau' } });
  });
});

describe('plein gaz mesuré deux fois (changement sur le 002)', () => {
  const double = (a: number, b: number) => avecMesures([[50, 600, 9], [100, a, 40], [100, b, 40]]);

  it('la plus faible poussée, dans les deux ordres', () => {
    expect(pousseeMaxDuBuild(double(1650, 1500)).valeur).toBe(6000);
    expect(pousseeMaxDuBuild(double(1500, 1650)).valeur).toBe(6000);
  });

  it('une seule mesure à plein gaz : inchangé', () => {
    expect(pousseeMaxDuBuild(buildAvecPiece('moteur', moteur([tableau(5.1, 3.6, 3, 6, 1650)])))).toMatchObject({ valeur: 6600, qualite: 'exacte' });
  });
});
