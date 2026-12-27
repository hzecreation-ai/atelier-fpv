/**
 * Châssis de 2 à 3 pouces (041-12) : valeurs relues sur les pages, réserves, filtre par taille et contrôles
 * mécaniques. Les niveaux attendus viennent des pages : une valeur inventée là où la page ne dit rien les change.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';

import { buildCompatible } from '../jeux/compatibilite';

const M66 = [6.6, 6.6];
const M9 = [9, 9];
const M12 = [12, 12];
const P20 = [20, 20];
const P25 = [25.5, 25.5];
const NM = ['nano', 'micro'];
const M20 = ['micro', '20mm'];

/** Seul châssis du lot dont la page écrit un maximum (« Props: Max 2.5inch »). */
const HELICE_MAX = 'axisflying-cineon-c25';

type Trous = number[];
type Ajout = [id: string, classe: string, poids_g: number, helice?: number, moteur?: Trous[], pile?: Trous[], camera?: string[]];

/** Taille d'hélice, entraxes de moteur, de pile et caméras ; `undefined` : non publié ou contradictoire. */
const AJOUTS: Ajout[] = [
  ['geprc-cl30-v3', '3po', 78, 3, [M9], [P25], ['20mm']],
  ['geprc-cl30-v2-o3', '3po', 67.6, 3, [M9], [P25], M20],
  ['geprc-cl30', '3po', 62.6, 3, [M9], undefined, NM],
  ['geprc-ct30', '3po', 103.2, 3, [M12], [P25], ['micro']],
  ['geprc-ct30-o3', '3po', 101.8, 3, [M12], [P25], ['20mm']],
  ['geprc-cr-cinerun-3', '3po', 84, 3, [M9]],
  ['geprc-skip-3', '3po', 16.7, 3, [M9]],
  ['geprc-cl25', '2.5po', 47.8, 2.5, [M9], [P25], M20],
  ['geprc-cl25-v2', '2.5po', 70.9, 2.5, [M9], [P25], ['20mm']],
  ['geprc-ct25', '2.5po', 87, 2.5, [M9], [P25], M20],
  ['geprc-ct25-v2', '2.5po', 110, 2.5, [M9], [P25], ['20mm']],
  ['geprc-ds25', '2.5po', 77.2, 2.5, [M9], [P25], ['20mm']],
  ['geprc-skip-2-5', '2.5po', 15.5, undefined, [M9]],
  ['geprc-ds22', '2po', 50.4, 2.2, [M9], [P25], ['20mm']],
  ['geprc-cl20', '2po', 53.4, 2, [M9], [P25], ['20mm']],
  ['geprc-ds20', '2po', 26, 2, [M66], [P25], M20],
  ['geprc-rp-2', '2po', 49.7, 2, [M9]],
  ['armattan-tadpole-3', '3po', 19.5, 3, undefined, undefined, ['nano']],
  ['newbeedrone-cinemah', '3po', 68, 3, [M12], [P20]],
  ['kd-drones-kd30', '3po', 81, 3, [M9, M12], [P20, P25]],
  ['kd-drones-kd25', '2.5po', 64, 2.5, [M9, M12], [P25]],
  ['kd-drones-kd20', '2po', 34, 2, [M9], [P25]],
  ['foxeer-foxwhoop-25', '2.5po', 54, 2.5, [M9], undefined, NM],
  ['betafpv-pavo20-pro-ii-o4-pro', '2po', 35.7, 2.2, [M9], [[26, 26]], ['20mm']],
  ['sub250-nanofly20', '2po', 8.4, 2, [M66], [P25], ['nano']],
  ['armattan-tadpole-2-5', '2.5po', 17.5, 2.5, undefined, undefined, ['nano']],
  ['axisflying-cineon-c25', '2.5po', 58.2, 2.5],
  ['geprc-px3', '3po', 24, 3],
  ['geprc-px2-5', '2.5po', 22, 2.5],
];

