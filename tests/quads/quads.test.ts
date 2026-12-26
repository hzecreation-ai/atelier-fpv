/** Passage d'un build en quad et relecture de ses totaux, sur une vraie base (sql.js, ticket 020a). */
import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES } from '@/catalogue/schema';
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import type { ObjetJson, RefType, Role } from '@/donnees/types';
import { corrigerPiece, lireBuildPret, retablirPiece } from '@/pieces';
import { copierPieces, quadResolu } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';

const PIECES = [
  pieceMinimale('chassis', { poids_g: 100 }),
  moteurFictif({ id: 'moteur', poids_g: 30 }),
  pieceMinimale('helice', { poids_g: 4 }),
  pieceMinimale('esc', { poids_g: 12 }),
  pieceMinimale('fc', { poids_g: 8 }),
  pieceMinimale('fc', { id: 'aio', nom: 'Carte AIO', poids_g: 15, caracteristiques: { roles_integres: ['esc'], courant_continu_a: 40 } }),
  pieceMinimale('batterie', { poids_g: 200 }),
  pieceMinimale('vtx', { id: 'vtx-retire', poids_g: 6, retiree: true }),
];
const catalogue = creerCatalogue([fichierFictif(PIECES)]);
type Pose = [Role, string, RefType?];
const BASE: Pose[] = [['chassis', 'chassis-minimal'], ['moteur', 'moteur'], ['helice', 'helice-minimal']];
const COMPLET: Pose[] = [...BASE, ['fc', 'aio'], ['batterie', 'batterie-minimal']];

let base: Awaited<ReturnType<typeof creerDepotsDeTest>>['base'];
let depots: Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];
beforeEach(async () => {
  ({ base, depots } = await creerDepotsDeTest());
});

async function creerBuild(poses: readonly Pose[]) {
  const { id } = await depots.builds.creer({ nom: 'B' });
  for (const [role, ref_id, ref_type = 'catalogue'] of poses) {
    await depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
  }
  return id;
}
const lireBuild = async (id: string, livre = catalogue) => (await lireBuildPret(depots, id, livre))!;
async function valider(buildId: string, livre = catalogue) {
  const copie = copierPieces(await lireBuild(buildId, livre));
  if (!copie.complet) throw new Error(`à régler : ${JSON.stringify(copie.aRegler)}`);
  return (await depots.quads.creer({ nom: 'Q', build_origine_id: buildId }, copie.pieces)).id;
}
async function totaux(quadId: string) {
  const quad = quadResolu((await depots.quads.lire(quadId))!, await depots.quads.listerPieces(quadId));
  return { poids: poidsTotal(quad), prix: prixTotal(quad) };
}
async function totauxBuild(buildId: string, livre = catalogue) {
  const { build } = await lireBuild(buildId, livre);
  return { poids: poidsTotal(build), prix: prixTotal(build) };
}
const corriger = (id: string, poids_g: number, prix_centimes: number) =>
  corrigerPiece(depots, id, { poids_g, prix_centimes }, catalogue);
/** Écrit une ligne comme dans un fichier abîmé ou modifié à la main. */
async function abimer(sql: string, parametres: string[]) {
  await base.executerScript('PRAGMA ignore_check_constraints = ON');
  await base.executer(sql, parametres);
  await base.executerScript('PRAGMA ignore_check_constraints = OFF');
}

