/**
 * Moteurs 3,5 pouces et whoops du ticket 041-9. Les sommes ont été prises une fois chaque point comparé
 * au texte de sa page : elles repèrent un point changé ensuite par erreur.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceMoteur } from '@/domaine/modele/piece';

const PIECES_35 = [
  'chassis-iflight-aos-3-5-v5-1', 'esc-speedybee-blheli-s-35a-mini-4-en-1', 'fc-axisflying-argus-mini-f7',
  'batterie-tattu-r-line-4s-650-95c', 'camera-foxeer-micro-razer', 'vtx-iflight-borg-race-200mw', 'recepteur-geprc-elrs-nano',
];
const PIECES_WHOOP = ['chassis-betafpv-meteor65-pro', 'fc-iflight-blitz-f411-1s-whoop', 'batterie-betafpv-lava-ii-1s-320-95c'];
const GF_3520 = 'helice-gemfan-hurricane-3520-3';
const GF_35MM = 'helice-gemfan-35mm-3';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}
const moteur = (nom: string) => piece(`moteur-${nom}`) as PieceMoteur;

function quad(nom: string, helice: string, autres: readonly string[]): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = [`moteur-${nom}`, helice, ...autres].map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return { id: nom, nom, lignes };
}
const quad35 = (nom: string) => quad(nom, GF_3520, PIECES_35);
const whoop = (nom: string) => quad(nom, GF_35MM, PIECES_WHOOP);

const somme = (valeurs: readonly number[]) => valeurs.reduce((total, v) => total + v, 0);
const poidsTotal_g = (nom: string, helice: string, autres: readonly string[]) =>
  somme(autres.map((id) => piece(id).poids_g)) + 4 * (piece(`moteur-${nom}`).poids_g + piece(helice).poids_g);
const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

// Poids, puis pour chaque essai : S, nombre de points, somme des poussées, somme des courants.
it.each<[string, number, [number, number, number, number][]]>([
  ['t-motor-m0802-27000kv', 1.78, [[1, 8, 146.6, 24]]],
  ['t-motor-m0803-22000kv', 2.47, [[1, 11, 282.55, 37.14], [1, 11, 235.33, 38.35], [1, 11, 336.02, 41.99], [1, 11, 341.73, 43.1]]],
  ['t-motor-f1404-2900kv', 9.34, [[4, 11, 2712.06, 54.37], [5, 11, 3474.39, 70.82], [4, 11, 2127.92, 40.14], [5, 11, 3099.34, 54.29], [6, 11, 3692.46, 67.3]]],
  ['t-motor-f1408-ii-2800kv', 14.9, [[4, 11, 3796.61, 77.78], [4, 11, 2741.53, 54.55], [5, 11, 3925.25, 75.93], [6, 11, 5121.11, 96.03]]],
  ['t-motor-f1408-ii-3950kv', 14.95, [[3, 11, 4398.4, 145.29], [3, 11, 3518.97, 96.22], [4, 11, 5454.63, 144.26], [4, 11, 4120.54, 102.95]]],
  ['t-motor-pacer-p1604-2850kv', 11.6, [[6, 5, 1770, 39]]],
  ['t-motor-pacer-p1604-3800kv', 11.6, [[4, 5, 1480.4, 41.6]]],
  ['t-motor-its-1604-5-3650kv', 13.8, [[4, 10, 2897, 73]]],
  ['t-motor-pacer-p1804-2400kv', 13.78, [[6, 5, 1652.8, 38.2], [6, 5, 1364.1, 39.1]]],
  ['t-motor-pacer-p1804-3400kv', 14.3, [[4, 4, 1271.6, 43], [4, 5, 1297.4, 49]]],
])('%s a les mesures publiées', (nom, poids_g, attendus) => {
  const essais = moteur(nom).caracteristiques.poussee ?? [];
  expect(moteur(nom).poids_g).toBe(poids_g);
  expect(essais.map((e) => [e.s, e.points.length])).toEqual(attendus.map(([s, nombre]) => [s, nombre]));
  essais.forEach(({ points }, i) => {
    expect(points[points.length - 1].gaz_pct).toBe(100);
    expect(somme(points.map((p) => p.poussee_g))).toBeCloseTo(attendus[i][2], 6);
    expect(somme(points.map((p) => p.courant_a))).toBeCloseTo(attendus[i][3], 6);
  });
});

// Relevé sur les pages : S et hélice de chaque essai, puis courant maximal, entraxe et S maximal ; null : absent.
it.each<[string, string[], number | null, number | null, number]>([
  ['t-motor-m0802-27000kv', ['1S 1.2x1.9x3'], 5.65, null, 1],
  ['t-motor-m0803-22000kv', ['1S 1.22x2x3', '1S 1.22x2x4', '1S 1.4x0.6x3', '1S 1.4x0.6x4'], 5.46, null, 1],
  ['t-motor-f1404-2900kv', ['4S 3.5x2x3', '5S 3.5x2x3', '4S 3x2.1x3', '5S 3x2.1x3', '6S 3x2.1x3'], null, null, 6],
  ['t-motor-f1408-ii-2800kv', ['4S 3.5x2x3', '4S 3x2.1x3', '5S 3x2.1x3', '6S 3x2.1x3'], null, 12, 6],
  ['t-motor-f1408-ii-3950kv', ['3S 3.5x3x3', '3S 3.5x2x3', '4S 3.5x2x3', '4S 3x2.1x3'], null, 12, 4],
  ['t-motor-pacer-p1604-2850kv', ['6S 3.5x2x3'], 15.8, 9, 6],
  ['t-motor-pacer-p1604-3800kv', ['4S 3.5x2x3'], 16.8, 9, 4],
  ['t-motor-its-1604-5-3650kv', ['4S 3.5x2.5x3'], 19, 12, 4],
  ['t-motor-pacer-p1804-2400kv', ['6S 3.5x3x3', '6S 3x3x5'], 16, null, 6],
  ['t-motor-pacer-p1804-3400kv', ['4S 3.5x3x3', '4S 3x3x5'], null, null, 4],
])('%s : hélices des essais, courant, entraxe et S publiés', (nom, essais, courant, entraxe, sMax) => {
  const c = moteur(nom).caracteristiques;
  expect((c.poussee ?? []).map(({ s, helice: h }) => `${s}S ${h.diametre_po}x${h.pas_po}x${h.pales}`)).toEqual(essais);
  expect([c.courant_max_a ?? null, c.entraxe_mm ?? null, c.s_max ?? null]).toEqual([courant, entraxe && [entraxe, entraxe], sMax]);
});

it('un KV saisi est celui du nom et de l’identifiant, pour tous les moteurs du catalogue', () => {
  const moteurs = chargerCatalogue().pieces.filter((p): p is PieceMoteur & typeof p => p.categorie === 'moteur' && p.caracteristiques.kv !== undefined);
  expect(moteurs.length).toBeGreaterThan(0);
  const ecarts = moteurs.filter(({ id, nom, caracteristiques: { kv } }) => !id.includes(`${kv}kv`) || !nom.includes(`${kv}KV`));
  expect(ecarts.map((p) => p.id)).toEqual([]);
});

// Poids, courant maximal, entraxe et S maximal publiés ; null : donnée volontairement absente.
it.each<[string, number, number | null, number | null, number | null]>([
  ['geprc-speedx2-0802-17000kv', 2, null, null, 1],
  ['geprc-speedx2-0802-22000kv', 2, null, null, 1],
  ['geprc-speedx2-0803-11000kv', 2.4, null, null, 2],
  ['geprc-speedx2-1002-25000kv', 2.5, 15.9, 6.6, 1],
  ['geprc-speedx2-1002-18000kv', 2.5, 11.1, 6.6, 2],
  ['geprc-speedx2-1003-14800kv', 3.2, 10.6, 6.6, 2],
  ['iflight-xing-nano-0803-17000kv', 2.1, 4.11, null, 1], // « 6*6 » à vérifier
  ['iflight-xing-nano-0803-22000kv', 2.1, 5.81, null, 1],
  ['iflight-xing-1002-19000kv', 2.4, 5.3, null, 1], // « 3*3 φ1.4mm » : pas une distance
  ['iflight-xing-1002-22000kv', 2.4, 7.8, null, 1],
  ['newbeedrone-flow-0802-27000kv', 2.15, null, null, null],
  ['newbeedrone-flow-0702-29000kv', 1.58, null, null, null],
  ['rcinpower-evo-0802-25000kv', 1.85, null, 6.6, 1],
  ['happymodel-se0802-25000kv', 1.9, null, null, 1],
  ['sub250-m1-0803-19000kv', 2.2, null, null, 1],
  ['sub250-m2-1002-14000kv', 2.6, null, 6.6, 2],
  ['sub250-m2-1002-21000kv', 2.6, null, 6.6, 1],
  ['vci-0802-pro-25666kv', 1.8, 7.24, 6.6, 1],
  ['t-motor-f1404-3800kv', 9.34, null, null, 4], // 19 A annoncés, 19,4 A à l'essai
  ['t-motor-f1404-4600kv', 9.34, null, null, 4], // 20 A annoncés, 20,23 A à l'essai
  ['geprc-speedx2-1404-3000kv', 10.5, 10, 9, 4],
  ['geprc-speedx2-1505-4300kv', 12.7, 21.56, 9, 4],
  ['emax-eco-ii-2004-3000kv', 16.4, 32, 12, 6],
  ['vci-spark-1805-4-3350kv', 16.8, 22.85, 12, 4],
  ['vci-spark-2004-2150kv', 16.45, 17.8, 12, 6],
  ['vci-spark-2004-3000kv', 16.5, 23.48, 12, 4],
  ['vci-spark-2006-2150kv', 21.4, 21.51, 12, 6],
  ['vci-spark-2006-3450kv', 21, 34.89, 12, 4],
  ['deepspace-aether-1505-4000kv', 12.2, null, null, 4], // 12 mm ou 9 x 9 mm selon la boutique
  ['deepspace-aether-2006-2550kv', 23.2, null, 12, 6],
  ['deepspace-aether-1404-4600kv', 10, null, 9, 4],
  ['iflight-xing-1504-3100kv', 12.3, 12.44, 9, 4],
])('%s, sans tableau utilisable : valeurs publiées, poussée manquante, temps de vol par le repli', (nom, poids_g, courant, entraxe, sMax) => {
  const { classes, poids_g: poids } = piece(`moteur-${nom}`);
  const c = moteur(nom).caracteristiques;
  expect(poids).toBe(poids_g);
  expect([c.courant_max_a ?? null, c.entraxe_mm ?? null, c.s_max ?? null]).toEqual([courant, entraxe && [entraxe, entraxe], sMax]);
  const en35 = classes.includes('3.5po');
  const build = en35 ? quad35(nom) : whoop(nom);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'manquante' });
  // Sous 2 pouces, le repli a sa propre explication.
  expect(tempsVol(build, 'freestyle')).toMatchObject({ explication: { cle: en35 ? 'cal.temps_vol.repli' : 'cal.temps_vol.petite_helice' } });
  // Une donnée absente ne donne jamais « ok ».
  if (courant === null) expect(niveaux(build)).toMatchObject({ esc: 'non_verifie', decharge: 'non_verifie' });
  if (entraxe === null) expect(niveaux(build)).toMatchObject({ entraxe_moteur: 'non_verifie' });
  if (sMax === null) expect(niveaux(build)).toMatchObject({ elements: 'non_verifie' });
});

// Courant annoncé sous l'essai du même KV : un ESC juste assez fort pour l'annonce ne doit pas être dit bon.
it.each(['t-motor-f1404-2900kv', 't-motor-f1408-ii-2800kv', 't-motor-f1408-ii-3950kv', 't-motor-pacer-p1804-3400kv'])(
  '%s : courant maximal annoncé sous l’essai, absent',
  (nom) => expect(moteur(nom).caracteristiques.courant_max_a).toBeUndefined(),
);

it.each([
  ['t-motor-m0802-27000kv', 10, 1.2], // points à 10 et 20 % : rendement imprimé impossible
  ['t-motor-m0802-27000kv', 20, 1.2],
  ['t-motor-pacer-p1804-3400kv', 60, 3.5], // rendement imprimé différent de poussée ÷ puissance
])('%s : le point à %i %% reste absent, hélice de %s pouces', (nom, gaz, diametre) => {
  const points = (moteur(nom).caracteristiques.poussee ?? []).filter((e) => e.helice.diametre_po === diametre).flatMap((e) => e.points);
  expect(points.map((p) => p.gaz_pct)).toContain(100);
  expect(points.map((p) => p.gaz_pct)).not.toContain(gaz);
});

it('M0803 19000KV absent : sa fiche répète celle du M0802 V2 22000KV', () => {
  expect(chargerCatalogue().pieceParId('moteur-t-motor-m0803-19000kv')).toBeUndefined();
});

it('Pacer P1604 3800KV en 4S : poussée exacte avec la Gemfan 3520-3', () => {
  const build = quad35('t-motor-pacer-p1604-3800kv');
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
  expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * 514.1) / poidsTotal_g('t-motor-pacer-p1604-3800kv', GF_3520, PIECES_35), 4);
});

it('M0803 22000KV en 1S : poussée exacte avec la Gemfan 35mm-3', () => {
  const build = whoop('t-motor-m0803-22000kv');
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
  expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * 41.42) / poidsTotal_g('t-motor-m0803-22000kv', GF_35MM, PIECES_WHOOP), 4);
});
