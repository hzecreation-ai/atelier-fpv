/** BUG-014 : ligne d'un quad abîmée ailleurs que dans sa copie, ou dont la pièce d'origine est perdue. */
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

async function sauver({ depots }: Banc) {
  const { contenu } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

async function sauverPuisImporter(sql: string) {
  const banc = await creerDepotsDeTest();
  const quadId = await creerQuad(banc);
  expect(await poids(banc, quadId)).toMatchObject({ valeur: VRAI_POIDS_G, qualite: 'exacte' });
  await banc.base.executerScript(`PRAGMA ignore_check_constraints = ON; PRAGMA foreign_keys = OFF; ${sql}`);
  const analyse = await sauver(banc);
  const autre = await creerDepotsDeTest();
  await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-25T21:00:00.000Z' });
  return { banc, autre, quadId, notes: analyse.dejaNotes, trouves: analyse.trouves };
}

describe('pièce de « Mes pièces » perdue : la ligne reste, avec sa copie (BUG-014)', () => {
  const lignes = async ({ depots }: Banc, quadId: string) => (await depots.quads.listerPieces(quadId)).lignes;

  it.each<[string, string, object[]]>([
    ['absente', 'DELETE FROM piece_perso', []],
    ['écartée, nom vide', "UPDATE piece_perso SET nom = ''", [{ table: 'piecesPerso', champ: 'nom', effet: 'ligne_ecartee' }]],
  ])('%s : poids juste, seule la pièce est notée', async (_cas, sql, attendues) => {
    const { banc, autre, quadId, notes, trouves } = await sauverPuisImporter(sql);
    expect(notes).toMatchObject(attendues);
    expect(notes).toHaveLength(attendues.length);
    expect(trouves).toEqual([]);
    expect(await lignes(autre, quadId)).toEqual(await lignes(banc, quadId));
    expect(await poids(autre, quadId)).toMatchObject({ valeur: VRAI_POIDS_G, qualite: 'exacte' });
    expect((await sauver(autre)).dejaNotes).toEqual([]);
  });

  it('dans le quad importé, retirer cette pièce puis annuler la remet', async () => {
    const { autre, quadId } = await sauverPuisImporter('DELETE FROM piece_perso');
    const avant = await lignes(autre, quadId);
    const { annulation } = await autre.depots.quads.retirerPiece(avant.find((l) => l.role === 'esc')!.id);
    await autre.depots.quads.annulerChangement(annulation!);
    expect(await lignes(autre, quadId)).toEqual(avant);
  });
});

// Limite acceptée (fiche BUG-014) : la ligne elle-même est abîmée, rien n'est deviné. Le quad se dit complet
// sans elle ; seule la liste des manques le dit.
describe('ligne elle-même abîmée : écartée, et la perte est dite au nom du quad', () => {
  it.each([
    ['quantité nulle', 'quantite', "UPDATE quad_piece SET quantite = 0 WHERE role = 'esc'"],
    ['référence illisible', 'ref_id', "UPDATE quad_piece SET ref_id = '../x' WHERE role = 'esc'"],
    ['référence absente', 'ref_id', "UPDATE quad_piece SET ref_type = NULL, ref_id = NULL WHERE role = 'esc'"],
    ['rôle illisible', 'role', "UPDATE quad_piece SET role = 'ESC' WHERE role = 'esc'"],
  ])('%s', async (_cas, champ, sql) => {
    const { autre, quadId, notes } = await sauverPuisImporter(sql);
    expect(notes).toEqual([{ table: 'quadPieces', id: expect.any(String), nom: 'Q', champ, effet: 'ligne_ecartee' }]);
    expect(await poids(autre, quadId)).toMatchObject({ valeur: VRAI_POIDS_G - POIDS_G.esc, qualite: 'exacte' });
  });
});
