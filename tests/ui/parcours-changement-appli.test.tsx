/**
 * Passage d'Expo Go à l'appli installée (ticket 060), dans la vraie appli et ses vrais fichiers, en mémoire : export
 * dans Expo Go, puis import dans une appli neuve, `__DEV__` faux, avec un autre dossier et une base vide.
 */
import Constants from 'expo-constants';
import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { shareAsync } from 'expo-sharing';
import { Dimensions, Platform } from 'react-native';

import fr from '@/i18n/fr.json';
import { adressePhoto } from '@/photos';

import { expo as app } from '../../app.json';
import { CHEMIN_PHOTO, PHOTO, remplirAtelier } from '../jeux/atelier';
import { vider } from '../jeux/sauvegardes';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
const mockPrevues = new Map<string, unknown>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
    getAllKeysSync: () => [...mockStockage.keys()],
  },
}));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `photo-${++mockNumero}` }));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => {}), isAvailableAsync: async () => true }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true, canAskAgain: true }),
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockPrevues.keys()].map((identifier) => ({ identifier })),
  cancelScheduledNotificationAsync: async (id: string) => void mockPrevues.delete(id),
  scheduleNotificationAsync: async (prevue: { identifier: string }) => void mockPrevues.set(prevue.identifier, prevue),
  addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
  getLastNotificationResponse: () => null,
  clearLastNotificationResponse: () => {},
}));

const { sauvegarde, onglets, quad } = fr;
/** Dossiers privés Android : chaque appli a les siens, illisibles par l'autre. */
const EXPO_GO = 'file:///data/user/0/host.exp.exponent';
const APPLI = 'file:///data/user/0/appli.installee';
/** `app.json` tel que chacune le reçoit : dans le manifeste de Metro, ou embarqué dans l'APK par `expo-constants`. */
const MANIFESTES = {
  [EXPO_GO]: { id: 'x', metadata: {}, extra: { expoClient: app, expoGo: {} } },
  [APPLI]: app,
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const titre = (name: string) => screen.findByRole('header', { name });
const photos = () => new Directory(Paths.document, 'photos');

/** Un téléphone neuf pour cette appli : base, préférences, rappels et dossiers vides. */
async function installer(racine: typeof EXPO_GO | typeof APPLI, dev: boolean) {
  jest.restoreAllMocks();
  mockStockage.clear();
  mockPrevues.clear();
  donnees = await nouvelleBase({ vraieHeure: true });
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', dev);
  jest.replaceProperty(Platform, 'OS', 'android');
  (Constants as unknown as { __rawManifest_TEST: unknown }).__rawManifest_TEST = MANIFESTES[racine];
  const [document, cache] = ['files', 'cache'].map((nom) => new Directory(racine, nom));
  for (const dossier of [document, cache]) dossier.create({ intermediates: true, idempotent: true });
  jest.spyOn(Paths, 'document', 'get').mockReturnValue(document);
  jest.spyOn(Paths, 'cache', 'get').mockReturnValue(cache);
}

/** Depuis l'ouverture de l'appli, par les onglets. Rend le texte du fichier donné au partage. */
async function exporter(): Promise<{ contenu: string; nom: string }> {
  jest.mocked(shareAsync).mockClear();
  await lancerAppli();
  await ouvrirSauvegarde();
  await appuyer(sauvegarde.export.bouton);
  await titre(sauvegarde.export.arrivee_titre);
  await waitFor(() => expect(shareAsync).toHaveBeenCalledTimes(1));
  const [uri, options] = jest.mocked(shareAsync).mock.calls[0];
  expect(options).toEqual({ mimeType: 'application/json' });
  expect(uri.startsWith(Paths.cache.uri)).toBe(true);
  const fichier = new File(uri);
  const contenu = await fichier.text();
  await appuyer(sauvegarde.export.arrivee_oui);
  await screen.findByText(sauvegarde.export.notee);
  return { contenu, nom: fichier.name };
}

async function ouvrirSauvegarde() {
  await fireEvent.press(await screen.findByRole('tab', { name: onglets.plus }));
  await appuyer(new RegExp(`^${sauvegarde.titre}`));
  await bouton(sauvegarde.import.choisir);
}

/** Tables à comparer : le chemin d'une photo et la date de sauvegarde sont propres à chaque téléphone. */
const comparables = async () => {
  const contenu = await vider(donnees.base);
  return {
    ...contenu,
    quads: contenu.quads.map((ligne) => ({ ...ligne, photo_chemin: ligne.photo_chemin !== null })),
    reglages: contenu.reglages.filter(({ cle }) => cle !== 'derniere_sauvegarde'),
  };
};

prechargerAppli('/plus/sauvegarde', '/sauvegarde/importer', '/quad/x');
beforeEach(() => Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } }));
afterEach(() => jest.restoreAllMocks());