describe('du build au quad', () => {
  it('copie chaque pièce entière, dans l’ordre du build, et donne les mêmes totaux', async () => {
    const buildId = await creerBuild(COMPLET);
    await depots.builds.poserPiece(buildId, { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 3 });
    await corriger('moteur', 31.5, 2000);
    const quadId = await valider(buildId);

    const { lignes } = await depots.quads.listerPieces(quadId);
    expect(lignes.map(({ role }) => role)).toEqual(['chassis', 'moteur', 'helice', 'fc', 'batterie', 'divers']);
    // Corrigée : valeurs du pilote, référence du catalogue, reste de la fiche (poussée, source) gardé.
    const origine = catalogue.pieceParId('moteur')!;
    expect(lignes[1]).toMatchObject({ ref_type: 'catalogue', ref_id: 'moteur', quantite: 1 });
    expect(lignes[1].instantane).toEqual({ ...origine, poids_g: 31.5, prix_centimes: 2000 });
    expect(lignes[5]).toMatchObject({ ref_type: null, ref_id: null, quantite: 2 });
    expect(lignes[5].instantane).toEqual({ nom: 'Sangle', poids_g: 3 });

    const { poids, prix } = await totaux(quadId);
    expect({ poids, prix }).toEqual(await totauxBuild(buildId));
    // 100 + 4 × 31,5 + 4 × 4 + 15 (carte tout-en-un, une fois) + 2 × 3
    expect(poids.sansBatterie).toMatchObject({ valeur: 263, qualite: 'exacte' });
    expect(poids.avecBatterie.valeur).toBe(463);
    expect(poids.rolesNonComptes).toEqual(['camera', 'vtx', 'recepteur']);
    expect(prix).toMatchObject({ valeur: 8000, incomplet: true, diversNonComptes: 1 });
  });

  it('carte tout-en-un : prix compté une seule fois', async () => {
    for (const [id, prix] of [['chassis-minimal', 5000], ['moteur', 2000], ['helice-minimal', 100], ['aio', 7000], ['batterie-minimal', 3000]] as const) {
      await corriger(id, 10, prix);
    }
    const { prix, poids } = await totaux(await valider(await creerBuild(COMPLET)));
    expect(prix).toMatchObject({ valeur: 5000 + 4 * 2000 + 4 * 100 + 7000 + 3000, qualite: 'exacte', incomplet: false });
    expect(poids.avecBatterie.valeur).toBe(10 + 40 + 40 + 10 + 10);
  });

  it('le quad ne suit ni une correction, ni un rétablissement, ni le catalogue, ni la fin du build (D18)', async () => {
    const buildId = await creerBuild(COMPLET);
    await corriger('moteur', 31.5, 2000);
    const quadId = await valider(buildId);
    const [avant, pieces] = [await totaux(quadId), await depots.quads.listerPieces(quadId)];

    await corriger('moteur', 40, 9900);
    expect((await totauxBuild(buildId)).poids.sansBatterie.valeur).toBe(100 + 160 + 16 + 15);
    expect(await totaux(quadId)).toEqual(avant);
    await retablirPiece(depots, 'moteur');
    await depots.builds.supprimer(buildId);
    expect(await totaux(quadId)).toEqual(avant);
    expect(await depots.quads.listerPieces(quadId)).toEqual(pieces);
  });

  it('pièce ajoutée par le pilote, puis modifiée et retirée : la copie reste', async () => {
    const { id } = await depots.piecesPerso.creer({ categorie: 'esc', nom: 'Mon ESC', poids_g: 11, caracteristiques: { courant_continu_a: 45 } });
    const quadId = await valider(await creerBuild([...BASE, ['esc', id, 'perso']]));
    await depots.piecesPerso.modifier(id, { nom: 'Autre', poids_g: 99 });
    await depots.piecesPerso.archiver(id);
    const { lignes } = await depots.quads.listerPieces(quadId);
    expect(lignes[3]).toMatchObject({ ref_type: 'perso', ref_id: id });
    expect(lignes[3].instantane).toEqual({ id, categorie: 'esc', nom: 'Mon ESC', poids_g: 11, caracteristiques: { courant_continu_a: 45 } });
    expect((await totaux(quadId)).poids.sansBatterie.valeur).toBe(100 + 120 + 16 + 11);
  });

  it('pièce retirée du catalogue ou de « Mes pièces » : copiée normalement', async () => {
    const { id } = await depots.piecesPerso.creer({ categorie: 'esc', nom: 'Vieil ESC', poids_g: 11, caracteristiques: {} });
    await depots.piecesPerso.archiver(id);
    const copie = copierPieces(await lireBuild(await creerBuild([['vtx', 'vtx-retire'], ['esc', id, 'perso']])));
    expect(copie).toMatchObject({ complet: true, pieces: [{ instantane: { poids_g: 6 } }, { instantane: { nom: 'Vieil ESC' } }] });
  });

  it('build renvoyant à une ligne de correction (fichier modifié à la main) : le quad renvoie au catalogue', async () => {
    await corriger('moteur', 31.5, 2000);
    const [{ id }] = await depots.piecesPerso.lireToutes();
    const buildId = await creerBuild([['moteur', 'moteur']]);
    await base.executer("UPDATE build_piece SET ref_type = 'perso', ref_id = ?", [id]);
    const { lignes } = await depots.quads.listerPieces(await valider(buildId));
    expect(lignes).toMatchObject([{ ref_type: 'catalogue', ref_id: 'moteur', instantane: { id: 'moteur', poids_g: 31.5 } }]);
  });

  it('build vide, rôles vides, données absentes : acceptés, jamais comptés 0', async () => {
    expect(copierPieces(await lireBuild(await creerBuild([])))).toEqual({ complet: true, pieces: [] });

    const { id } = await depots.piecesPerso.creer({ categorie: 'moteur', nom: 'M', poids_g: 30, caracteristiques: {} });
    const buildId = await creerBuild([['moteur', id, 'perso']]);
    await depots.builds.poserPiece(buildId, { role: 'divers', quantite: 1 });
    const quadId = await valider(buildId);
    const { lignes } = await depots.quads.listerPieces(quadId);
    expect(lignes[0].instantane).toEqual({ id, categorie: 'moteur', nom: 'M', poids_g: 30, caracteristiques: {} });
    expect(lignes[1].instantane).toEqual({});
    const { poids, prix } = await totaux(quadId);
    expect(poids).toEqual((await totauxBuild(buildId)).poids);
    expect(poids.sansBatterie.valeur).toBeUndefined();
    expect(poids.sansBatterie.manquants).toEqual(
      expect.arrayContaining([
        { role: 'chassis', donnee: 'piece' },
        { role: 'divers', donnee: 'poids_g', nom: undefined },
      ]),
    );
    // Un divers sans rien ne se distingue pas d'une copie vidée par la sauvegarde : son prix est dit inconnu (BUG-014).
    expect(prix).toMatchObject({
      qualite: 'manquante',
      manquants: [{ role: 'moteur', donnee: 'prix_centimes', nom: 'M' }, { role: 'divers', donnee: 'prix_centimes' }],
    });
  });
});