const catalogue = chargerCatalogue();

function chassis(id: string) {
  const piece = catalogue.pieceParId(`chassis-${id}`);
  if (piece?.categorie !== 'chassis') throw new Error(`Châssis absent du catalogue : ${id}`);
  return piece;
}

it.each(AJOUTS.map((ajout) => [ajout[0], ajout] as const))('%s : valeurs publiées, rien de plus', (_id, ajout) => {
  const [id, classe, poids_g, helice, moteur, pile, camera] = ajout;
  const piece = chassis(id);
  expect(piece).toMatchObject({ poids_g, classes: [classe], source: { verifie_le: '2026-12-27' } });
  expect(piece.source.type).toBe(/^(geprc|axisflying)-/.test(id) ? 'fabricant' : 'boutique');
  // `toEqual` ignore un champ `undefined`, mais refuse un champ saisi en trop.
  expect(piece.caracteristiques).toEqual({
    [id === HELICE_MAX ? 'helice_max_po' : 'helice_conseillee_po']: helice,
    entraxe_moteur_mm: moteur?.[0],
    autres_entraxes_moteur_mm: moteur && moteur.length > 1 ? moteur.slice(1) : undefined,
    entraxes_pile_mm: pile,
    formats_camera: camera,
  });
});

it('réserves : « poids approximatif » pour les kits au contenu douteux, « avec TPU » pour le C25', () => {
  const reserves = AJOUTS.flatMap(([id]) => (chassis(id).source.reserves ?? []).map((code) => `${id} ${code}`));
  expect(reserves).toEqual(
    ['geprc-cl30-v3', 'geprc-cl30-v2-o3', 'geprc-ct25-v2', 'geprc-ds25', 'geprc-ds22'].map((id) => `${id} poids_approche`).concat('axisflying-cineon-c25 poids_avec_tpu'),
  );
});

it.each([
  ['geprc-cl30-v3', '± 2 g'],
  ['geprc-cl25-v2', '± 2 g'],
  ['geprc-ct25', '± 5 g'],
  ['geprc-ct25-v2', '± 5 g'],
  ['geprc-ds22', '± 5 g'],
  ['geprc-ct30-o3', '107,3 g'],
  ['newbeedrone-cinemah', '78 g'],
  ['geprc-skip-2-5', '1,6 pouce'],
  ['geprc-cl30', '26,5'],
  ['armattan-tadpole-3', '16 x 16'],
])('%s : la remarque garde « %s »', (id, texte) => {
  expect(chassis(id).source.remarque).toContain(texte);
});

// Deux châssis annoncés de 3 à 3,5 ou 3,6 pouces étaient déjà au catalogue.
it.each([
  ['3po', ['speedybee-master3x', 'rvs-smolyeet35-v2']],
  ['2.5po', []],
  ['2po', []],
] as const)('filtre %s : les châssis de cette taille, et aucun autre', (classe, deja) => {
  const ids = catalogue.rechercher('', { categorie: 'chassis', classe }).map((p) => p.id);
  const attendus = [...deja, ...AJOUTS.filter((a) => a[1] === classe).map(([id]) => id)];
  expect([...ids].sort()).toEqual(attendus.map((id) => `chassis-${id}`).sort());
});

type Pieces = [helice_po: number, moteur_mm: number, pile_mm: number, camera: string];

function niveaux(id: string, [diametre_po, moteur_mm, pile_mm, format]: Pieces) {
  const pile = { entraxe_mm: [pile_mm, pile_mm] };
  const { lignes, ...reste } = buildCompatible({
    helice: { diametre_po }, moteur: { entraxe_mm: [moteur_mm, moteur_mm] }, fc: pile, esc: pile, camera: { format },
  });
  const piece = chassis(id);
  const build = { ...reste, lignes: lignes.map((l) => (l.role === 'chassis' ? { ...l, piece } : l)) } as BuildResolu;
  const resultats = controlerCompatibilite(build);
  return (['helice', 'entraxe_moteur', 'entraxe_pile', 'camera'] as const).map(
    (controle) => resultats.find((r) => r.controle === controle)?.niveau,
  );
}

