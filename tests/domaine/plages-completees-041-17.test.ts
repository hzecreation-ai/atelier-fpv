/** Trois batteries annoncées pour 3 à 5 pouces, complétées au 041-17 : filtre, et aucun résultat changé. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogue } from '@/catalogue/schema';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const TAILLES = ['2po', '2.5po', '3po', '3.5po', '5po', '7po', '65mm', '75mm'] as const;
const VTX = 'vtx-iflight-borg-race-200mw';
const PIECES: [string, (typeof TAILLES)[number][]][] = [
  ['batterie-tattu-r-line-v5-6s-1050-150c', ['5po', '3.5po', '3po']],
  ['batterie-geprc-4s-1100-110c-lihv', ['5po', '3.5po', '3po']],
  ['batterie-geprc-6s-1100-60c-lihv', ['5po', '3.5po', '3po']],
];
const WHOOP = ['chassis-betafpv-meteor75-pro', 'fc-newbeedrone-beebrain-hd-g4', 'moteur-geprc-speedx2-1002-18000kv', 'helice-gemfan-1610-2'];
const QUAD = ['chassis-iflight-aos-3-5-v5-1', 'esc-speedybee-blheli-s-35a-mini-4-en-1', 'fc-speedybee-f7-mini', 'moteur-t-motor-f1404-2900kv', 'helice-hqprop-durable-t3-5x2x3'];

function piece(id: string): PieceCatalogue {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}
const assembler = (pieces: PieceCatalogue[]): BuildResolu => ({
  id: 'b', nom: 'b', lignes: pieces.map((p) => ({ role: p.categorie, quantite: 1, piece: p }) as LigneBuild),
});

it.each(PIECES)('%s : proposée pour ses tailles annoncées, et seulement pour elles', (id, classes) => {
  const { categorie } = piece(id);
  const proposees = TAILLES.filter((classe) => chargerCatalogue().rechercher('', { categorie, classe }).some((p) => p.id === id));
  expect([...proposees].sort()).toEqual([...classes].sort());
});

it.each(PIECES)('%s : mêmes contrôles, rapport et temps de vol qu’avec ses tailles d’avant', (id) => {
  const resultats = (p: PieceCatalogue) =>
    [WHOOP, QUAD].map((base) => {
      const build = assembler([...[...base, VTX].map(piece), p]);
      return [controlerCompatibilite(build), rapportPousseePoids(build), tempsVol(build, 'freestyle')];
    });
  expect(resultats(piece(id))).toEqual(resultats({ ...piece(id), classes: ['3.5po', '3po'] }));
});
