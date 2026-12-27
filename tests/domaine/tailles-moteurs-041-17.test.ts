/** Tailles de 13 moteurs déjà au catalogue (041-17) : classes figées, filtre, et aucun résultat changé. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogue } from '@/catalogue/schema';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { LigneBuild } from '@/domaine/modele/build';

const TAILLES = ['2po', '2.5po', '3po', '3.5po', '5po', '7po', '65mm', '75mm'] as const;
const MOTEURS: [string, (typeof TAILLES)[number][]][] = [
  ['moteur-t-motor-f1404-2900kv', ['3po', '3.5po']],
  ['moteur-t-motor-f1404-3800kv', ['3po', '3.5po']],
  ['moteur-t-motor-f1404-4600kv', ['3po', '3.5po']],
  ['moteur-t-motor-f1408-ii-2800kv', ['3po', '3.5po']],
  ['moteur-t-motor-f1408-ii-3950kv', ['3po', '3.5po']],
  ['moteur-t-motor-pacer-p1804-2400kv', ['3po', '3.5po']],
  ['moteur-t-motor-pacer-p1804-3400kv', ['3po', '3.5po']],
  ['moteur-geprc-speedx2-1404-3000kv', ['3po', '3.5po']],
  ['moteur-geprc-speedx2-1505-4300kv', ['2.5po', '3po', '3.5po']],
  ['moteur-emax-eco-ii-2004-3000kv', ['3po', '3.5po', '5po']],
  ['moteur-deepspace-aether-1404-4600kv', ['2.5po', '3po', '3.5po']],
  ['moteur-deepspace-aether-1505-4000kv', ['2.5po', '3po', '3.5po']],
  ['moteur-deepspace-aether-2006-2550kv', ['3po', '3.5po', '5po']],
];

function piece(id: string): PieceCatalogue {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

it.each(MOTEURS)('%s : proposé pour ses tailles annoncées, et seulement pour elles', (id, classes) => {
  expect(piece(id).classes).toEqual(classes);
  const proposees = TAILLES.filter((classe) =>
    chargerCatalogue().rechercher('', { categorie: 'moteur', classe }).some((p) => p.id === id),
  );
  expect([...proposees].sort()).toEqual([...classes].sort());
});

const AUTRES = ['chassis-iflight-aos-3-5-v5-1', 'esc-speedybee-blheli-s-35a-mini-4-en-1', 'fc-speedybee-f7-mini', 'vtx-iflight-borg-race-200mw'];
const HELICES = ['helice-gemfan-d90-3', 'helice-hqprop-durable-t3-5x2x3', 'helice-gemfan-hurricane-51433-3'];
const BATTERIES = ['batterie-tattu-2s-hv-650-95c', 'batterie-geprc-4s-lihv-660-90c', 'batterie-tattu-r-line-6s-650-95c'];

function resultats(moteur: PieceCatalogue, helice: string, batterie: string) {
  const pieces = [moteur, piece(helice), piece(batterie), ...AUTRES.map(piece)];
  const build = { id: 'b', nom: 'b', lignes: pieces.map((p) => ({ role: p.categorie, quantite: 1, piece: p }) as LigneBuild) };
  return [controlerCompatibilite(build), rapportPousseePoids(build), tempsVol(build, 'freestyle')];
}

it.each(MOTEURS)('%s : mêmes contrôles, rapport et temps de vol qu’avec sa seule taille d’avant', (id) => {
  for (const helice of HELICES) {
    for (const batterie of BATTERIES) {
      expect(resultats(piece(id), helice, batterie)).toEqual(resultats({ ...piece(id), classes: ['3.5po'] }, helice, batterie));
    }
  }
});
