/** Pièces ajoutées : enregistrement, modification, retrait ; usage d'une pièce dans les builds (ticket 014). */
import { creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif } from '@/catalogue/pieces-de-test';
import {
  ajouterPiece,
  chargerPieces,
  corrigerPiece,
  modifierPieceAjoutee,
  remettrePieceAjoutee,
  retirerPieceAjoutee,
  type PieceAjoutee,
} from '@/pieces';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const PIECE: PieceAjoutee = {
  categorie: 'moteur',
  nom: 'Été 2207',
  marque: null,
  poids_g: 31,
  prix_centimes: 0,
  caracteristiques: { kv: 1800 },
};
const catalogue = creerCatalogue([fichierFictif([moteurFictif()])]);

let depots: Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];
beforeEach(async () => {
  ({ depots } = await creerDepotsDeTest());
});
const mesPieces = async () => (await chargerPieces(depots, catalogue)).mesPieces().map(({ piece }) => piece);

it('ajouter, modifier, retirer, remettre', async () => {
  const id = await ajouterPiece(depots, PIECE);
  expect(await mesPieces()).toEqual([
    { id, categorie: 'moteur', nom: 'Été 2207', poids_g: 31, prix_centimes: 0, caracteristiques: { kv: 1800 } },
  ]);
  await modifierPieceAjoutee(depots, id, { ...PIECE, marque: 'M', prix_centimes: null, caracteristiques: {} });
  const modifiee = [{ id, categorie: 'moteur', nom: 'Été 2207', marque: 'M', poids_g: 31, caracteristiques: {} }];
  expect(await mesPieces()).toEqual(modifiee);
  await retirerPieceAjoutee(depots, id);
  expect(await mesPieces()).toEqual([]);
  await remettrePieceAjoutee(depots, id);
  expect(await mesPieces()).toEqual(modifiee);
});

it.each<[keyof PieceAjoutee, Partial<PieceAjoutee>]>([
  ['nom', { nom: '  ' }],
  ['poids_g', { poids_g: 0 }],
  ['poids_g', { poids_g: Infinity }],
  ['prix_centimes', { prix_centimes: 0.5 }],
  ['caracteristiques', { caracteristiques: { s_min: 6, s_max: 4 } }],
  ['caracteristiques', { categorie: 'fc', caracteristiques: { courant_continu_a: 45 } }],
])('pièce refusée (%s) : rien n’est écrit', async (champ, faute) => {
  await expect(ajouterPiece(depots, { ...PIECE, ...faute })).rejects.toMatchObject({ name: 'ErreurPieceInvalide', champ });
  const id = await ajouterPiece(depots, PIECE);
  const avant = await mesPieces();
  await expect(modifierPieceAjoutee(depots, id, { ...PIECE, ...faute })).rejects.toMatchObject({ champ });
  expect(await mesPieces()).toEqual(avant);
});

it('nombre de builds : chacun une fois, seulement ceux de la pièce', async () => {
  const id = await ajouterPiece(depots, PIECE);
  const { compterAvecPiece } = depots.builds;
  expect(await compterAvecPiece('perso', id)).toBe(0);
  for (const [ref_type, ref_id] of [['catalogue', 'moteur-fictif'], ['catalogue', 'moteur-fictif'], ['perso', id]] as const) {
    const build = await depots.builds.creer({ nom: 'B' });
    await depots.builds.poserPiece(build.id, { role: 'moteur', ref_type, ref_id, quantite: 4 });
  }
  expect(await compterAvecPiece('catalogue', 'moteur-fictif')).toBe(2);
  expect(await compterAvecPiece('perso', id)).toBe(1);
  expect(await compterAvecPiece('perso', 'moteur-fictif')).toBe(0);
});

it('sauvegarde puis restauration : pièces ajoutées, retirées et corrections identiques', async () => {
  await ajouterPiece(depots, { ...PIECE, caracteristiques: { kv: 1800, s_min: 4, s_max: 6 } });
  await ajouterPiece(depots, { ...PIECE, categorie: 'fc', caracteristiques: { roles_integres: ['esc', 'vtx'] } });
  await retirerPieceAjoutee(depots, await ajouterPiece(depots, PIECE));
  await corrigerPiece(depots, 'moteur-fictif', { poids_g: 33.1, prix_centimes: 2190, caracteristiques: { kv: 1755 } }, catalogue);
  const { contenu, manques } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0',
    versionCatalogue: '2026.12.1',
    exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20_812, heure_ms: 0 },
    photos: new Map(),
  });
  expect(manques).toEqual([]);
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const cible = (await creerDepotsDeTest()).depots;
  await importerSauvegarde(cible, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
  const lignes = await depots.piecesPerso.lireToutes();
  expect(lignes).toHaveLength(4);
  expect(await cible.piecesPerso.lireToutes()).toEqual(lignes);
});
