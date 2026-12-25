/**
 * Temps de vol de trois quads réalistes, calculés à la main. Le 5 pouces est fait des vraies
 * pièces du catalogue embarqué ; les deux autres ont des valeurs inventées mais plausibles.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { StyleVol } from '@/domaine/parametres';

import { buildAio, helice, moteur, tableau } from '../jeux/builds';

const IDS_5_POUCES = [
  'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3',
  'esc-speedybee-bls-55a-30x30', 'fc-speedybee-f405-v4-30x30', 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
];

const CINQ_POUCES: BuildResolu = {
  id: 'b5', nom: '5 pouces 6S du catalogue',
  lignes: IDS_5_POUCES.map((id) => {
    const piece = chargerCatalogue().pieceParId(id);
    // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
    return { role: piece?.categorie, quantite: 1, piece } as LigneBuild;
  }),
};

/** Quad réduit aux lignes utiles : `reste_g` regroupe tout sauf moteurs, hélices et batterie. */
function quad(
  reste_g: number, moteur_g: number, helice_g: number, dimensions: [number, number, number],
  batterie: { poids_g: number; s: number; capacite_mah: number }, mesures: [number, number, number][],
): BuildResolu {
  const { poids_g, ...caracteristiques } = batterie;
  const points = mesures.map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
  return {
    id: 'q', nom: 'Quad',
    lignes: [
      { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: reste_g - 1, caracteristiques: {} } },
      { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 1, caracteristiques: {} } },
      { role: 'moteur', quantite: 4, piece: { ...moteur([{ ...tableau(...dimensions, batterie.s, null), points }]), poids_g: moteur_g } },
      { role: 'helice', quantite: 4, piece: { ...helice(...dimensions), poids_g: helice_g } },
      { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo', poids_g, caracteristiques } },
    ],
  };
}

// 90,1 + 4 × 14,2 + 4 × 1,9 + 78,5 = 233 g
const TROIS_POUCES_ET_DEMI = quad(90.1, 14.2, 1.9, [3.5, 2, 3], { poids_g: 78.5, s: 4, capacite_mah: 850 }, [[50, 150, 3], [100, 462, 15]]);
// 9,8 + 4 × 1,45 + 4 × 0,16 + 8,2 = 24,44 g
const WHOOP = quad(9.8, 1.45, 0.16, [1.22, 0.8, 3], { poids_g: 8.2, s: 1, capacite_mah: 300 }, [[50, 8, 0.8], [100, 18.5, 2.6]]);

describe('temps de vol de quads réalistes', () => {
  it.each<[string, BuildResolu, number, number, Record<StyleVol, number>]>([
    // 527,2 ÷ 4 = 131,8 g ; 8,23 × 131,8 ÷ 864 ; 1,04 Ah ÷ (× 4 × style) × 60
    ['5 pouces 6S 1300 mAh', CINQ_POUCES, 527.2, 1.255456, { calme: 10.3548, freestyle: 6.2129, course: 4.1419 }],
    // 58,25 g ; 3 × 58,25 ÷ 150 ; 0,68 Ah
    ['3,5 pouces 4S 850 mAh', TROIS_POUCES_ET_DEMI, 233, 1.165, { calme: 7.2961, freestyle: 4.3777, course: 2.9185 }],
    // 6,11 g ; 0,8 × 6,11 ÷ 8. Temps par le repli (ticket 040) : 0,888 Wh ÷ (300 × style × 0,02444 kg) × 60
    ['whoop 65 mm 1S 300 mAh', WHOOP, 24.44, 0.611, { calme: 6.0556, freestyle: 3.6334, course: 2.4223 }],
  ])('%s', (_nom, build, poids_g, courant_a, minutes) => {
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(poids_g, 6);
    const courant = courantStationnaire(build);
    expect(courant).toMatchObject({ qualite: 'approchee', explication: { cle: 'cal.courant.sous_tableau' } });
    expect(courant.valeur).toBeCloseTo(courant_a, 5);
    for (const style of ['calme', 'freestyle', 'course'] as const) {
      const temps = tempsVol(build, style);
      expect(temps.qualite).toBe(build === WHOOP ? 'tres_approximative' : 'approchee');
      expect(temps.valeur).toBeCloseTo(minutes[style], 3);
    }
  });
});

/** Même build, moteur sans tableau de poussée. */
function sansTableau(build: BuildResolu): BuildResolu {
  return {
    ...build,
    lignes: build.lignes.map((l) => (l.role === 'moteur' ? { ...l, piece: { ...l.piece!, caracteristiques: {} } } : l)),
  };
}

function verifier(build: BuildResolu, style: StyleVol, valeur: number, basse: number, haute: number) {
  const temps = tempsVol(build, style);
  expect(temps.valeur).toBeCloseTo(valeur, 4);
  expect(temps.fourchette_min?.basse).toBeCloseTo(basse, 4);
  expect(temps.fourchette_min?.haute).toBeCloseTo(haute, 4);
}

// Les exemples du PO sur le build de test (530,5 g) sont dans src/domaine/calcul/temps-vol.test.ts.
describe('exemples du PO (ticket 003, réponse 5)', () => {
  it.each<[string, BuildResolu, StyleVol, number, number, number]>([
    ['5 pouces du catalogue', CINQ_POUCES, 'calme', 10.3548, 7.7661, 13.4612],
    ['5 pouces du catalogue', CINQ_POUCES, 'freestyle', 6.2129, 4.6597, 8.0767],
    ['5 pouces du catalogue', CINQ_POUCES, 'course', 4.1419, 3.1064, 5.3845],
    ['3,5 pouces sans tableau', sansTableau(TROIS_POUCES_ET_DEMI), 'freestyle', 4.3193, 2.1597, 6.479],
    ['whoop sans tableau', sansTableau(WHOOP), 'freestyle', 3.6334, 1.8167, 5.4501],
  ])('%s, %s', (_nom, build, style, valeur, basse, haute) => {
    verifier(build, style, valeur, basse, haute);
  });
});

describe('carte tout-en-un (ADR 0011)', () => {
  // 512,4 g ÷ 4 = 128,1 g ; 9 A × 128,1 ÷ 600 = 1,9215 A ; 1,04 ÷ (1,9215 × 8) × 60 ; − 25 % ; haut : repli (ticket 040)
  it.each<[string, object | undefined]>([
    ['rôles intégrés déclarés', undefined],
    ['rôles intégrés non déclarés', {}],
  ])('%s : poids compté une fois, temps de vol calculé', (_cas, caracteristiques) => {
    const build = buildAio(caracteristiques);
    expect(tempsVol(build, 'freestyle').manquants).toEqual([]);
    verifier(build, 'freestyle', 4.05933, 3.0445, 5.40703);
    // Repli : 23,088 Wh ÷ (500 W/kg × 0,5124 kg) × 60 ; ± 50 %
    verifier(sansTableau(build), 'freestyle', 5.40703, 2.70351, 8.11054);
  });
});
