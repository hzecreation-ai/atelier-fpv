/** BUG-014 : ligne d'un quad écartée par la sauvegarde pour une autre raison que sa copie. */
import { poidsTotal } from '@/domaine/calcul/poids';
import { quadResolu } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const POIDS_G = { chassis: 100, moteur: 120, helice: 16, batterie: 200, fc: 15, esc: 12 };
const VRAI_POIDS_G = Object.values(POIDS_G).reduce((a, b) => a + b, 0);
type Banc = Awaited<ReturnType<typeof creerDepotsDeTest>>;

/** Quad avec un ESC du pilote à part, et une carte qui intègre aussi un ESC. */
async function creerQuad({ depots }: Banc) {
  const esc = await depots.piecesPerso.creer({ categorie: 'esc', nom: 'Mon ESC', poids_g: POIDS_G.esc, caracteristiques: {} });
  const pose = (role: 'chassis' | 'moteur' | 'helice' | 'batterie' | 'fc', parQuad = 1) => ({
    role, ref_type: 'catalogue' as const, ref_id: role, quantite: parQuad,
    instantane: { nom: role, poids_g: POIDS_G[role] / parQuad, ...(role === 'fc' && { caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur', 'camera'] } }) },
  });
  const quad = await depots.quads.creer({ nom: 'Q' }, [
    pose('chassis'), pose('moteur', 4), pose('helice', 4), pose('batterie'), pose('fc'),
    { role: 'esc', ref_type: 'perso', ref_id: esc.id, quantite: 1, instantane: { nom: 'Mon ESC', poids_g: POIDS_G.esc } },
  ]);
  return quad.id;
}
async function poids({ depots }: Banc, quadId: string) {
  return poidsTotal(quadResolu((await depots.quads.lire(quadId))!, await depots.quads.listerPieces(quadId))).avecBatterie;
}

async function sauverPuisImporter(sql: string) {
  const banc = await creerDepotsDeTest();
  const quadId = await creerQuad(banc);
  expect(await poids(banc, quadId)).toMatchObject({ valeur: VRAI_POIDS_G, qualite: 'exacte' });
  await banc.base.executerScript(`PRAGMA ignore_check_constraints = ON; PRAGMA foreign_keys = OFF; ${sql}`);
  const { contenu } = await exporterSauvegarde(banc.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const autre = await creerDepotsDeTest();
  await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-25T21:00:00.000Z' });
  return { notes: analyse.dejaNotes, poids: await poids(autre, quadId) };
}

const CAS: [string, string][] = [
  ['quantité nulle', "UPDATE quad_piece SET quantite = 0 WHERE role = 'esc'"],
  ['référence illisible', "UPDATE quad_piece SET ref_id = '../x' WHERE role = 'esc'"],
  ['référence absente', "UPDATE quad_piece SET ref_type = NULL, ref_id = NULL WHERE role = 'esc'"],
  ['pièce ajoutée absente', 'DELETE FROM piece_perso'],
  ['pièce ajoutée écartée, nom vide', "UPDATE piece_perso SET nom = ''"],
  ['rôle illisible', "UPDATE quad_piece SET role = 'ESC' WHERE role = 'esc'"],
];

it.each(CAS)('%s : la perte est dite', async (_cas, sql) => {
  expect((await sauverPuisImporter(sql)).notes).toContainEqual(expect.objectContaining({ table: 'quadPieces', nom: 'Q' }));
});

// À passer en `it` une fois la règle choisie (fiche BUG-014). Le poids peut manquer ou être juste, jamais être trop faible.
it.failing.each(CAS)('BUG-014, %s : le poids ne se dit pas complet sans la pièce', async (_cas, sql) => {
  expect([undefined, VRAI_POIDS_G]).toContain((await sauverPuisImporter(sql)).poids.valeur);
});
