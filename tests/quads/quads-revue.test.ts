/** Revue du ticket 020a : pièces livrées une par une, D18 sur toutes les valeurs, copies abîmées et sauvegarde. */
import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES, type CategoriePiece } from '@/catalogue/schema';
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import type { RefType, Role } from '@/donnees/types';
import { ajouterPiece, corrigerPiece, lireBuildPret, modifierPieceAjoutee } from '@/pieces';
import { copierPieces, quadResolu } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

type Banc = Awaited<ReturnType<typeof creerDepotsDeTest>>;
let banc: Banc;
beforeEach(async () => {
  banc = await creerDepotsDeTest();
});

const ENTRAXES = { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20], [25.5, 25.5]] };
const catalogueDe = (poids_esc = 12, esc: object = ENTRAXES) =>
  creerCatalogue([
    fichierFictif([
      pieceMinimale('chassis', { poids_g: 100 }),
      pieceMinimale('moteur', { poids_g: 30 }),
      pieceMinimale('helice', { poids_g: 4 }),
      pieceMinimale('esc', { poids_g: poids_esc, caracteristiques: esc }),
      pieceMinimale('fc', { id: 'aio', nom: 'AIO', poids_g: 15, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } }),
      pieceMinimale('vtx', { id: 'unite', nom: 'Unité', poids_g: 28, caracteristiques: { roles_integres: ['camera'] } }),
      pieceMinimale('batterie', { poids_g: 200 }),
    ]),
  ]);
const catalogue = catalogueDe();
type Pose = [Role, string, RefType?];
const BASE: Pose[] = [['chassis', 'chassis-minimal'], ['moteur', 'moteur-minimal'], ['helice', 'helice-minimal'], ['batterie', 'batterie-minimal']];

async function creerBuild(poses: readonly Pose[]) {
  const { id } = await banc.depots.builds.creer({ nom: 'B' });
  for (const [role, ref_id, ref_type = 'catalogue'] of poses) await banc.depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
  return id;
}
async function valider(buildId: string, livre = catalogue) {
  const copie = copierPieces((await lireBuildPret(banc.depots, buildId, livre))!);
  if (!copie.complet) throw new Error('à régler');
  return (await banc.depots.quads.creer({ nom: 'Q', build_origine_id: buildId }, copie.pieces)).id;
}
async function totaux(quadId: string, { depots } = banc) {
  const quad = quadResolu((await depots.quads.lire(quadId))!, await depots.quads.listerPieces(quadId));
  return { poids: poidsTotal(quad), prix: prixTotal(quad) };
}
const copieDe = async (quadId: string, role: Role) =>
  (await banc.depots.quads.listerPieces(quadId)).lignes.find((ligne) => ligne.role === role)!.instantane;

async function sauverPuisImporter() {
  const { contenu, manques } = await exporterSauvegarde(banc.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
  const autre = await creerDepotsDeTest();
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error('sauvegarde refusée');
  await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-25T21:00:00.000Z' });
  return { autre, manques, analyse };
}

// Des centaines d'écritures en base, dont la durée suit le nombre de pièces livrées : délai plus long.
it('chaque pièce livrée, sans exception : copie identique après la base', async () => {
  const livre = chargerCatalogue();
  const parRole = CATEGORIES.map((categorie) => livre.pieces.filter((piece) => piece.categorie === categorie));
  let comparees = 0;
  for (let rang = 0; rang < Math.max(...parRole.map((pieces) => pieces.length)); rang += 1) {
    const pieces = parRole.flatMap((liste) => liste.slice(rang, rang + 1));
    const quadId = await valider(await creerBuild(pieces.map(({ categorie, id }): Pose => [categorie, id])), livre);
    const { lignes } = await banc.depots.quads.listerPieces(quadId);
    expect(lignes.map(({ instantane }) => instantane)).toEqual(pieces);
    comparees += lignes.length;
  }
  expect(comparees).toBe(livre.pieces.length);
}, 30_000);

it('D18 : poids, prix, plage et entraxes corrigés, puis changés au catalogue ; le quad garde tout', async () => {
  const corriger = (poids_g: number, prix_centimes: number, caracteristiques: object) =>
    corrigerPiece(banc.depots, 'esc-minimal', { poids_g, prix_centimes, caracteristiques }, catalogue);
  await corriger(13.5, 5990, { s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] });
  const buildId = await creerBuild([...BASE, ['esc', 'esc-minimal']]);
  const quadId = await valider(buildId);
  const [copie, avant] = [await copieDe(quadId, 'esc'), await totaux(quadId)];
  expect(copie).toMatchObject({
    poids_g: 13.5, prix_centimes: 5990,
    caracteristiques: { s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] },
  });
  expect(avant.poids.sansBatterie.valeur).toBe(100 + 120 + 16 + 13.5);

  await corriger(20, 1, { s_max: 4, entraxe_mm: [25.5, 25.5] });
  const nouveau = catalogueDe(50, {});
  expect((await lireBuildPret(banc.depots, buildId, nouveau))!.lignes.at(-1)!.prete!.piece.poids_g).toBe(20);
  expect(await copieDe(quadId, 'esc')).toEqual(copie);
  expect(await totaux(quadId)).toEqual(avant);
  // Un second quad du même build prend, lui, les valeurs d'aujourd'hui.
  expect((await copieDe(await valider(buildId, nouveau), 'esc')).poids_g).toBe(20);
});

