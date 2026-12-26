/** Revue du BUG-014 : quad dont la pièce de « Mes pièces » n'existe plus ; gestes du 049, second aller-retour, comparaison du 031b. */
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import type { NouvellePieceQuad } from '@/donnees/depots/quads';
import type { Role } from '@/donnees/types';
import { quadResolu } from '@/quads';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

type Banc = Awaited<ReturnType<typeof creerDepotsDeTest>>;
const piece = (role: Role, ref_id: string = role, plus: Partial<NouvellePieceQuad> = {}): NouvellePieceQuad => ({
  role, ref_type: 'catalogue', ref_id, quantite: 1,
  instantane: { nom: ref_id, poids_g: 10, prix_centimes: 100, ...(role === 'fc' && { caracteristiques: { roles_integres: ['esc', 'vtx', 'camera', 'recepteur'] } }) },
  ...plus,
});

/** Un quad et un build avec le même ESC de « Mes pièces », et une carte qui intègre aussi un ESC. */
async function creerAtelier() {
  const banc = await creerDepotsDeTest();
  const { piecesPerso, builds, quads } = banc.depots;
  const esc = await piecesPerso.creer({ categorie: 'esc', nom: 'Mon ESC', poids_g: 12, prix_centimes: 700, caracteristiques: {} });
  const build = await builds.creer({ nom: 'B' });
  await builds.poserPiece(build.id, { role: 'esc', ref_type: 'perso', ref_id: esc.id, quantite: 1 });
  await builds.poserPiece(build.id, { role: 'fc', ref_type: 'catalogue', ref_id: 'fc', quantite: 1 });
  const posee = piece('esc', esc.id, { ref_type: 'perso', instantane: { nom: 'Mon ESC', poids_g: 12, prix_centimes: 700 } });
  const quad = await quads.creer({ nom: 'Q' }, [...(['chassis', 'moteur', 'helice', 'batterie', 'fc'] as const).map((r) => piece(r)), posee]);
  return { banc, id: quad.id, buildId: build.id, escId: esc.id, posee };
}
async function analyser({ depots }: Banc) {
  const { contenu, manques } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect([analyse.trouves, analyse.dejaNotes]).toEqual([[], manques]);
  return { analyse, manques };
}
async function sauverPuisImporter(banc: Banc) {
  const { analyse, manques } = await analyser(banc);
  const autre = await creerDepotsDeTest();
  await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-25T21:00:00.000Z' });
  return { autre, manques, analyse };
}
const lignesDe = async ({ depots }: Banc, id: string) => (await depots.quads.listerPieces(id)).lignes;
async function totaux({ depots }: Banc, id: string) {
  const quad = quadResolu((await depots.quads.lire(id))!, await depots.quads.listerPieces(id));
  return { poids: poidsTotal(quad), prix: prixTotal(quad) };
}

/** La pièce est abîmée puis écartée par la sauvegarde : après l'import, le quad renvoie à une pièce absente. */
async function importerSansSaPiece() {
  const { banc, id, buildId, escId, posee } = await creerAtelier();
  const avant = { lignes: await lignesDe(banc, id), totaux: await totaux(banc, id) };
  await banc.base.executerScript("PRAGMA ignore_check_constraints = ON; UPDATE piece_perso SET nom = ''; PRAGMA ignore_check_constraints = OFF");
  const { autre, manques, analyse } = await sauverPuisImporter(banc);
  expect(await autre.depots.piecesPerso.lire(escId)).toBeNull();
  return { origine: banc, banc: autre, id, buildId, escId, posee, avant, manques, analyse, ligne: (await lignesDe(autre, id)).find((l) => l.role === 'esc')! };
}

it('la pièce et la ligne du build sont écartées et dites ; le quad est intact', async () => {
  const { banc, id, buildId, avant, manques } = await importerSansSaPiece();
  expect(manques).toMatchObject([
    { table: 'piecesPerso', champ: 'nom', effet: 'ligne_ecartee' },
    { table: 'buildPieces', nom: 'B', champ: 'ref_id', effet: 'ligne_ecartee' },
  ]);
  expect(manques).toHaveLength(2);
  expect((await banc.depots.builds.listerPieces(buildId)).map(({ role }) => role)).toEqual(['fc']);
  expect({ lignes: await lignesDe(banc, id), totaux: await totaux(banc, id) }).toEqual(avant);
  expect(avant.totaux.poids.avecBatterie.qualite).toBe('exacte');
});