describe('pièce introuvable ou illisible', () => {
  it('rend la liste complète, dans l’ordre du build, et aucune pièce ; puis reprend une fois réglée', async () => {
    const abimee = await depots.piecesPerso.creer({ categorie: 'esc', nom: 'E', poids_g: 9, caracteristiques: {} });
    await base.executer("UPDATE piece_perso SET caracteristiques = '{\"inconnu\":1}' WHERE id = ?", [abimee.id]);
    // La carte intègre un ESC : sans blocage, le poids paraîtrait complet.
    const buildId = await creerBuild([['chassis', 'disparu'], ['moteur', 'moteur'], ['helice', 'chassis-minimal'], ['fc', 'aio'], ['esc', abimee.id, 'perso']]);
    const copie = copierPieces(await lireBuild(buildId));
    const lignes = await depots.builds.listerPieces(buildId);
    expect(copie).toEqual({
      complet: false,
      aRegler: [
        { ligneId: lignes[0].id, role: 'chassis' },
        { ligneId: lignes[2].id, role: 'helice' }, // pièce d'une autre catégorie
        { ligneId: lignes[4].id, role: 'esc' },
      ],
    });
    expect(await compterLignes(base, 'quad')).toBe(0);

    if (copie.complet) throw new Error('attendu : à régler');
    for (const { ligneId } of copie.aRegler) await depots.builds.retirerPiece(ligneId);
    expect(copierPieces(await lireBuild(buildId))).toMatchObject({ complet: true, pieces: [{ role: 'moteur' }, { role: 'fc' }] });
  });

  it.each(CATEGORIES)('%s introuvable : bloque et nomme son rôle', async (role) => {
    expect(copierPieces(await lireBuild(await creerBuild([[role, 'disparu']])))).toMatchObject({ complet: false, aRegler: [{ role }] });
  });
});

