/**
 * Trois quads 5 pouces faits de pièces du catalogue livré (ticket 006), avec trois moteurs
 * différents. Poids, poussée et courant attendus sont calculés à la main depuis les fiches des
 * fabricants : une donnée changée par erreur dans le catalogue fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

function buildDuCatalogue(nom: string, ids: readonly string[]): BuildResolu {
  return {
    id: nom,
    nom,
    lignes: ids.map((id) => {
      const piece = chargerCatalogue().pieceParId(id);
      if (!piece) throw new Error(`Pièce absente du catalogue : ${id}`);
      // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
      return { role: piece.categorie, quantite: 1, piece } as LigneBuild;
    }),
  };
}

const BLACKBIRD = buildDuCatalogue('BlackBird V4 6S', [
  'chassis-axisflying-manta-5', 'moteur-axisflying-blackbird-v4-2307-3-1960kv', 'helice-gemfan-hurricane-mck-51466-3-v2',
  'esc-geprc-taker-h60-bls-60a-4-en-1', 'fc-geprc-gep-f722-hd-v2', 'batterie-tattu-r-line-v6-6s-1480-160c',
  'camera-foxeer-micro-toothless-3', 'vtx-geprc-maten-5-8g-1-6w', 'recepteur-geprc-elrs-nano-2-4g-pa100',
]);
const AF2207_5 = buildDuCatalogue('AF2207.5 6S lourd', [
  'chassis-iflight-nazgul-evoque-f5-v3', 'moteur-axisflying-af2207-5-1960kv', 'helice-hqprop-juicy-j40-5-1x4x3',
  'esc-iflight-blitz-e55r-4-en-1', 'fc-iflight-borg-f7-mini', 'batterie-tattu-r-line-v6-st-6s-1600-160c',
  'camera-foxeer-mini-cat-4', 'vtx-geprc-maten-5-8g-3w-pro-v2', 'recepteur-iflight-elrs-diversity-2-4g-250mw',
]);
const XING_E_4S = buildDuCatalogue('XING-E Pro 4S', [
  'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing-e-pro-2207-2450kv', 'helice-hqprop-racing-r31-5-1x3-1x3',
  'esc-speedybee-bls-50a-30x30-4-en-1', 'fc-speedybee-f405-v3-30x30', 'batterie-tattu-r-line-v5-4s-1300-150c',
  'camera-hdzero-micro-v3', 'vtx-hdzero-freestyle-v2', 'recepteur-tbs-elrs-es4',
]);

// Courant : droite entre (0 g, 0 A) et la première mesure du tableau, plus haute que poids ÷ 4.
describe('quads complets du catalogue', () => {
  it.each<[string, BuildResolu, { poids_g: number; poussee_g: number; courant_a: number; minutes: number }]>([
    // 175 + 4 × 34,74 + 4 × 4,2 + 14,9 + 8,1 + 212 + 8,5 + 17,5 + 0,7 ; 4 × 1856 g ;
    // 3,94 × 148,115 ÷ 374,6 ; 1,184 Ah ÷ (× 4 × 2) × 60
    [BLACKBIRD.nom, BLACKBIRD, { poids_g: 592.46, poussee_g: 7424, courant_a: 1.55785, minutes: 5.7001 }],
    // 256 + 4 × 33,9 + 4 × 3,4 + 15,3 + 6,9 + 240 + 11,8 + 35,6 + 3,3 ; 4 × 1041 g ;
    // 4,5 × 179,525 ÷ 182 ; 1,28 Ah. Temps court : essai du fabricant bien moins favorable.
    [AF2207_5.nom, AF2207_5, { poids_g: 718.1, poussee_g: 4164, courant_a: 4.43880, minutes: 2.1627 }],
    // 136,5 + 4 × 33,8 + 4 × 4,2 + 13,8 + 9,6 + 156 + 7,5 + 22,3 + 0,76 ; 4 × 1391 g ;
    // 7,33 × 124,615 ÷ 483 ; 1,04 Ah
    [XING_E_4S.nom, XING_E_4S, { poids_g: 498.46, poussee_g: 5564, courant_a: 1.89116, minutes: 4.1245 }],
  ])('%s', (_nom, build, attendu) => {
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(attendu.poids_g, 6);
    expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo(attendu.poussee_g / attendu.poids_g, 4);
    expect(courantStationnaire(build)).toMatchObject({ lecture: 'sous_tableau', manquants: [] });
    expect(courantStationnaire(build).valeur).toBeCloseTo(attendu.courant_a, 4);
    expect(tempsVol(build, 'freestyle').valeur).toBeCloseTo(attendu.minutes, 3);
  });
});

// Ticket 040 : seul le haut de l'AF2207.5 change, 1,28 Ah × 22,2 V ÷ (500 W/kg × 0,7181 kg) × 60.
it.each([
  [BLACKBIRD, 5.7001, 7.4102, 'tableau', 'approchee'],
  [XING_E_4S, 4.1245, 5.3619, 'tableau', 'approchee'],
  [AF2207_5, 2.1627, 4.7486, 'tableau_incertain', 'tres_approximative'],
] as const)('$nom : fourchette du temps de vol', (build, valeur, haute, texte, qualite) => {
  const temps = tempsVol(build, 'freestyle');
  expect(temps).toMatchObject({ qualite, explication: { cle: `cal.temps_vol.${texte}` } });
  expect(temps.valeur).toBeCloseTo(valeur, 3);
  expect(temps.fourchette_min?.basse).toBeCloseTo(valeur * 0.75, 3);
  expect(temps.fourchette_min?.haute).toBeCloseTo(haute, 3);
});

// Cartes tout-en-un : ESC, récepteur et parfois VTX sont comptés dans le poids de la carte.
const WHOOP_65 = buildDuCatalogue('65 mm 1S', [
  'chassis-betafpv-air65-ii', 'moteur-betafpv-0702-freestyle-2026-25000kv', 'helice-gemfan-1207-3',
  'fc-betafpv-matrix-1s-g4-5in1-ii-a-souder', 'batterie-betafpv-lava-ii-1s-320-95c', 'camera-betafpv-c03',
]);
const WHOOP_75 = buildDuCatalogue('75 mm 1S', [
  'chassis-betafpv-air75-ii', 'moteur-betafpv-0802-freestyle-2026-22000kv', 'helice-gemfan-1614-3',
  'fc-betafpv-matrix-1s-g4-5in1-ii-avec-connecteurs', 'batterie-betafpv-lava-ii-1s-580-95c', 'camera-runcam-nano7',
]);
// Le plus proche d'un 2 pouces : le catalogue ne contient ni châssis ni hélice de 2 pouces.
const WHOOP_45MM_2S = buildDuCatalogue('45 mm 2S, DJI O4', [
  'chassis-betafpv-meteor75-pro', 'moteur-rcinpower-gts-v3-1003-10000kv', 'helice-gemfan-45mm-3',
  'fc-geprc-taker-f405-20a-elrs', 'batterie-gnb-hv-2s-350-70c', 'vtx-dji-o4-air-unit',
]);

// Temps par le repli, même avec un tableau (ticket 040) : Ah × S × 3,7 V ÷ (600 W/kg × poids) × 60.
describe('whoops complets du catalogue', () => {
  it.each<[string, BuildResolu, { poids_g: number; poussee_g: number; courant_a: number; lecture: string; minutes: number }]>([
    // 2,65 + 4 × 1,5 + 4 × 0,15 + 3,76 + 8,2 + 1,45 ; 4 × 28,8 g ;
    // 5,665 g par moteur : 0,57 + (2,165 ÷ 3) × 0,4 ; 0,9472 Wh
    [WHOOP_65.nom, WHOOP_65, { poids_g: 22.66, poussee_g: 115.2, courant_a: 0.858667, lecture: 'dans_tableau', minutes: 4.18005 }],
    // 4 + 4 × 1,88 + 4 × 0,24 + 4,1 + 14,1 + 1,8 ; 4 × 47,7 g ;
    // 8,12 g : 0,69 + (1,02 ÷ 5,3) × 0,56 ; 1,7168 Wh
    [WHOOP_75.nom, WHOOP_75, { poids_g: 32.48, poussee_g: 190.8, courant_a: 0.797774, lecture: 'dans_tableau', minutes: 5.28571 }],
    // 7,73 + 4 × 3,45 + 4 × 0,43 + 7 + 17 + 8,2 ; 4 × 125 g ;
    // 13,8625 g, sous la première mesure : 1,7 × 13,8625 ÷ 56 ; 2,072 Wh
    [WHOOP_45MM_2S.nom, WHOOP_45MM_2S, { poids_g: 55.45, poussee_g: 500, courant_a: 0.420826, lecture: 'sous_tableau', minutes: 3.7367 }],
  ])('%s', (_nom, build, attendu) => {
    expect(poidsTotal(build).avecBatterie).toMatchObject({ manquants: [] });
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(attendu.poids_g, 6);
    expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo(attendu.poussee_g / attendu.poids_g, 4);
    expect(courantStationnaire(build)).toMatchObject({ lecture: attendu.lecture, manquants: [] });
    expect(courantStationnaire(build).valeur).toBeCloseTo(attendu.courant_a, 5);
    expect(tempsVol(build, 'freestyle').valeur).toBeCloseTo(attendu.minutes, 4);
  });

  // « non_verifie » : taille d'hélice du châssis ou format de caméra non publiés, jamais « ok ».
  // ESC des Matrix 1S : « Continuous current: 12A », sans « par moteur » (BUG-011).
  it.each<[string, BuildResolu, Record<string, string>]>([
    [WHOOP_65.nom, WHOOP_65, { helice: 'non_verifie', esc: 'non_verifie', camera: 'non_verifie', decharge: 'ok' }],
    [WHOOP_75.nom, WHOOP_75, { helice: 'non_verifie', esc: 'non_verifie', camera: 'non_verifie', decharge: 'ok' }],
    // 0,35 Ah × 70 C = 24,5 A pour 4 × 7 = 28 A.
    // KV : aucun repère publié pour une 45 mm (BUG-018). ESC : « 20A » sans « par moteur » sur la page (BUG-011).
    [WHOOP_45MM_2S.nom, WHOOP_45MM_2S, { helice: 'ok', esc: 'non_verifie', kv: 'non_verifie', camera: 'non_verifie', decharge: 'orange' }],
  ])('%s : contrôles de compatibilité', (_nom, build, attendu) => {
    const niveaux = Object.fromEntries(controlerCompatibilite(build).map((r) => [r.controle, r.niveau]));
    expect(niveaux).toEqual({ entraxe_moteur: 'ok', entraxe_pile: 'ok', esc: 'ok', elements: 'ok', kv: 'ok', ...attendu });
  });
});
