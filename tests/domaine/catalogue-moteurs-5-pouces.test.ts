/**
 * Moteurs 5 pouces du ticket 041-8. Les sommes ont été prises une fois chaque point comparé au texte
 * ou à l'image de sa page : elles repèrent un point changé ensuite par erreur.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceMoteur } from '@/domaine/modele/piece';

const AUTRES_PIECES = [
  'chassis-tbs-source-one-v6-5po', 'esc-geprc-taker-h60-bls-60a-4-en-1', 'fc-speedybee-f405-v4-30x30',
  'batterie-tattu-r-line-v6-6s-1300-160c-st', 'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
];
const GF_51466 = 'helice-gemfan-hurricane-mck-51466-3';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

function quad(moteur: string, helice: string): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = [`moteur-${moteur}`, helice, ...AUTRES_PIECES].map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return { id: moteur, nom: moteur, lignes };
}

const somme = (valeurs: readonly number[]) => valeurs.reduce((total, v) => total + v, 0);
const poidsTotal_g = (moteur: string, helice: string) =>
  somme(AUTRES_PIECES.map((id) => piece(id).poids_g)) + 4 * (piece(`moteur-${moteur}`).poids_g + piece(helice).poids_g);

// Poids, puis pour chaque essai : nombre de points, somme des poussées, somme des courants.
it.each<[string, number, [number, number, number][]]>([
  ['t-motor-f60pro-v-2207-5-1750kv', 34.3, [[5, 4834.7, 81.9]]],
  ['t-motor-f60pro-v-2207-5-1950kv', 33.9, [[5, 5364.1, 102.1]]],
  ['t-motor-f60pro-v-2207-5-2020kv', 33.8, [[5, 5461, 111.4]]],
  ['t-motor-f60pro-v-2207-5-2550kv', 33.3, [[5, 4231.1, 105.6]]],
  ['t-motor-f60pro-v-lv-1950kv', 32.4, [[5, 5418.3, 100.1], [5, 5112.4, 99.3]]],
  ['t-motor-f60pro-v-lv-2020kv', 32.1, [[5, 5700.3, 112], [5, 5330.4, 110.4]]],
  ['t-motor-f40pro-v-2306-8-1950kv', 34.5, [[5, 5400.7, 112.2], [5, 4958.7, 107.3]]],
  ['t-motor-f40pro-v-2306-8-2150kv', 33.7, [[5, 5866.5, 135.8], [5, 5472.2, 130.9]]],
  ['t-motor-slatts-2306-3-1700kv', 34.1, [[5, 4128.1, 77.6], [5, 4004.5, 78.1]]],
  ['t-motor-slatts-2306-3-2500kv', 33.8, [[5, 3446.7, 87.7], [5, 3327.7, 87.8]]],
  ['t-motor-its-2306-5-1750kv', 33.4, [[10, 7854.9, 130.6]]],
  ['t-motor-p22-6-7-1880kv', 36, [[9, 7420, 134.4], [9, 7628, 140], [9, 7270, 142.8]]],
  ['t-motor-p22-6-7-1980kv', 36.5, [[9, 7884, 148.8], [9, 8077, 155.7], [9, 7686, 158.4]]],
  ['t-motor-pacer-p2406-v4-juicy-2060kv', 36, [[9, 8423, 172.4]]],
  ['emax-e3-2207-1700kv', 31.9, [[8, 7320, 108.28], [8, 8080, 124.71], [8, 7690, 121.99], [8, 7510, 112.36]]],
  ['emax-e3-2207-1900kv', 31.6, [[8, 8440, 139.67], [8, 8980, 159.58], [8, 8810, 157.85], [8, 8450, 145.95]]],
  ['emax-e3-2207-2400kv', 31.5, [[8, 5950, 126.35], [8, 6440, 144.11], [8, 6230, 141.61], [8, 6050, 129.96]]],
  ['iflight-vyro-2208-1950kv', 39, [[6, 5733, 138.89], [6, 5165, 132.16]]],
  ['deepspace-aether-2207-3-1960kv', 35.6, [[7, 7042.3, 121], [8, 8756.8, 159.8]]],
  ['vci-spark-2306-5-1950kv', 32.2, [[8, 7272, 141.39], [8, 7318, 128.62], [8, 7588, 138.91]]],
  ['geprc-speedx2-2207-2050kv', 32.4, [[2, 3352, 67.3]]],
  // Ticket 050 : essais avec la T5143S, les Gemfan Freestyle 3S et 4S et la HQ R36.
  ['t-motor-p2207-v3-1750kv', 34.2, [[5, 4602.6, 86.4]]],
  ['t-motor-p2207-v3-1950kv', 34.3, [[5, 4988.7, 102.2]]],
  ['t-motor-p2207-v3-2080kv', 34.1, [[5, 4686.7, 101.6]]],
  ['t-motor-p2207-v3-2550kv', 34.2, [[5, 3741.8, 100.1]]],
  ['t-motor-velox-v3-2207-1750kv', 37.3, [[5, 3642, 69.1]]],
  ['t-motor-velox-v3-2207-1950kv', 37.1, [[5, 4271.9, 90.1]]],
  ['t-motor-velox-v3-2207-2050kv', 36.8, [[5, 4436.3, 101.4]]],
  ['t-motor-velox-v3-2207-2550kv', 36.5, [[5, 3157.9, 89]]],
  ['t-motor-velox-v3-2306-1750kv', 33.8, [[5, 3571.3, 66.9]]],
  ['t-motor-velox-v3-2306-1950kv', 33.7, [[5, 3965.2, 82.4]]],
  ['t-motor-velox-v3-2306-2550kv', 32.6, [[5, 2832.9, 74.2]]],
  ['emax-e3-2207-2100kv', 31.7, [[8, 9105, 163.06], [8, 9616, 180.58], [8, 9220, 181.07]]],
])('%s a les mesures publiées', (nom, poids_g, attendus) => {
  const moteur = piece(`moteur-${nom}`) as PieceMoteur;
  const essais = moteur.caracteristiques.poussee ?? [];
  expect(moteur.poids_g).toBe(poids_g);
  expect(essais.map((e) => e.points.length)).toEqual(attendus.map(([nombre]) => nombre));
  essais.forEach(({ points }, i) => {
    expect(points[points.length - 1].gaz_pct).toBe(100);
    expect(somme(points.map((p) => p.poussee_g))).toBeCloseTo(attendus[i][1], 6);
    expect(somme(points.map((p) => p.courant_a))).toBeCloseTo(attendus[i][2], 6);
  });
});

it.each([
  't-motor-p2207-v3-1750kv',
  't-motor-p2207-v3-1950kv',
  't-motor-p2207-v3-2080kv',
  't-motor-p2207-v3-2550kv',
  't-motor-velox-v3-2207-1950kv',
  't-motor-velox-v3-2207-2050kv',
  't-motor-velox-v3-2207-2550kv',
  't-motor-velox-v3-2306-1750kv',
  't-motor-velox-v3-2306-1950kv',
  't-motor-velox-v3-2306-2550kv',
  'emax-e3-2306-1700kv',
  'emax-e3-2306-1900kv',
  'emax-e3-2306-2400kv',
  'emax-eco-ii-2207-1700kv',
  'emax-eco-ii-2207-1900kv',
  'emax-eco-ii-2207-2400kv',
  'emax-eco-ii-2306-1700kv',
  'emax-eco-ii-2306-1900kv',
  'emax-eco-ii-2306-2400kv',
  'iflight-r5-2207-2050kv',
  'iflight-xing2-2207-black-2050kv', // tableaux identiques à ceux du R5, retirés
  'geprc-speedx2-2207-1960kv',
  'geprc-speedx2-2407e-1750kv',
  'rcinpower-wasp-major-v2-22-6-6-6-1980kv', // essais en partie calculés, retirés au 050
])('%s, sans tableau pour la 51466 : poussée manquante, temps de vol par le repli', (nom) => {
  const build = quad(nom, GF_51466);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'manquante' });
  expect(tempsVol(build, 'freestyle')).toMatchObject({ explication: { cle: 'cal.temps_vol.repli' } });
});

it('F60PRO V-LV 1950KV : rapport et courant calculés à la main', () => {
  const build = quad('t-motor-f60pro-v-lv-1950kv', GF_51466);
  const total_g = poidsTotal_g('t-motor-f60pro-v-lv-1950kv', GF_51466);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
  expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * 1995.8) / total_g, 4);
  // Un quart du poids, sous la première mesure : droite entre (0 g, 0 A) et 255,1 g pour 2,4 A.
  expect(total_g / 4).toBeLessThan(255.1);
  expect(courantStationnaire(build).valeur).toBeCloseTo((2.4 * total_g) / 4 / 255.1, 4);
});

it('SPEEDX2 2207 2050KV, mesuré à 50 et 100 % : courant approché depuis le point à 50 %', () => {
  const build = quad('geprc-speedx2-2207-2050kv', GF_51466);
  const total_g = poidsTotal_g('geprc-speedx2-2207-2050kv', GF_51466);
  expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * 2383) / total_g, 4);
  expect(courantStationnaire(build)).toMatchObject({ qualite: 'approchee', lecture: 'sous_tableau' });
  expect(courantStationnaire(build).valeur).toBeCloseTo((11.3 * total_g) / 4 / 969, 4);
});

const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

// Courant annoncé sous l'essai du même moteur, recopié ou à confirmer : il doit rester absent.
it.each([
  't-motor-p2207-v3-1950kv',
  't-motor-p2207-v3-2550kv',
  'iflight-r5-2207-2050kv',
  'iflight-xing2-2207-black-2050kv',
  'geprc-speedx2-2407e-1750kv',
  'rcinpower-wasp-major-v2-22-6-6-6-1980kv', // essais en partie calculés, retirés au 050
])('%s, sans courant maximal ni tableau : ESC et batterie non vérifiés', (nom) => {
  expect(niveaux(quad(nom, GF_51466))).toMatchObject({ esc: 'non_verifie', decharge: 'non_verifie' });
});

it("IT'S 2306.5 : 36 A annoncés sous l'essai à 36,1 A, courant maximal absent", () => {
  expect((piece('moteur-t-motor-its-2306-5-1750kv') as PieceMoteur).caracteristiques.courant_max_a).toBeUndefined();
});

it('Velox V3 2207 1750KV : entraxe 16 x 16 du plan du fabricant', () => {
  expect((piece('moteur-t-motor-velox-v3-2207-1750kv') as PieceMoteur).caracteristiques.entraxe_mm).toEqual([16, 16]);
});
