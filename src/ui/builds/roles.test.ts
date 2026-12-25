import { creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { LigneBuild, LigneBuildPiece, Role } from '@/donnees/types';
import { chargerPieces } from '@/pieces';

import { nombreDe, poidsDivers, rolesAChoisir, rolesDuBuild } from './roles';

const catalogue = creerCatalogue([
  fichierFictif([
    pieceMinimale('fc', { id: 'aio', nom: 'AIO', caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } }),
    pieceMinimale('fc', { id: 'fc-simple', nom: 'FC simple' }),
    pieceMinimale('vtx', { id: 'video', nom: 'Unité vidéo', caracteristiques: { roles_integres: ['camera'] } }),
    pieceMinimale('recepteur', { id: 'nano', nom: 'Nano' }),
  ]),
]);
const BUILD: LigneBuild = {
  id: 'b', nom: 'B', notes: null, style_vol: null, poussee_saisie_g: null, poussee_saisie_pour: null, cree_le: '', modifie_le: '',
};
const ligne = (role: Role, ref_id: string | null, suite: Partial<LigneBuildPiece> = {}): LigneBuildPiece => ({
  id: `l-${role}`, build_id: 'b', role, ref_type: ref_id === null ? null : 'catalogue', ref_id, quantite: 1,
  libelle_divers: null, poids_divers_g: null, ...suite,
});
const resoudre = async (...lignes: LigneBuildPiece[]) =>
  (await chargerPieces({ piecesPerso: { lireToutes: async () => [] } } as never, catalogue)).resoudre(BUILD, lignes);
const etats = async (...lignes: LigneBuildPiece[]) =>
  Object.fromEntries(rolesDuBuild(await resoudre(...lignes)).map((r) => [r.role, r.etat === 'posee' ? `posee${r.hote ? ` + ${r.hote}` : ''}` : r.etat === 'integre' ? r.hote : r.etat]));

const TOUS = ['chassis', 'moteur', 'helice', 'fc', 'esc', 'batterie', 'camera', 'vtx', 'recepteur'];

it('build vide : les 9 rôles, dans l’ordre de la maquette ; les divers ne sont jamais à choisir', async () => {
  expect(rolesAChoisir(await resoudre(ligne('divers', null)))).toEqual(TOUS);
  expect(Object.keys(await etats())).toEqual(TOUS);
});

it('AIO : ESC, VTX et récepteur intégrés ; restent châssis, moteurs, hélices, batterie et caméra', async () => {
  expect(await etats(ligne('fc', 'aio'))).toMatchObject({ fc: 'posee', esc: 'AIO', vtx: 'AIO', recepteur: 'AIO', camera: 'vide' });
  expect(rolesAChoisir(await resoudre(ligne('fc', 'aio')))).toEqual(['chassis', 'moteur', 'helice', 'batterie', 'camera']);
});

it('récepteur posé en plus d’une AIO : les deux à bord ; d’un FC simple : rien à signaler', async () => {
  expect((await etats(ligne('fc', 'aio'), ligne('recepteur', 'nano'))).recepteur).toBe('posee + AIO');
  expect((await etats(ligne('fc', 'fc-simple'), ligne('recepteur', 'nano'))).recepteur).toBe('posee');
});

it('unité caméra et VTX : la caméra est intégrée, même à côté d’une AIO qui a son VTX', async () => {
  expect(await etats(ligne('vtx', 'video'))).toMatchObject({ vtx: 'posee', camera: 'Unité vidéo' });
  expect(await etats(ligne('fc', 'aio'), ligne('vtx', 'video'))).toMatchObject({ vtx: 'posee + AIO', camera: 'Unité vidéo' });
});

it('ESC introuvable à côté d’une AIO : reste introuvable et à choisir, jamais « intégré »', async () => {
  const lignes = [ligne('fc', 'aio'), ligne('esc', 'disparu')];
  expect((await etats(...lignes)).esc).toBe('introuvable');
  expect(rolesAChoisir(await resoudre(...lignes))).toContain('esc');
});

it('nombre à bord : toujours 4 moteurs et 4 hélices, la quantité enregistrée pour le reste', () => {
  expect(nombreDe(ligne('moteur', 'm', { quantite: 1 }))).toBe(4);
  expect(nombreDe(ligne('helice', 'h', { quantite: 8 }))).toBe(4);
  expect(nombreDe(ligne('batterie', 'b', { quantite: 2 }))).toBe(2);
});

it('poids d’un divers : celui de l’ensemble, sans bruit de calcul ; inconnu, il le reste', () => {
  expect(poidsDivers(ligne('divers', null, { poids_divers_g: 0.1, quantite: 3 }))).toBe(0.3);
  expect(poidsDivers(ligne('divers', null))).toBeUndefined();
});
