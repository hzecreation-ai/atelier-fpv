/** Revue du ticket 020 réuni avec le 026 : confirmations des deux tickets, et quad créé puis utilisé dans un cycle. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ status: 'granted', granted: true }, async () => {}, async () => {}],
}));

const { quad: textes, build, bat, commun } = fr;
const PLUS = /^Ajouter un cycle/;
const NOTE = /^Cycle 1 noté/;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
/** Les cycles qui comptent : « Annuler » garde la ligne, marquée annulée. */
const cycles = async (id: string) => (await donnees.depots.cycles.lister(id)).filter(({ annule }) => !annule);
/** Laisse finir une écriture que rien n'annonce à l'écran. */
const laisserEcrire = () =>
  act(async () => {
    for (let n = 0; n < 50; n += 1) await Promise.resolve();
  });
const quads = () => donnees.depots.quads.lister();
const roles = async (id: string) => (await donnees.depots.builds.listerPieces(id)).map(({ role }) => role);

async function creerBuild(pieces: Partial<Record<Role, string>>) {
  const { id } = await donnees.depots.builds.creer({ nom: 'Rouge', style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(pieces)) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  return id;
}
const creerBatterie = async () => (await donnees.depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 })).id;

/** Crée le quad « Rouge », note un cycle avec lui, le tout à l'écran. */
async function volerAvecLeQuad() {
  await ouvrirEcran(`/build/${await creerBuild({ camera: 'camera-foxeer-micro-toothless-3' })}/valider`);
  await appuyer(textes.valider.creer);
  await bouton(textes.menu.a11y);
  await screen.unmount();
  const batterie = await creerBatterie();
  await ouvrirEcran(`/batteries/${batterie}`);
  await appuyer(PLUS);
  await screen.findByText(NOTE);
  await appuyer(new RegExp(`^${bat.fiche.quad}`));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Rouge' }));
  const [quad] = await quads();
  await laisserEcrire();
  expect((await cycles(batterie)).map(({ quad_id }) => quad_id)).toEqual([quad.id]);
  await screen.unmount();
  return { batterie, quad };
}

prechargerAppli('/batteries', '/batteries/x', '/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('« Annuler » de la confirmation', () => {
  it('« Cycle noté » : lu « Annuler », sans effet avant une seconde', async () => {
    const id = await creerBatterie();
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(PLUS);
    await screen.findByText(NOTE);
    passer(999);
    await appuyer(commun.annuler);
    expect(await cycles(id)).toHaveLength(1);
    expect(screen.getByText(NOTE)).toBeTruthy();
    passer(1);
    await appuyer(commun.annuler);
    await screen.findByText(bat.fiche.cycle_retire);
    expect(await cycles(id)).toHaveLength(0);
  });

  it('pièce retirée depuis la validation : lu « Annuler le retrait », sans effet avant une seconde', async () => {
    const id = await creerBuild({ camera: 'disparue' });
    await ouvrirEcran(`/build/${id}/valider`);
    await appuyer(build.choix.retirer.camera);
    await screen.findByText(build.retire.camera);
    expect(await roles(id)).toEqual([]);
    passer(999);
    await appuyer('Annuler le retrait');
    expect(await roles(id)).toEqual([]);
    expect(screen.getByText(build.retire.camera)).toBeTruthy();
    passer(1);
    await appuyer('Annuler le retrait');
    await screen.findByText(textes.valider['introuvable.titre']);
    expect(await roles(id)).toEqual(['camera']);
  });
});

it.failing('BUG-025 : au retour de « Choisir », la confirmation reste au-dessus de « Créer la fiche quad » sur deux lignes', async () => {
  await ouvrirEcran(`/build/${await creerBuild({ camera: 'disparue', vtx: 'disparu' })}/valider`);
  await fireEvent((await bouton(textes.valider.creer)).parent!, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 280, height: 112 } } });
  await fireEvent.press((await screen.findAllByRole('button', { name: /^Choisir/ }))[0]);
  await fireEvent.press(await bouton(new RegExp(`^(${commun.annuler}|${fr.cal.nav.retour})$`)));
  await appuyer(build.choix.retirer.vtx);
  const bande = (await screen.findByText(build.retire.vtx)).parent!;
  expect(Number(styleDe(bande).bottom)).toBeGreaterThanOrEqual(112 + 24);
});

describe('quad créé, puis « Quad utilisé » d’un cycle', () => {
  it('supprimé à l’écran : le cycle reste compté, sans quad, et n’est plus proposé', async () => {
    const { batterie, quad } = await volerAvecLeQuad();
    await ouvrirEcran(`/quad/${quad.id}`);
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    await screen.findByText(fr.atelier.liste.vide);
    expect(await quads()).toEqual([]);
    await screen.unmount();
    expect(await cycles(batterie)).toEqual([expect.objectContaining({ quad_id: null })]);
    await ouvrirEcran(`/batteries/${batterie}`);
    expect(await screen.findByLabelText('1 cycle')).toBeTruthy();
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 2 noté/);
    expect(screen.queryByText(bat.fiche.quad)).toBeNull();
  });

  it('supprimé pendant que la fiche batterie est ouverte : le choix échoue et le dit, le cycle reste', async () => {
    const { batterie, quad } = await volerAvecLeQuad();
    await ouvrirEcran(`/batteries/${batterie}`);
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 2 noté/);
    await donnees.depots.quads.supprimer(quad.id);
    await appuyer(new RegExp(`^${bat.fiche.quad}`));
    await fireEvent.press(await screen.findByRole('radio', { name: 'Rouge' }));
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect((await cycles(batterie)).map(({ quad_id }) => quad_id)).toEqual([null, null]);
  });

  it('exporté puis importé sur un autre téléphone : quad, pièces, batterie et cycle toujours liés', async () => {
    const { batterie, quad } = await volerAvecLeQuad();
    const pieces = await donnees.depots.quads.listerPieces(quad.id);
    const avant = await cycles(batterie);
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.24', exporteLe: '2026-12-26T20:15:00.000Z', momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    expect(analyse.trouves).toEqual([]);
    donnees = await nouvelleBase();
    await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T21:00:00.000Z' });
    expect(await quads()).toEqual([quad]);
    expect(await donnees.depots.quads.listerPieces(quad.id)).toEqual(pieces);
    expect(await cycles(batterie)).toEqual(avant);
    await ouvrirEcran(`/quad/${quad.id}`);
    expect(await screen.findByRole('header', { name: 'Rouge' })).toBeTruthy();
  });
});
