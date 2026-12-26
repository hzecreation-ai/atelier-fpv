/** « Annuler » de la confirmation ne répond pas pendant la première seconde, sur chaque écran qui en a un (ticket 051). */
import { act, fireEvent, screen } from 'expo-router/testing-library';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece } from '@/pieces';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build, commun, perso, cat } = fr;
const RETRAIT = build.retire['annuler.a11y'];
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const contenu = async () => (await donnees.depots.builds.listerPieces(id)).map(({ role, ref_id, libelle_divers }) => [role, ref_id ?? libelle_divers]);
const mesPieces = async () => (await donnees.base.lire<{ nom: string; archive: number }>('SELECT nom, archive FROM piece_perso')).map(({ nom, archive }) => [nom, archive]);
const poser = (role: Role, ref_id: string) => donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
  ({ id } = await donnees.depots.builds.creer({ nom: 'A' }));
  await poser('esc', 'esc-speedybee-bls-55a-30x30');
  await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'Sangle', poids_divers_g: 5, quantite: 1 });
});

interface Geste {
  /** Rend l'état qu'« Annuler » doit remettre. */
  faire: () => Promise<unknown>;
  lire: () => Promise<unknown>;
  message: string;
  annuler: string;
}
const GESTES: Record<string, Geste> = {
  'pièce retirée du build': {
    faire: async () => {
      await ouvrirEcran(`/build/${id}`);
      await appuyer(/^ESC, BLS 55A/);
      await appuyer(build.choix.retirer.esc);
    },
    lire: contenu,
    message: build.retire.esc,
    annuler: RETRAIT,
  },
  'divers retiré du build': {
    faire: async () => {
      await ouvrirEcran(`/build/${id}`);
      await appuyer(/^Divers, Sangle/);
      await appuyer(build.divers.retirer);
    },
    lire: contenu,
    message: build.retire.divers,
    annuler: RETRAIT,
  },
  'pièce retirée depuis la validation': {
    faire: async () => {
      await poser('camera', 'disparue');
      await ouvrirEcran(`/build/${id}/valider`);
      await appuyer(build.choix.retirer.camera);
    },
    lire: contenu,
    message: build.retire.camera,
    annuler: RETRAIT,
  },
  'pièce remplacée dans le build': {
    faire: async () => {
      await ouvrirEcran(`/build/${id}`);
      await appuyer(/^ESC, BLS 55A/);
      await fireEvent.changeText(await screen.findByLabelText(cat.recherche), 'BLS 35A Mini V2');
      await appuyer(/^BLS 35A Mini V2/);
    },
    lire: contenu,
    message: build.remplace.esc,
    annuler: commun.annuler,
  },
  'pièce du pilote retirée du catalogue': {
    faire: async () => {
      const piece = await ajouterPiece(donnees.depots, { categorie: 'vtx', nom: 'Mon VTX', marque: null, poids_g: 7, prix_centimes: null, caracteristiques: {} } as never);
      await ouvrirEcran(`/catalogue/piece/${piece}`);
      await appuyer(perso.retirer);
    },
    lire: mesPieces,
    message: perso.retiree,
    annuler: commun.annuler,
  },
};

describe.each(Object.entries(GESTES))('%s', (nom, { faire, lire, message, annuler }) => {
  it('avant une seconde : ignoré, sans fermer ni manger l’appui suivant ; après : tout revient', async () => {
    const attendu = nom.includes('catalogue') ? [['Mon VTX', 0]] : [...(await contenu()), ...(nom.includes('validation') ? [['camera', 'disparue']] : [])];
    await faire();
    await screen.findByText(message);
    const fait = await lire();
    expect(fait).not.toEqual(attendu);

    for (const avance of [0, 999]) {
      jest.setSystemTime(Date.now() + avance);
      await appuyer(annuler);
      await act(async () => {});
      expect(await lire()).toEqual(fait);
      expect(screen.getByText(message)).toBeTruthy();
    }
    jest.setSystemTime(Date.now() + 1);
    await appuyer(annuler);
    await act(async () => {});
    expect(screen.queryByText(message)).toBeNull();
    expect((await lire() as unknown[]).toSorted()).toEqual(attendu.toSorted());
  });
});

it('un appui ignoré ne prolonge ni ne raccourcit les 6 s', async () => {
  await GESTES['pièce retirée du build'].faire();
  await screen.findByText(build.retire.esc);
  await appuyer(RETRAIT);
  await act(async () => jest.advanceTimersByTime(5900));
  expect(screen.getByText(build.retire.esc)).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(200));
  expect(screen.queryByText(build.retire.esc)).toBeNull();
});

it('l’heure du téléphone recule : « Annuler » répond toujours', async () => {
  await GESTES['pièce retirée du build'].faire();
  await screen.findByText(build.retire.esc);
  jest.setSystemTime(Date.now() - 3_600_000);
  await appuyer(RETRAIT);
  await act(async () => {});
  expect(await contenu()).toHaveLength(2);
});
