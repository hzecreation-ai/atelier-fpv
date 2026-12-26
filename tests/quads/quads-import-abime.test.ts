/** Revue du BUG-013 : aller-retour répétés, gestes du 049 sur une copie vide venue d'un import, fichier de version 1. */
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import type { NouvellePieceQuad } from '@/donnees/depots/quads';
import type { Role } from '@/donnees/types';
import { quadResolu } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import referenceV1 from '../sauvegarde/reference-v1.json';
import referenceV2 from '../sauvegarde/reference-v2.json';

type Banc = Awaited<ReturnType<typeof creerDepotsDeTest>>;
const ROLES = ['chassis', 'moteur', 'helice', 'batterie', 'fc', 'esc', 'vtx', 'divers'] as const satisfies readonly Role[];

const piece = (role: Role, plus: object = {}): NouvellePieceQuad => ({
  role, quantite: 1, ...(role !== 'divers' && { ref_type: 'catalogue' as const, ref_id: role }),
  instantane: { nom: role, poids_g: 10, prix_centimes: 100, ...(role === 'fc' && { caracteristiques: { roles_integres: ['esc', 'vtx', 'camera', 'recepteur'] } }), ...plus },
});

async function creerQuad() {
  const banc = await creerDepotsDeTest();
  const { id } = await banc.depots.quads.creer({ nom: 'Q' }, ROLES.map((role) => piece(role)));
  expect(await totaux(banc, id)).toMatchObject({ poids: { qualite: 'exacte' }, prix: { incomplet: false, diversNonComptes: 0 } });
  return { banc, id };
}
async function totaux({ depots }: Banc, id: string) {
  const quad = quadResolu((await depots.quads.lire(id))!, await depots.quads.listerPieces(id));
  return { poids: poidsTotal(quad).avecBatterie, prix: prixTotal(quad) };
}
async function abimer({ base }: Banc, role: Role) {
  await base.executerScript(`PRAGMA ignore_check_constraints = ON; UPDATE quad_piece SET instantane = '{"nom":' WHERE role = '${role}'; PRAGMA ignore_check_constraints = OFF`);
}
async function exporter({ depots }: Banc) {
  return exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
    momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
  });
}
async function importer(contenu: string) {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const banc = await creerDepotsDeTest();
  await importerSauvegarde(banc.depots, analyse, { cheminsPhotos: new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, `photos/${id}.jpg`])), maintenant: '2026-12-25T21:00:00.000Z' });
  return { banc, analyse };
}
const lignesDe = async ({ depots }: Banc, id: string) => (await depots.quads.listerPieces(id)).lignes;
const ligneDe = async (banc: Banc, id: string, role: Role) => (await lignesDe(banc, id)).find((l) => l.role === role)!;

/** Quad dont une copie abîmée est passée par un export et un import : la ligne est là, sa copie est `{}`. */
async function quadImporte(role: Role) {
  const { banc, id } = await creerQuad();
  await abimer(banc, role);
  const { banc: autre } = await importer((await exporter(banc)).contenu);
  expect((await ligneDe(autre, id, role)).instantane).toEqual({});
  return { banc: autre, id, ligne: await ligneDe(autre, id, role) };
}

it.each(ROLES)('%s abîmé, trois aller-retour : jamais complet, perte dite une seule fois', async (role) => {
  const { banc, id } = await creerQuad();
  await abimer(banc, role);
  const perte = { table: 'quadPieces', id: expect.any(String), nom: 'Q', champ: 'instantane', effet: 'champ_vide' };
  let courant = banc;
  let lignes: unknown;
  for (const tour of [1, 2, 3]) {
    const { contenu, manques } = await exporter(courant);
    const { banc: suivant, analyse } = await importer(contenu);
    expect([manques, analyse.dejaNotes, analyse.trouves]).toEqual(tour === 1 ? [[perte], [perte], []] : [[], [], []]);
    courant = suivant;
    lignes ??= await lignesDe(courant, id);
    expect(await lignesDe(courant, id)).toEqual(lignes);
    const { poids, prix } = await totaux(courant, id);
    expect([poids.valeur, poids.qualite]).toEqual([undefined, 'manquante']);
    if (role !== 'divers') expect(prix.incomplet).toBe(true);
  }
});