it('pièce du pilote à plusieurs entraxes et rôles intégrés : tout est copié, modifier ensuite ne change rien', async () => {
  const piece = {
    categorie: 'fc' as const, nom: 'Mon AIO', marque: 'M', poids_g: 9.7, prix_centimes: 0,
    caracteristiques: { roles_integres: ['esc', 'vtx'], courant_continu_a: 20, s_max: 4, ...ENTRAXES },
  };
  const id = await ajouterPiece(banc.depots, piece);
  const quadId = await valider(await creerBuild([...BASE, ['fc', id, 'perso']]));
  const [copie, avant] = [await copieDe(quadId, 'fc'), await totaux(quadId)];
  expect(copie).toEqual({ id, ...piece });
  expect(avant.poids).toMatchObject({ sansBatterie: { valeur: 245.7 }, rolesNonComptes: ['camera', 'recepteur'] });
  await modifierPieceAjoutee(banc.depots, id, { ...piece, poids_g: 50, caracteristiques: {} });
  expect(await copieDe(quadId, 'fc')).toEqual(copie);
  expect(await totaux(quadId)).toEqual(avant);
});

it('pièce retirée du catalogue : copiée entière, sa mention comprise', async () => {
  const livre = creerCatalogue([fichierFictif([pieceMinimale('vtx', { retiree: true })])]);
  const quadId = await valider(await creerBuild([['vtx', 'vtx-minimal']]), livre);
  expect(await copieDe(quadId, 'vtx')).toEqual(livre.pieceParId('vtx-minimal'));
});

it('carte tout-en-un et unité vidéo : une ligne chacune, comptées une fois, tous les rôles assurés', async () => {
  const quadId = await valider(await creerBuild([...BASE, ['fc', 'aio'], ['vtx', 'unite']]));
  expect((await banc.depots.quads.listerPieces(quadId)).lignes).toHaveLength(6);
  const { poids } = await totaux(quadId);
  expect(poids).toMatchObject({ sansBatterie: { valeur: 100 + 120 + 16 + 15 + 28, qualite: 'exacte' }, rolesNonComptes: [] });
});

const ROLES: CategoriePiece[] = ['chassis', 'moteur', 'helice', 'batterie', 'esc', 'fc', 'vtx'];
const COMPLET: Pose[] = [...BASE, ['esc', 'esc-minimal'], ['fc', 'aio'], ['vtx', 'unite']];
const ABIMEES: [string, (copie: object) => string][] = [
  ['JSON coupé', (copie) => JSON.stringify(copie).slice(0, -5)],
  ['poids absent', (copie) => JSON.stringify({ ...copie, poids_g: undefined })],
  ['poids négatif', (copie) => JSON.stringify({ ...copie, poids_g: -1 })],
  ['poids nul', (copie) => JSON.stringify({ ...copie, poids_g: 0 })],
  ['poids en texte', (copie) => JSON.stringify({ ...copie, poids_g: '12' })],
  ['nom en nombre', (copie) => JSON.stringify({ ...copie, nom: 3 })],
  ['liste', () => '[]'],
];

/** Une copie abîmée dans un rôle, puis la vérification. */
async function abimer(quadId: string, role: Role, changer: (copie: object) => string) {
  const copie = await copieDe(quadId, role);
  await banc.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await banc.base.executer('UPDATE quad_piece SET instantane = ? WHERE role = ?', [changer(copie), role]);
  await banc.base.executerScript('PRAGMA ignore_check_constraints = OFF');
}

