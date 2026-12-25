/**
 * Hélices du lot 041-6 dans le poids, la poussée et le contrôle du châssis. Les valeurs attendues
 * viennent des pages sources, pas des données : un poids de paire ou de sachet, une dimension
 * inventée là où la page ne dit rien, fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMax, pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { controlerKv } from '@/domaine/compatibilite/electrique';
import { controlerHelice } from '@/domaine/compatibilite/mecanique';
import type { BuildResolu } from '@/domaine/modele/build';
import type { PieceDe } from '@/domaine/modele/piece';

import { buildCompatible } from '../jeux/compatibilite';

function pieceDuCatalogue(id: string) {
  const piece = chargerCatalogue().pieceParId(id);
  if (!piece) throw new Error(`Pièce absente du catalogue : ${id}`);
  return piece;
}

/** Build 5 pouces 6S, moteur mesuré avec une 5,1 x 3,6 à trois pales ; vraie hélice, vrais châssis et moteur si demandés. */
function build(idHelice: string, idChassis?: string, idMoteur?: string): BuildResolu {
  const { lignes, ...reste } = buildCompatible();
  const vraies = lignes.map((l) => {
    if (l.role === 'helice') return { ...l, piece: pieceDuCatalogue(idHelice) };
    if (l.role === 'moteur' && idMoteur) return { ...l, piece: pieceDuCatalogue(idMoteur) };
    return l.role === 'chassis' && idChassis ? { ...l, piece: pieceDuCatalogue(idChassis) } : l;
  });
  return { ...reste, lignes: vraies } as BuildResolu;
}

// Poids d'une hélice, lu sur la page ; le quad en compte quatre.
it.each([
  ['helice-hqprop-racing-r36-5-1x3-6x3', 4.1],
  ['helice-hqprop-5x4x6', 9.45],
  ['helice-hqprop-durable-t5x3', 2.35],
  ['helice-gemfan-fury-5128-0', 4.3],
  ['helice-gemfan-lr-5126', 2.6],
  ['helice-gemfan-sbang-4934-3', 3.5],
  ['helice-gemfan-d3-5-3', 2.84],
  ['helice-gemfan-d90s', 2.3],
  ['helice-iflight-nazgul-r5-v2', 4.2],
])('%s : quatre hélices de %d g dans le poids du quad', (id, poids_g) => {
  const total = (b: BuildResolu) => Number(poidsTotal(b).sansBatterie.valeur);
  const repere = pieceDuCatalogue('helice-gemfan-hurricane-51433-3'); // 3,8 g, relue au 006
  expect(total(build(id)) - total(build(repere.id))).toBeCloseTo(4 * (poids_g - 3.8), 6);
});

it.each([
  ['dimensions de l’essai', 'helice-hqprop-racing-r36-5-1x3-6x3', 'exacte', []],
  ['pas proche', 'helice-hqprop-racing-r35-v2-5-1x3-5x3', 'approchee', []],
  ['pas non publié (« MCK »)', 'helice-hqprop-mck-5-1', 'approchee', ['pas_po']],
  ['pas en « mm »', 'helice-iflight-nazgul-r5-v2', 'approchee', ['pas_po']],
  ['bipale', 'helice-gemfan-flash-5152-2', 'manquante', ['poussee']],
  ['diamètre non publié', 'helice-gemfan-sbang-4934-3', 'manquante', ['diametre_po']],
])('poussée, %s : %s', (_cas, id, qualite, donnees) => {
  const poussee = pousseeMaxDuBuild(build(id));
  expect([poussee.qualite, poussee.manquants.map((m) => m.donnee)]).toEqual([qualite, donnees]);
});

it.each([
  ['5,1 dans un 5,1', 'helice-hqprop-racing-r28-5-1x2-8x3', 'chassis-speedybee-mario-5-xh', 'ok'],
  ['5,2 dans un 5,1', 'helice-hqprop-5-2x2-9x3', 'chassis-speedybee-mario-5-xh', 'orange'],
  ['5,2 dans un 5,2', 'helice-hqprop-5-2x2-9x3', 'chassis-pirat-shorty-5', 'ok'],
  ['4,8 dans un 5', 'helice-hqprop-ummagawd-4play-4-8x3-6x4', 'chassis-oddityrc-toothpick-5', 'ok'],
  ['5,1 dans un 5', 'helice-gemfan-flash-5144-3', 'chassis-oddityrc-toothpick-5', 'orange'],
  ['3,5 dans un 3,5', 'helice-gemfan-d3-5-3', 'chassis-flyfish-rc-volador-vx3-5-o4', 'ok'],
  ['diamètre non publié', 'helice-gemfan-d90s', 'chassis-flyfish-rc-volador-vx3-5-o4', 'non_verifie'],
])('châssis, %s : %s dans %s', (_cas, helice, chassis, niveau) => {
  expect(controlerHelice(build(helice, chassis)).niveau).toBe(niveau);
});