// Le 049 compte le prix d'un divers : sa copie vidée, ce prix manque. À passer en `it` une fois corrigé.
it.failing('BUG-013, divers qui avait un prix : le prix ne se dit pas complet après l’import', async () => {
  const { banc, id } = await quadImporte('divers');
  expect((await totaux(banc, id)).prix.incomplet).toBe(true);
});

describe('gestes du 049 sur une copie vide importée', () => {
  it.each(ROLES)('%s : remplacer rend les totaux complets ; annuler remet la copie vide', async (role) => {
    const { banc, id, ligne } = await quadImporte(role);
    const avant = [await lignesDe(banc, id), await totaux(banc, id)];
    const { annulation } = await banc.depots.quads.remplacerPiece(ligne.id, piece(role));
    expect(await totaux(banc, id)).toMatchObject({ poids: { valeur: expect.any(Number), qualite: 'exacte' }, prix: { incomplet: false } });
    expect((await banc.depots.quads.listerHistorique(id)).lignes).toMatchObject([{ role, piece_retiree: {} }]);
    await banc.depots.quads.annulerChangement(annulation!);
    expect([await lignesDe(banc, id), await totaux(banc, id)]).toEqual(avant);
    expect((await banc.depots.quads.listerHistorique(id)).lignes).toEqual([]);
  });

  it('retirer, exporter, importer : historique gardé, aucun manque ; la carte assure de nouveau le rôle', async () => {
    const { banc, id, ligne } = await quadImporte('esc');
    await banc.depots.quads.retirerPiece(ligne.id);
    const { contenu, manques } = await exporter(banc);
    expect(manques).toEqual([]);
    const { banc: suivant } = await importer(contenu);
    expect((await suivant.depots.quads.listerHistorique(id)).lignes).toMatchObject([{ role: 'esc', piece_retiree: {}, piece_posee: null }]);
    expect((await totaux(suivant, id)).poids.qualite).toBe('exacte');
  });

  it('corriger : refusé pour une pièce, rien ne change ; permis pour un divers', async () => {
    const { banc, id, ligne } = await quadImporte('esc');
    const avant = await lignesDe(banc, id);
    await expect(banc.depots.quads.corrigerPiece(ligne.id, { poids_g: 9 })).rejects.toThrow('illisible');
    expect(await lignesDe(banc, id)).toEqual(avant);
    const autre = await quadImporte('divers');
    await autre.banc.depots.quads.corrigerPiece(autre.ligne.id, { nom: 'Sangle', poids_g: 10, prix_centimes: 100 });
    expect(await totaux(autre.banc, autre.id)).toMatchObject({ poids: { qualite: 'exacte' }, prix: { incomplet: false } });
  });
});

it.each<[number, object]>([[1, referenceV1], [2, referenceV2]])('fichier de référence v%d à la copie abîmée : ligne gardée vide, perte trouvée une fois, poids manquant', async (_version, reference) => {
  const fichier = JSON.parse(JSON.stringify(reference));
  const chassis = fichier.donnees.quadPieces.find((l: { role: string }) => l.role === 'chassis');
  const { quad_id, ...reste } = chassis;
  chassis.instantane = { nom: 'Châssis', poids_g: '120' };
  const { banc, analyse } = await importer(JSON.stringify(fichier));
  expect(analyse.trouves).toEqual([{ table: 'quadPieces', id: chassis.id, nom: 'Hibou', champ: 'instantane', effet: 'champ_vide' }]);
  expect(await ligneDe(banc, quad_id, 'chassis')).toEqual({ ...reste, quad_id, instantane: {} });
  expect((await totaux(banc, quad_id)).poids.manquants).toContainEqual({ role: 'chassis', donnee: 'piece' });
});
