/**
 * Hélices du lot 041-6 dans le poids, la poussée et le contrôle du châssis. Les valeurs attendues
 * viennent des pages sources, pas des données : un poids de paire ou de sachet, une dimension
 * inventée là où la page ne dit rien, fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { controlerHelice } from '@/domaine/compatibilite/mecanique';
import type { BuildResolu } from '@/domaine/modele/build';

import { buildCompatible } from '../jeux/compatibilite';

function pieceDuCatalogue(id: string) {
  const piece = chargerCatalogue().pieceParId(id);
  if (!piece) throw new Error(`Pièce absente du catalogue : ${id}`);
  return piece;
}

/** Build 5 pouces 6S, moteur mesuré avec une 5,1 x 3,6 à trois pales ; vraie hélice, vrai châssis si demandé. */
function build(idHelice: string, idChassis?: string): BuildResolu {
  const { lignes, ...reste } = buildCompatible();
  const vraies = lignes.map((l) => {
    if (l.role === 'helice') return { ...l, piece: pieceDuCatalogue(idHelice) };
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
  ['diamètre contradictoire', 'helice-gemfan-51366-v3', 'manquante', ['diametre_po']],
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
  ['diamètre contradictoire', 'helice-gemfan-hurricane-max-51377', 'chassis-speedybee-mario-5-xh', 'non_verifie'],
  ['3,5 dans un 3,5', 'helice-gemfan-d3-5-3', 'chassis-flyfish-rc-volador-vx3-5-o4', 'ok'],
  ['diamètre non publié', 'helice-gemfan-d90s', 'chassis-flyfish-rc-volador-vx3-5-o4', 'non_verifie'],
])('châssis, %s : %s dans %s', (_cas, helice, chassis, niveau) => {
  expect(controlerHelice(build(helice, chassis)).niveau).toBe(niveau);
});