// « 5in » est une taille, les mm une mesure : 129 à 129,7 mm font 5,1 pouces, pas 5 (PO, 041-6).
describe('Gemfan « 5in » mesurées à 5,1 pouces', () => {
  const PAS_2_8_OU_3 = ['helice-gemfan-51366-v3', 'helice-gemfan-fury-5128-0', 'helice-gemfan-hurricane-max-51377'];
  const TOUTES = [...PAS_2_8_OU_3, 'helice-gemfan-fury-5131-0'];

  it.each([
    ['maximum 5,1', 'chassis-speedybee-mario-5-xh', 'ok'],
    ['maximum 5', 'chassis-oddityrc-toothpick-5', 'orange'],
    ['conseillée 5,1', 'chassis-axisflying-bando-5', 'ok'],
    ['conseillée 5', 'chassis-geprc-mark4-5', 'non_verifie'],
  ])('châssis, %s : %s, %s', (_cas, chassis, niveau) => {
    expect(TOUTES.map((h) => [h, controlerHelice(build(h, chassis)).niveau])).toEqual(TOUTES.map((h) => [h, niveau]));
  });

  // XING-E Pro 2207 1800KV en 6S : 1 603 g par moteur avec une 5,1 x 3,1 x 3.
  it('poussée approchée avec un essai en 5,1 x 3,1 x 3, exacte pour la 5131.0', () => {
    const poussees = TOUTES.map((h) => pousseeMaxDuBuild(build(h, undefined, 'moteur-iflight-xing-e-pro-2207-1800kv')));
    expect(poussees.map((p) => p.valeur)).toEqual(TOUTES.map(() => 4 * 1603));
    expect(poussees.map((p) => p.qualite)).toEqual([...PAS_2_8_OU_3.map(() => 'approchee'), 'exacte']);
  });

  it('poussée manquante avec un essai au pas de 3,6, trop différent', () => {
    expect(PAS_2_8_OU_3.map((h) => pousseeMaxDuBuild(build(h)).qualite)).toEqual(PAS_2_8_OU_3.map(() => 'manquante'));
  });
});

// 5226 et 5236 : 134 mm, en classe 5 pouces ; c'est le châssis qui dit si elles passent (PO, 041-6).
describe('Gemfan de 5,3 pouces', () => {
  const GRANDES = ['helice-gemfan-freestyle-5226', 'helice-gemfan-hurricane-5236'];

  it.each([
    ['maximum 5', 'chassis-oddityrc-toothpick-5', 'rouge'],
    ['maximum 5,1', 'chassis-speedybee-mario-5-xh', 'rouge'],
    ['maximum 5,2', 'chassis-pirat-shorty-5', 'orange'],
    ['maximum 5,3', 'chassis-iflight-aos-5r-v5-1', 'ok'],
    ['conseillée 5,1', 'chassis-axisflying-bando-5', 'orange'],
    ['conseillée 5', 'chassis-geprc-mark4-5', 'orange'],
  ])('châssis, %s : %s, %s', (_cas, chassis, niveau) => {
    expect(GRANDES.map((h) => controlerHelice(build(h, chassis)).niveau)).toEqual([niveau, niveau]);
  });

  it('en classe 5 pouces, sans repère KV', () => {
    expect(GRANDES.map((h) => pieceDuCatalogue(h).classes)).toEqual([['5po'], ['5po']]);
    expect(GRANDES.map((h) => controlerKv(build(h)).niveau)).toEqual(['non_verifie', 'non_verifie']);
  });

  it('poussée : 5226 manquante ; 5236 approchée, nombre de pales signalé comme inconnu', () => {
    const [p5226, p5236] = GRANDES.map((h) => pousseeMaxDuBuild(build(h)));
    expect(p5226.qualite).toBe('manquante');
    expect([p5236.qualite, p5236.manquants.map((m) => m.donnee)]).toEqual(['approchee', ['pales']]);
  });
});

// Hélices sans essai à leurs dimensions : jamais « exacte », quel que soit le moteur du catalogue.
it.each(['helice-gemfan-freestyle-5226', 'helice-gemfan-hurricane-5236', 'helice-gemfan-493d', 'helice-hqprop-3d-5x3-5x3'])(
  '%s : poussée jamais exacte',
  (id) => {
    const helice = pieceDuCatalogue(id) as PieceDe<'helice'>;
    const moteurs = chargerCatalogue().pieces.flatMap((p) => (p.categorie === 'moteur' ? [p as PieceDe<'moteur'>] : []));
    const exactes = moteurs.filter((m) => [1, 2, 3, 4, 6].some((s) => pousseeMax(m, helice, s).qualite === 'exacte'));
    expect(moteurs.length).toBeGreaterThan(0);
    expect(exactes.map((m) => m.id)).toEqual([]);
  },
);