it('export dans Expo Go, import dans l’appli neuve : tout y est, photo comprise, et elle sait exporter à son tour', async () => {
  await installer(EXPO_GO, true);
  const { quad: hibou, b1 } = await remplirAtelier(donnees.depots);
  photos().create({ intermediates: true, idempotent: true });
  await new File(Paths.document, CHEMIN_PHOTO).write(PHOTO, { encoding: 'base64' });
  const { contenu, nom } = await exporter();
  const avant = await comparables();
  for (const [table, lignes] of Object.entries(avant)) expect([table, lignes.length > 0]).toEqual([table, true]);

  // Rien du fichier ne vient d'Expo Go : ni dossier, ni adresse, ni version d'Expo Go.
  const lu = JSON.parse(contenu);
  expect(contenu).not.toMatch(/file:|exponent|\/data\//);
  expect(lu).toMatchObject({ versionAppli: app.version, manques: [], photos: { [hibou.id]: PHOTO } });
  await screen.unmount();

  // Expo Go est désinstallé : rien ne peut plus venir de ses dossiers.
  new Directory(EXPO_GO).delete();
  await installer(APPLI, false);
  await lancerAppli();
  await ouvrirSauvegarde();
  // Le sélecteur d'Android copie le fichier dans le cache de l'appli, au moment du choix.
  const copie = new File(Paths.cache, 'DocumentPicker', nom);
  jest.mocked(getDocumentAsync).mockImplementationOnce(async () => {
    copie.parentDirectory.create({ intermediates: true });
    await copie.write(contenu);
    return { canceled: false, assets: [{ uri: copie.uri, name: nom, lastModified: 0 }] };
  });
  await appuyer(sauvegarde.import.choisir);
  await titre(sauvegarde.import.titre);
  expect(screen.getByText(sauvegarde.perte.telephone_vide)).toBeTruthy();
  expect(screen.queryByText(sauvegarde.import.abime)).toBeNull();
  await appuyer(sauvegarde.import.bouton);
  await titre(sauvegarde.apres.titre);
  expect(screen.queryByText(sauvegarde.apres.manques)).toBeNull();
  await appuyer(sauvegarde.apres.termine);
  await bouton(sauvegarde.import.choisir);

  expect(await comparables()).toEqual(avant);
  expect(copie.exists).toBe(false);
  // La photo est dans le dossier de cette appli, sous un nouveau nom, et la fiche l'affiche.
  const adresse = adressePhoto((await donnees.depots.quads.lire(hibou.id))!.photo_chemin)!;
  expect(adresse.startsWith(`${APPLI}/files/photos/`)).toBe(true);
  expect(await new File(adresse).base64()).toBe(PHOTO);
  expect(photos().list()).toHaveLength(1);
  await fireEvent.press(await screen.findByRole('tab', { name: onglets.atelier }));
  await appuyer(/^Hibou/);
  await bouton(quad.photo.a11y.replace('{{nom}}', 'Hibou'));
  // Les rappels, propres à chaque appli, sont refaits ici.
  await waitFor(() => expect([...mockPrevues.keys()].some((cle) => cle.startsWith('rappel-sauvegarde:'))).toBe(true));
  expect((await donnees.depots.batteries.lire(b1.id))?.code).toBe('ABCDEFG2');
  await act(async () => {});
  await screen.unmount();

  const retour = JSON.parse((await exporter()).contenu);
  expect(retour.photos).toEqual(lu.photos);
  expect(retour.donnees.batteries).toEqual(lu.donnees.batteries);
  expect(retour).toMatchObject({ versionAppli: app.version, manques: [] });
}, 60_000);