describe('quad abîmé', () => {
  const instantane = (role: Role, valeur: ObjetJson | string | number | null) =>
    abimer('UPDATE quad_piece SET instantane = ? WHERE role = ?', [typeof valeur === 'string' ? valeur : JSON.stringify(valeur), role]);
  let quadId: string;
  beforeEach(async () => {
    const buildId = await creerBuild([...COMPLET, ['esc', 'esc-minimal']]);
    await depots.builds.poserPiece(buildId, { role: 'divers', quantite: 1, libelle_divers: 'Sangle', poids_divers_g: 3 });
    quadId = await valider(buildId);
  });

  // La carte tout-en-un du quad intègre un ESC : elle ne doit pas cacher celui qu'on ne peut plus lire.
  it.each<[string, Role, ObjetJson | string | number | null]>([
    ['JSON illisible', 'esc', '{'],
    ['copie vide', 'esc', {}],
    ['sans nom', 'esc', { categorie: 'esc', nom: '', poids_g: 12 }],
    ['autre catégorie', 'esc', { categorie: 'fc', nom: 'F', poids_g: 12 }],
    ['liste', 'esc', '[]'],
    ['null', 'esc', null],
    ['nombre', 'divers', 5],
    ['JSON illisible', 'divers', '{'],
    ['copie vide', 'divers', {}],
    ['poids en texte', 'divers', { nom: 'S', poids_g: '3' }],
  ])('%s (%s) : ni poids, ni plantage', async (_, role, valeur) => {
    await instantane(role, valeur);
    const { poids, prix } = await totaux(quadId);
    expect(poids.sansBatterie).toMatchObject({ qualite: 'manquante' });
    expect(poids.sansBatterie.valeur).toBeUndefined();
    expect(poids.avecBatterie.valeur).toBeUndefined();
    expect(prix.valeur).toBeUndefined();
  });

  it('prix : une pièce illisible le rend incomplet, jamais complet', async () => {
    for (const { role, instantane: copie } of (await depots.quads.listerPieces(quadId)).lignes) {
      if (role !== 'divers') await instantane(role, { ...copie, prix_centimes: 100 });
    }
    expect((await totaux(quadId)).prix).toMatchObject({ valeur: 1200, incomplet: false });
    await instantane('esc', '{');
    expect((await totaux(quadId)).prix).toMatchObject({ valeur: 1100, incomplet: true });
  });

  it.each(['{', '5'])('batterie illisible (%s) : le poids sans batterie reste connu', async (valeur) => {
    const avant = (await totaux(quadId)).poids.sansBatterie;
    await instantane('batterie', valeur);
    const { poids } = await totaux(quadId);
    expect(poids.sansBatterie).toEqual(avant);
    expect(poids.avecBatterie.valeur).toBeUndefined();
    expect(poids.avecBatterie.manquants).toEqual([{ role: 'batterie', donnee: 'piece' }]);
  });

  it('divers avec un prix (049) : compté selon sa quantité ; prix vidé ou nul : de nouveau non compté', async () => {
    const [{ id }] = (await depots.quads.listerPieces(quadId)).lignes.filter(({ role }) => role === 'divers');
    await depots.quads.corrigerPiece(id, { prix_centimes: 450, quantite: 2 });
    expect((await totaux(quadId)).prix).toMatchObject({ valeur: 900, diversNonComptes: 0 });
    await depots.quads.corrigerPiece(id, { prix_centimes: null });
    expect((await totaux(quadId)).prix).toMatchObject({ qualite: 'manquante', diversNonComptes: 1 });
    await instantane('divers', { nom: 'S', poids_g: 3, prix_centimes: null });
    expect((await totaux(quadId)).prix.manquants.filter(({ role }) => role === 'divers')).toEqual([]);
  });

  it('copie ancienne, sans catégorie ou aux caractéristiques abîmées : poids gardé', async () => {
    const { valeur } = (await totaux(quadId)).poids.sansBatterie;
    await instantane('esc', { nom: 'E', poids_g: 12 });
    await instantane('moteur', { categorie: 'moteur', nom: 'M', poids_g: 30, caracteristiques: 5 });
    expect((await totaux(quadId)).poids.sansBatterie.valeur).toBe(valeur);
  });
});

it('sauvegarde puis import : mêmes pièces, mêmes totaux, sans manque', async () => {
  const buildId = await creerBuild(COMPLET);
  await depots.builds.poserPiece(buildId, { role: 'divers', quantite: 1 });
  const quadId = await valider(buildId);
  const { contenu, manques } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
  expect(manques).toEqual([]);
  const autre = await creerDepotsDeTest();
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error('sauvegarde refusée');
  await importerSauvegarde(autre.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-25T21:00:00.000Z' });
  const avant = [await depots.quads.listerPieces(quadId), await totaux(quadId)];
  ({ base, depots } = autre);
  expect([await depots.quads.listerPieces(quadId), await totaux(quadId)]).toEqual(avant);
});

it('cinq pièces livrées par catégorie : mêmes totaux que dans le build', async () => {
  const livre = chargerCatalogue();
  const buildId = await creerBuild([]);
  let copiees = 0;
  for (const categorie of CATEGORIES) {
    for (const { id } of livre.pieces.filter((piece) => piece.categorie === categorie).slice(0, 5)) {
      await depots.builds.poserPiece(buildId, { role: categorie, ref_type: 'catalogue', ref_id: id, quantite: 1 });
      expect(await totaux(await valider(buildId, livre))).toEqual(await totauxBuild(buildId, livre));
      copiees += 1;
    }
  }
  expect(copiees).toBeGreaterThanOrEqual(CATEGORIES.length);
});
