/** Plages complétées au 041-17 : filtre, aucun résultat changé, et A03 (7 V au moins) jamais « ok » en 1S. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogue } from '@/catalogue/schema';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

const TAILLES = ['2po', '2.5po', '3po', '3.5po', '5po', '65mm', '75mm'] as const;
const A03 = 'vtx-betafpv-a03-400mw';
const PIECES: [string, (typeof TAILLES)[number][]][] = [
  ['batterie-tattu-r-line-v5-6s-1050-150c', ['5po', '3.5po', '3po']],
  ['batterie-geprc-4s-1100-110c-lihv', ['5po', '3.5po', '3po']],
  ['batterie-geprc-6s-1100-60c-lihv', ['5po', '3.5po', '3po']],
  [A03, ['5po', '3.5po', '3po', '65mm', '75mm']],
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
const elements = (batterie: string) =>
  controlerCompatibilite(assembler([...WHOOP, A03, batterie].map(piece))).find((c) => c.controle === 'elements');
const batteries = (s: number) =>
  chargerCatalogue().pieces.filter((p) => p.categorie === 'batterie' && p.caracteristiques.s === s).map((p) => p.id);

it.each(PIECES)('%s : proposée pour ses tailles annoncées, et seulement pour elles', (id, classes) => {
  const { categorie } = piece(id);
  const proposees = TAILLES.filter((classe) => chargerCatalogue().rechercher('', { categorie, classe }).some((p) => p.id === id));
  expect([...proposees].sort()).toEqual([...classes].sort());
});

it.each(PIECES)('%s : mêmes contrôles, rapport et temps de vol qu’avec ses tailles d’avant', (id) => {
  const resultats = (p: PieceCatalogue) =>
    [WHOOP, QUAD].map((base) => {
      const autre = piece(p.categorie === 'vtx' ? 'batterie-geprc-4s-1100-110c-lihv' : A03);
      const build = assembler([...base.map(piece), autre, p]);
      return [controlerCompatibilite(build), rapportPousseePoids(build), tempsVol(build, 'freestyle')];
    });
  expect(resultats(piece(id))).toEqual(resultats({ ...piece(id), classes: ['3.5po', '3po'] }));
});

it('A03 avec chaque batterie 1S : alerte de tension trop basse, jamais « ok »', () => {
  const ids = batteries(1);
  expect(ids.length).toBeGreaterThan(0);
  for (const id of ids) {
    expect(elements(id)).toMatchObject({ niveau: 'orange', message: { cle: 'cal.elements.vtx_pas_assez' } });
  }
});

it('A03 avec chaque batterie 2S : « ok », 7 V en fin de vol, juste le minimum annoncé', () => {
  const ids = batteries(2);
  expect(ids.length).toBeGreaterThan(0);
  expect([...new Set(ids.map((id) => `${elements(id)?.niveau} ${elements(id)?.message.cle}`))]).toEqual(['ok cal.elements.ok']);
});