describe.each(ABIMEES)('copie abîmée (%s)', (_, changer) => {
  it.each(ROLES)('%s : poids total jamais donné', async (role) => {
    const quadId = await valider(await creerBuild(COMPLET));
    expect((await totaux(quadId)).poids.avecBatterie.qualite).toBe('exacte');
    await abimer(quadId, role, changer);
    const { avecBatterie, sansBatterie } = (await totaux(quadId)).poids;
    expect(avecBatterie).toMatchObject({ qualite: 'manquante' });
    expect(avecBatterie.valeur).toBeUndefined();
    if (role !== 'batterie') expect(sansBatterie.valeur).toBeUndefined();
  });
});

describe('sauvegarde puis import d’un quad à la copie abîmée', () => {
  const importer = async (nom: string, role: Role = 'esc') => {
    const quadId = await valider(await creerBuild(COMPLET));
    await banc.depots.quads.ajouterPiece(quadId, { role: 'divers', quantite: 2, instantane: { nom: 'Sangle', poids_g: 5 } });
    // Tout est connu au départ : sinon un total incomplet ne prouverait rien.
    await banc.base.executer("UPDATE quad_piece SET instantane = json_set(instantane, '$.prix_centimes', 100)");
    const avant = await totaux(quadId);
    expect([avant.poids.avecBatterie.qualite, avant.prix.incomplet, avant.prix.diversNonComptes]).toEqual(['exacte', false, 1]);
    await abimer(quadId, role, new Map(ABIMEES).get(nom)!);
    const { autre, manques, analyse } = await sauverPuisImporter();
    const { poids, prix } = await totaux(quadId, autre);
    return { quadId, autre, manques, notes: analyse.dejaNotes, poids: poids.avecBatterie, sansBatterie: poids.sansBatterie, prix };
  };

  it.each(['poids absent', 'poids nul'])('%s : la ligne revient, le poids manque toujours', async (nom) => {
    expect((await importer(nom)).poids.valeur).toBeUndefined();
  });

  const VIDEES = ['JSON coupé', 'poids négatif', 'poids en texte', 'nom en nombre', 'liste'];
  it.each(VIDEES)('%s : copie vidée, dite à l’export et à l’import', async (nom) => {
    const perte = [{ table: 'quadPieces', id: expect.any(String), nom: 'Q', champ: 'instantane', effet: 'champ_vide' }];
    expect(await importer(nom)).toMatchObject({ manques: perte, notes: perte });
  });

  // La carte intègre un ESC : sans la ligne vidée, plus rien ne dirait que le quad en avait un à part.
  it.each(VIDEES)('BUG-013, %s : ni le poids ni le prix ne se disent complets', async (nom) => {
    const { poids, sansBatterie, prix } = await importer(nom);
    for (const total of [poids, sansBatterie]) expect([total.valeur, total.qualite]).toEqual([undefined, 'manquante']);
    expect(prix.incomplet).toBe(true);
  });

  it.each<Role>([...ROLES, 'divers'])('BUG-013, %s à la copie coupée : poids et prix incomplets', async (role) => {
    const { poids, prix } = await importer('JSON coupé', role);
    expect(poids.valeur).toBeUndefined();
    // Le prix ne compte jamais les divers, et le dit toujours à part.
    expect([prix.incomplet, prix.diversNonComptes]).toEqual([role !== 'divers', 1]);
  });

  it('BUG-013 : second export après l’import, rien de plus n’est perdu ; pièce remplacée, le poids revient', async () => {
    const { quadId, autre } = await importer('JSON coupé');
    const lire = async (depots = autre.depots) => (await depots.quads.listerPieces(quadId)).lignes;
    const lignes = await lire();
    expect(lignes.find((l) => l.role === 'esc')).toMatchObject({ ref_id: 'esc-minimal', quantite: 1, instantane: {} });
    banc = autre;
    const second = await sauverPuisImporter();
    expect(second.manques).toEqual([]);
    expect(await lire(second.autre.depots)).toEqual(lignes);
    const { id } = lignes.find((l) => l.role === 'esc')!;
    await autre.depots.quads.remplacerPiece(id, { role: 'esc', ref_type: 'catalogue', ref_id: 'esc-minimal', quantite: 1, instantane: { nom: 'ESC', poids_g: 12 } });
    expect((await totaux(quadId, autre)).poids.sansBatterie).toMatchObject({ valeur: 100 + 120 + 16 + 12 + 15 + 28 + 10, qualite: 'exacte' });
  });
});