describe('gestes du 049', () => {
  it.each<[string, (b: Banc, ligneId: string) => ReturnType<Banc['depots']['quads']['retirerPiece'] | Banc['depots']['quads']['remplacerPiece']>]>([
    ['remplacer', (b, ligneId) => b.depots.quads.remplacerPiece(ligneId, piece('esc', 'neuf'))],
    ['retirer', (b, ligneId) => b.depots.quads.retirerPiece(ligneId)],
  ])('%s, puis annuler : quad et historique d’avant ; l’historique garde la copie', async (_, geste) => {
    const { banc, id, ligne, avant } = await importerSansSaPiece();
    const { annulation } = await geste(banc, ligne.id);
    expect((await banc.depots.quads.listerHistorique(id)).lignes).toMatchObject([{ role: 'esc', piece_retiree: { nom: 'Mon ESC', poids_g: 12 } }]);
    await banc.depots.quads.annulerChangement(annulation!);
    expect({ lignes: await lignesDe(banc, id), totaux: await totaux(banc, id) }).toEqual(avant);
    expect((await banc.depots.quads.listerHistorique(id)).lignes).toEqual([]);
  });

  it('corriger ici, peser, puis changer la pièce : comme pour toute autre', async () => {
    const { banc, id, ligne } = await importerSansSaPiece();
    await banc.depots.quads.corrigerPiece(ligne.id, { poids_g: 13 });
    expect((await lignesDe(banc, id)).find((l) => l.role === 'esc')).toEqual({ ...ligne, instantane: { ...ligne.instantane, poids_g: 13 } });
    await banc.depots.quads.peser(id, 100);
    await banc.depots.quads.retirerPiece(ligne.id);
    expect((await banc.depots.quads.listerPeseesAVerifier()).has(id)).toBe(true);
  });

  it('reposer la pièce absente, dans un quad ou un build : refusé, rien ne change', async () => {
    const { banc, id, buildId, escId, posee, ligne } = await importerSansSaPiece();
    const avant = await lignesDe(banc, id);
    await expect(banc.depots.quads.remplacerPiece(ligne.id, posee)).rejects.toThrow('introuvable');
    await expect(banc.depots.builds.poserPiece(buildId, { role: 'esc', ref_type: 'perso', ref_id: escId, quantite: 1 })).rejects.toThrow('introuvable');
    expect(await lignesDe(banc, id)).toEqual(avant);
  });
});

it('second et troisième aller-retour : même quad, aucun manque, aucune perte à comparer', async () => {
  const { banc, id, avant } = await importerSansSaPiece();
  let courant = banc;
  for (let tour = 2; tour <= 3; tour += 1) {
    const { autre, manques, analyse } = await sauverPuisImporter(courant);
    expect(manques).toEqual([]);
    expect(comparerSauvegarde(await courant.depots.sauvegarde.lireTout(), analyse)).toMatchObject({ situation: 'aucune_perte' });
    expect({ lignes: await lignesDe(autre, id), totaux: await totaux(autre, id) }).toEqual(avant);
    courant = autre;
  }
});

it('031b : la pièce encore saine sur ce téléphone est une perte nommée ; le quad, lui, n’en est pas une', async () => {
  const { origine, analyse, escId } = await importerSansSaPiece();
  await origine.base.executer("UPDATE piece_perso SET nom = 'Mon ESC'");
  const comparaison = comparerSauvegarde(await origine.depots.sauvegarde.lireTout(), analyse);
  // `autres` : la ligne du build, écartée avec sa pièce.
  expect(comparaison).toMatchObject({ situation: 'pertes', pertes: { quads: [], builds: [], pieces: [{ id: escId, nom: 'Mon ESC' }], autres: true } });
  const ligneBuild = (await origine.depots.sauvegarde.lireTout()).buildPieces.filter((l) => l.role === 'esc');
  expect(ligneBuild).toHaveLength(1);
  await origine.base.executer("DELETE FROM build_piece WHERE role = 'esc'");
  expect(comparerSauvegarde(await origine.depots.sauvegarde.lireTout(), analyse)).toMatchObject({ pertes: { quads: [], pieces: [{ id: escId }], autres: false } });
});