// Niveaux dans l'ordre : hélice, entraxe moteur, pile, caméra.
it.each<[string, string, Pieces, string[]]>([
  ['3 pouces, fiche complète', 'geprc-cl30-v3', [3, 9, 25.5, '20mm'], ['ok', 'ok', 'ok', 'ok']],
  ['bras percés en 12 mm, caméra de 19 mm', 'geprc-ct30', [3, 9, 25.5, '20mm'], ['ok', 'rouge', 'ok', 'orange']],
  ['pile contradictoire', 'geprc-cl30', [3, 9, 25.5, 'micro'], ['ok', 'ok', 'non_verifie', 'ok']],
  ['hélice contradictoire', 'geprc-skip-2-5', [2.5, 9, 25.5, 'nano'], ['non_verifie', 'ok', 'non_verifie', 'non_verifie']],
  ['carte de whoop, entraxe non publié', 'armattan-tadpole-3', [3, 9, 25.5, 'nano'], ['ok', 'non_verifie', 'non_verifie', 'ok']],
  ['second entraxe moteur, pile de 20 mm', 'kd-drones-kd30', [3, 12, 20, '20mm'], ['ok', 'ok', 'ok', 'non_verifie']],
  ['2,5 pouces, caméra nano', 'geprc-cl25', [2.5, 9, 25.5, 'nano'], ['ok', 'ok', 'ok', 'orange']],
  ['2,5 pouces, hélice de 3 pouces', 'foxeer-foxwhoop-25', [3, 9, 20, 'nano'], ['rouge', 'ok', 'non_verifie', 'ok']],
  ['2,2 pouces, 26 mm pour une carte de 25,5', 'betafpv-pavo20-pro-ii-o4-pro', [2.2, 9, 25.5, '20mm'], ['ok', 'ok', 'ok', 'ok']],
  ['2 pouces, trois trous sur 6,6 mm', 'geprc-ds20', [2, 6.6, 25.5, '20mm'], ['ok', 'ok', 'ok', 'ok']],
  ['2 pouces, moteur de 9 mm sur 6,6 mm', 'sub250-nanofly20', [2, 9, 25.5, 'nano'], ['ok', 'rouge', 'ok', 'ok']],
])('%s : %s', (_cas, id, pieces, attendu) => {
  expect(niveaux(id, pieces)).toEqual(attendu);
});

// Décision du 2026-12-27 : la page cite 20 et 25,5 mm sans dire lesquels sont pour la pile.
it.each(['foxeer-foxwhoop-25', 'foxeer-foxwhoop-35'])('%s : pile jamais « ok »', (id) => {
  for (const pile of [20, 25.5]) expect(niveaux(id, [2.5, 9, pile, 'nano'])[2]).toBe('non_verifie');
});

// Réponse 1 du chef de projet (2026-12-27) : ces châssis entrent sans entraxe, donc sans aucun « ok » de fixation.
it.each(['armattan-tadpole-2-5', 'axisflying-cineon-c25', 'geprc-px3', 'geprc-px2-5'])(
  '%s : aucun entraxe publié, fixation jamais « ok »',
  (id) => {
    const taille = chassis(id).classes[0] === '3po' ? 3 : 2.5;
    for (const moteur of [6.6, 9, 12, 16]) {
      for (const pile of [16, 20, 25.5, 26, 30.5]) {
        const [helice, entraxe_moteur, entraxe_pile] = niveaux(id, [taille, moteur, pile, 'nano']);
        expect([moteur, pile, helice, entraxe_moteur, entraxe_pile]).toEqual([moteur, pile, 'ok', 'non_verifie', 'non_verifie']);
      }
    }
  },
);
