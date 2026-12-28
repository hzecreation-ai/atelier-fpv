/**
 * Revue du ticket 060 : version diffusée, vrais fichiers en mémoire. Fichier refusé ou import interrompu : rien n'est
 * perdu, photo et rappels compris, même après une relance. Notifications refusées : le rappel de sauvegarde se tait.
 */
import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions, Platform } from 'react-native';

import fr from '@/i18n/fr.json';
import { nettoyerPhotos } from '@/photos';

import { CHEMIN_PHOTO, PHOTO, remplirAtelier } from '../jeux/atelier';
import { vider } from '../jeux/sauvegardes';
import reference from '../sauvegarde/reference-v1.json';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
const mockTelephone = { prevues: new Map<string, unknown>(), autorise: true, demandes: 0 };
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
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `neuve-${++mockNumero}` }));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: mockTelephone.autorise, canAskAgain: mockTelephone.autorise }),
  requestPermissionsAsync: async () => {
    mockTelephone.demandes += 1;
    return { granted: false, canAskAgain: false };
  },
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockTelephone.prevues.keys()].map((identifier) => ({ identifier })),
  cancelScheduledNotificationAsync: async (id: string) => void mockTelephone.prevues.delete(id),
  scheduleNotificationAsync: async (prevue: { identifier: string }) => void mockTelephone.prevues.set(prevue.identifier, prevue),
  addNotificationResponseReceivedListener: () => ({ remove: () => {} }),
  getLastNotificationResponse: () => null,
  clearLastNotificationResponse: () => {},
}));

const { sauvegarde, onglets, bat } = fr;
const { import: imp, refus, rappel } = sauvegarde;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const titre = (name: string) => screen.findByRole('header', { name });
const photos = () => new Directory(Paths.document, 'photos');
const rappels = () => [...mockTelephone.prevues.keys()].sort();
const deSauvegarde = () => rappels().filter((cle) => cle.startsWith('rappel-sauvegarde:'));
const laisserFaire = async () => {
  for (let i = 0; i < 20; i++) await act(async () => {});
};

async function ouvrirSauvegarde() {
  await fireEvent.press(await screen.findByRole('tab', { name: onglets.plus }));
  await appuyer(new RegExp(`^${sauvegarde.titre}`));
  await bouton(imp.choisir);
}
async function choisir(contenu: string) {
  const copie = new File(Paths.cache, 'DocumentPicker', 'choisi.json');
  jest.mocked(getDocumentAsync).mockImplementationOnce(async () => {
    copie.parentDirectory.create({ intermediates: true, idempotent: true });
    await copie.write(contenu);
    return { canceled: false, assets: [{ uri: copie.uri, name: 'choisi.json', lastModified: 0 }] };
  });
  await appuyer(imp.choisir);
}
/** Tout ce que le pilote peut perdre : tables, fichiers des photos avec leur contenu, rappels. */
const toutLire = async () => ({
  tables: await vider(donnees.base),
  photos: await Promise.all(photos().list().map(async (f) => [f.name, await (f as File).base64()])),
  rappels: rappels(),
});

prechargerAppli('/plus/sauvegarde', '/sauvegarde/importer');
beforeEach(async () => {
  mockStockage.clear();
  Object.assign(mockTelephone, { prevues: new Map(), autorise: true, demandes: 0 });
  donnees = await nouvelleBase({ vraieHeure: true });
  if (photos().exists) photos().delete();
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

const FICHIER = JSON.stringify(reference);
it.each([
  ['fichier abîmé', FICHIER.slice(0, -20), refus.illisible],
  ['fichier trop récent', JSON.stringify({ ...reference, versionFormat: 99 }), refus.version_recente],
  ['import interrompu', FICHIER, null],
])('%s : tables, photo et rappels intacts, aussi après une relance', async (_, contenu, texte) => {
  await remplirAtelier(donnees.depots);
  photos().create({ intermediates: true, idempotent: true });
  await new File(Paths.document, CHEMIN_PHOTO).write(PHOTO, { encoding: 'base64' });
  await lancerAppli();
  await waitFor(() => expect(deSauvegarde()).not.toHaveLength(0));
  await laisserFaire();
  const avant = await toutLire();
  expect(avant.photos).toEqual([['hibou.jpg', PHOTO]]);

  await ouvrirSauvegarde();
  // La dernière table écrite : tout le reste, photo du fichier comprise, l'est déjà.
  if (texte === null) {
    await donnees.base.executerScript("CREATE TRIGGER panne BEFORE INSERT ON reglage BEGIN SELECT RAISE(ABORT, 'arrêt'); END");
  }
  await choisir(contenu);
  if (texte === null) {
    const ecrire = jest.spyOn(File.prototype, 'write');
    await titre(imp.titre);
    await appuyer(imp.bouton);
    await titre(imp.echec_titre);
    expect(ecrire).toHaveBeenCalled();
  } else {
    await titre(imp.refus_titre);
    expect(screen.getByText(texte)).toBeTruthy();
  }
  await nettoyerPhotos();
  await laisserFaire();
  expect(await toutLire()).toEqual(avant);

  await screen.unmount();
  await lancerAppli();
  await nettoyerPhotos();
  await laisserFaire();
  expect(await toutLire()).toEqual(avant);
}, 30_000);

it('notifications refusées : appli vide sans rappel ; puis un quad, aucune demande ni message, l’écran Sauvegarde le dit', async () => {
  mockTelephone.autorise = false;
  await lancerAppli();
  await screen.findByText(bat.liste.vide);
  await laisserFaire();
  expect(rappels()).toEqual([]);
  await screen.unmount();

  await donnees.depots.quads.creer({ nom: 'Hibou' });
  await lancerAppli();
  // Prêts si le pilote rend l'autorisation sans rouvrir l'appli.
  await waitFor(() => expect(deSauvegarde()).not.toHaveLength(0));
  expect(screen.queryByText(bat.rappel.erreur)).toBeNull();
  await ouvrirSauvegarde();
  expect(await screen.findByText(rappel.refuse)).toBeTruthy();
  expect(screen.queryByText(/^Prochain rappel/)).toBeNull();
  expect(mockTelephone.demandes).toBe(0);
});
