/**
 * Châssis du lot 041-3 dans les contrôles mécaniques (CAL-5 : 1, 2, 3 et 7). Les niveaux attendus
 * viennent des pages relues par la QA, pas des données : une valeur changée par erreur, ou inventée
 * là où la page ne dit rien, fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';

import { buildCompatible } from '../jeux/compatibilite';

interface Pieces {
  helice_po: number;
  moteur_mm: number;
  pile_mm: number;
  camera: string;
}

const FREESTYLE: Pieces = { helice_po: 5.1, moteur_mm: 16, pile_mm: 30.5, camera: '20mm' };
const COURSE: Pieces = { helice_po: 5.1, moteur_mm: 16, pile_mm: 20, camera: 'nano' };
const PETIT: Pieces = { helice_po: 3.5, moteur_mm: 12, pile_mm: 25.5, camera: 'micro' };

function niveaux(idChassis: string, { helice_po, moteur_mm, pile_mm, camera }: Pieces) {
  const piece = chargerCatalogue().pieceParId(idChassis);
  if (!piece) throw new Error(`Pièce absente du catalogue : ${idChassis}`);
  const { lignes, ...reste } = buildCompatible({
    helice: { diametre_po: helice_po },
    moteur: { entraxe_mm: [moteur_mm, moteur_mm] },
    fc: { entraxe_mm: [pile_mm, pile_mm] },
    esc: { entraxe_mm: [pile_mm, pile_mm] },
    camera: { format: camera },
  });
  // Le vrai châssis, entier : une donnée absente n'est pas complétée par celle du build d'essai.
  const build = { ...reste, lignes: lignes.map((l) => (l.role === 'chassis' ? { ...l, piece } : l)) } as BuildResolu;
  const resultats = controlerCompatibilite(build);
  return (['helice', 'entraxe_moteur', 'entraxe_pile', 'camera'] as const).map(
    (controle) => resultats.find((r) => r.controle === controle)?.niveau,
  );
}

// Niveaux dans l'ordre : hélice, entraxe moteur, pile, caméra.
it.each<[string, string, Pieces, string[]]>([
  ['fiche complète', 'chassis-axisflying-bando-5', FREESTYLE, ['ok', 'ok', 'ok', 'ok']],
  ['pile 20 seulement', 'chassis-axisflying-manta-5-pro-dc', FREESTYLE, ['ok', 'ok', 'rouge', 'ok']],
  ['course, pièces de course', 'chassis-deepspace-raven5', COURSE, ['ok', 'ok', 'ok', 'ok']],
  ['course, pièces de freestyle', 'chassis-deepspace-raven5', FREESTYLE, ['ok', 'ok', 'rouge', 'rouge']],
  ['hélice et caméra non publiées', 'chassis-iflight-mach-r5-ultra', COURSE, ['non_verifie', 'ok', 'ok', 'non_verifie']],
  ['entraxe moteur contradictoire, « 5 pouces » sans maximum', 'chassis-geprc-racer', COURSE, ['non_verifie', 'non_verifie', 'ok', 'ok']],
  ['entraxe moteur non publié', 'chassis-speedybee-fs225', FREESTYLE, ['non_verifie', 'non_verifie', 'ok', 'orange']],
  ['caméra non claire', 'chassis-smoothstyle-smoothstyle-5', FREESTYLE, ['ok', 'ok', 'ok', 'non_verifie']],
  ['5 pouces au plus', 'chassis-oddityrc-toothpick-5', COURSE, ['orange', 'ok', 'ok', 'ok']],
  ['3,5 pouces, pile et caméra non publiées', 'chassis-axisflying-cineon-c35-o3', PETIT, ['ok', 'ok', 'non_verifie', 'non_verifie']],
  ['3,5 pouces', 'chassis-flyfish-rc-volador-vx3-5-o4', PETIT, ['ok', 'ok', 'ok', 'ok']],
  ['3,5 pouces, pièces de 5 pouces', 'chassis-flyfish-rc-volador-vx3-5-o4', FREESTYLE, ['rouge', 'rouge', 'rouge', 'ok']],
])('%s : %s', (_cas, id, pieces, attendu) => {
  expect(niveaux(id, pieces)).toEqual(attendu);
});
