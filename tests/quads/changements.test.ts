/** Changer les pièces d'un quad (ticket 022), sur une vraie base : un geste, une ligne d'historique, tout ou rien. */
import type { CategoriePiece } from '@/catalogue/schema';
import { ErreurAnnulationRefusee } from '@/donnees/depots/quads';
import { corrigerDivers, demonter, monterDivers, monterNouvellePiece, monterPiece } from '@/quads/changements';

import { nouvelleBase } from '../ui/donnees-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('../ui/donnees-appli'));

const PIECES: Record<CategoriePiece, string> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2306-1755kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const SANGLE = { nom: 'Sangle', poids_g: 5, prix_centimes: null };
const catalogue = (role: CategoriePiece) => ({ ref_type: 'catalogue' as const, ref_id: PIECES[role] });

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
const etat = async () => ({
  pieces: await donnees.base.lire('SELECT rowid, * FROM quad_piece ORDER BY rowid'),
  historique: await donnees.base.lire('SELECT rowid, * FROM quad_historique ORDER BY rowid'),
  perso: await donnees.base.lire('SELECT * FROM piece_perso'),
});

beforeEach(async () => {
  donnees = await nouvelleBase();
  ({ id } = await donnees.depots.quads.creer({ nom: 'Quad' }));
});

it.each(Object.keys(PIECES) as CategoriePiece[])('%s : posé, remplacé, retiré ; une seule pièce dans le rôle, une ligne par geste', async (role) => {
  const { depots } = donnees;
  expect(await monterPiece(depots, id, role, catalogue(role))).toMatchObject({ role, avant: false, apres: true });
  // Sans dire laquelle : celle du rôle est remplacée, jamais doublée.
  expect(await monterPiece(depots, id, role, catalogue(role))).toMatchObject({ role, avant: true, apres: true });
  const { lignes } = await depots.quads.listerPieces(id);
  expect(lignes).toHaveLength(1);
  expect(lignes[0].quantite).toBe(role === 'moteur' || role === 'helice' ? 4 : 1);
  expect(await demonter(depots, lignes[0].id, role)).toMatchObject({ role, avant: true, apres: false });
  expect((await depots.quads.listerPieces(id)).lignes).toHaveLength(0);
  expect((await etat()).historique).toHaveLength(3);
});

it('pièce d’un autre rôle, ou disparue : refusée, rien n’est écrit', async () => {
  const avant = await etat();
  await expect(monterPiece(donnees.depots, id, 'esc', catalogue('fc'))).rejects.toThrow('Pièce introuvable');
  await expect(monterPiece(donnees.depots, id, 'esc', { ref_type: 'perso', ref_id: 'x' })).rejects.toThrow('Pièce introuvable');
  expect(await etat()).toEqual(avant);
});

it('annuler deux fois : la seconde est refusée et ne change rien', async () => {
  const { depots } = donnees;
  await monterPiece(depots, id, 'esc', catalogue('esc'));
  await monterPiece(depots, id, 'vtx', catalogue('vtx'));
  const avant = await etat();
  const gestes = [
    () => monterPiece(depots, id, 'esc', catalogue('esc')),
    () => monterDivers(depots, id, SANGLE),
    async () => demonter(depots, (await depots.quads.listerPieces(id)).lignes[0].id, 'esc'),
  ];
  for (const geste of gestes) {
    const { annulation } = await geste();
    await depots.quads.annulerChangement(annulation!);
    expect(await etat()).toEqual(avant);
    await expect(depots.quads.annulerChangement(annulation!)).rejects.toThrow(ErreurAnnulationRefusee);
    expect(await etat()).toEqual(avant);
  }
});

describe.each(['quad_piece', 'quad_historique'])('panne en écrivant dans %s', (table) => {
  it.each(['INSERT', 'UPDATE', 'DELETE'])('%s : tout, ou rien', async (ordre) => {
    const { depots, base } = donnees;
    await monterPiece(depots, id, 'esc', catalogue('esc'));
    await monterDivers(depots, id, SANGLE);
    const { lignes } = await depots.quads.listerPieces(id);
    const divers = lignes.find((l) => l.role === 'divers')!.id;
    const gestes = [
      () => monterPiece(depots, id, 'esc', catalogue('esc')),
      () => monterNouvellePiece(depots, id, { categorie: 'vtx', nom: 'Mon VTX', marque: null, poids_g: 9, prix_centimes: null, caracteristiques: {} }),
      () => monterDivers(depots, id, SANGLE, divers),
      () => monterDivers(depots, id, SANGLE),
      () => demonter(depots, lignes.find((l) => l.role === 'esc')!.id, 'esc'),
    ];
    let pannes = 0;
    for (const geste of gestes) {
      const avant = await etat();
      await base.executerScript(`CREATE TRIGGER panne BEFORE ${ordre} ON ${table} BEGIN SELECT RAISE(ABORT, 'disque plein'); END`);
      const echec = await geste().then(() => false, () => true);
      await base.executerScript('DROP TRIGGER panne');
      const apres = await etat();
      if (echec) {
        pannes += 1;
        expect(apres).toEqual(avant);
      } else expect(apres.historique).toHaveLength(avant.historique.length + 1);
    }
    if (ordre === 'INSERT' && table === 'quad_historique') expect(pannes).toBe(gestes.length);
  });
});

it('divers : nom vide absent de la copie, jamais « » ; corrigé, il compte une fois', async () => {
  const { depots } = donnees;
  await monterDivers(depots, id, { ...SANGLE, nom: '  ' });
  const lire = async () => (await depots.quads.listerPieces(id)).lignes[0];
  expect((await lire()).instantane).toEqual({ poids_g: 5 });
  await corrigerDivers(depots, (await lire()).id, { nom: ' Vis ', poids_g: null, prix_centimes: 100 });
  expect(await lire()).toMatchObject({ quantite: 1, instantane: { nom: 'Vis', prix_centimes: 100 } });
  expect((await lire()).instantane).not.toHaveProperty('poids_g');
  await corrigerDivers(depots, (await lire()).id, { nom: '', poids_g: 5, prix_centimes: 100 });
  expect((await lire()).instantane).toEqual({ poids_g: 5, prix_centimes: 100 });
  expect((await etat()).historique).toHaveLength(1);
});
