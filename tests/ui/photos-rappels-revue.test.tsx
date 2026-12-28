/** Revue du 021 avec le 027b, dans la vraie appli : « Annuler » en échec, import pendant ce temps, photos et rappels ensemble. */
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import { adressePhoto, lirePhotos } from '@/photos';
import { exporterSauvegarde } from '@/sauvegarde/export';
import type { FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';

import { PHOTO } from '../jeux/atelier';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

const mockPrevues = new Map<string, unknown>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `photo-${++mockNumero}` }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: true, canAskAgain: true }),
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockPrevues.keys()].map((identifier) => ({ identifier })),
  cancelScheduledNotificationAsync: async (id: string) => void mockPrevues.delete(id),
  scheduleNotificationAsync: async (prevue: { identifier: string }) => void mockPrevues.set(prevue.identifier, prevue),
}));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const mockTelephone = {
    partageDisponible: async () => true,
    listerExports: () => [],
    choisir: jest.fn(),
    taille: () => 1000,
    lire: jest.fn(),
    effacerCopie: () => {},
    effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: mockTelephone, fichiersSauvegarde: creerFichiersSauvegarde(mockTelephone, { planifier: () => {} }) };
});
const telephone = fichiersExpo as jest.Mocked<FichiersTelephone>;

const { quad: textes, commun, sauvegarde } = fr;
const { photo } = textes;
const LECTURE = photo.a11y.replace('{{nom}}', 'Hibou');
const AUTRE = '/9j/AAAA';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
let batterieId: string;

const dossier = () => new Directory(Paths.document, 'photos');
const fichiers = () => (dossier().exists ? dossier().list().map(({ name }) => name) : []);
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
/** Contenu de la photo affichée pour le quad, ou `null`. */
const photoDuQuad = async () => {
  const adresse = adressePhoto((await donnees.depots.quads.lire(id))?.photo_chemin ?? null);
  return adresse && new File(adresse).base64();
};
const ecrire = async (nom: string, contenu: string) => {
  dossier().create({ intermediates: true, idempotent: true });
  await new File(dossier(), nom).write(contenu, { encoding: 'base64' });
};
const echouer = () => jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));

prechargerAppli('/atelier', '/plus/sauvegarde');
beforeEach(async () => {
  if (dossier().exists) dossier().delete();
  mockPrevues.clear();
  donnees = await nouvelleBase({ vraieHeure: true });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  await ecrire('hibou.jpg', PHOTO);
  ({ id } = await donnees.depots.quads.creer({ nom: 'Hibou', photo_chemin: 'photos/hibou.jpg' }));
  ({ id: batterieId } = await donnees.depots.batteries.creer({ numero: 'B-07', code: 'ABCDEFG2', s: 6, capacite_mah: 1300 }));
  await donnees.depots.batteries.marquerChargee(batterieId);
});
afterEach(() => jest.restoreAllMocks());

const retirer = async () => {
  await ouvrirEcran(`/quad/${id}`);
  await appuyer(LECTURE);
  await appuyer(photo.retirer);
  await screen.findByText(photo.retiree);
};
const annuler = async () => {
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  await laisserFaire();
};

it('quatre échecs de suite, puis réussi : « Annuler » et le fichier restent à chaque fois', async () => {
  await retirer();
  for (let n = 0; n < 4; n++) {
    echouer();
    await annuler();
    expect(visible(photo.annuler_echec)).toBe(true);
    expect(await bouton(commun.annuler)).toBeTruthy();
    expect(fichiers()).toEqual(['hibou.jpg']);
    // Presque tout le délai passe : il repart à chaque échec.
    await act(async () => void jest.advanceTimersByTime(5000));
    expect(visible(photo.annuler_echec)).toBe(true);
  }
  await annuler();
  expect(await photoDuQuad()).toBe(PHOTO);
  await act(async () => void jest.advanceTimersByTime(10_000));
  await laisserFaire();
  expect(await photoDuQuad()).toBe(PHOTO);
});

it.each([
  ['autre photo choisie', async () => {
    await ecrire('autre.jpg', AUTRE);
    await donnees.depots.quads.modifier(id, { photo_chemin: 'photos/autre.jpg' });
  }, ['autre.jpg']],
  ['quad supprimé', () => donnees.depots.quads.supprimer(id), []],
] as const)('échec, puis %s : « Annuler » refusé et plus proposé, seul le bon fichier reste', async (_, changer, restants) => {
  await retirer();
  echouer();
  await annuler();
  await changer();
  await annuler();
  expect(screen.queryByRole('button', { name: commun.annuler })).toBeNull();
  expect(visible(commun.erreur_enregistrement)).toBe(true);
  expect(fichiers()).toEqual(restants);
});

describe('import', () => {
  /** Le fichier : le même quad, avec une autre photo ou sans photo, et la batterie chargée. */
  const preparer = async (contenu: string | null) => {
    const { quads } = donnees.depots;
    const { photo_chemin } = (await quads.lire(id))!;
    if (contenu === null) await quads.modifier(id, { photo_chemin: null });
    const photos = new Map(contenu === null ? [] : [[id, contenu] as const]);
    const { contenu: fichier } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: new Date().toISOString(), momentLocal: { jour: 20_813, heure_ms: 0 }, photos,
    });
    await quads.modifier(id, { photo_chemin });
    telephone.choisir.mockResolvedValue('copie');
    telephone.lire.mockResolvedValue(fichier);
  };
  const importer = async () => {
    await appuyer(sauvegarde.import.choisir);
    await screen.findByRole('header', { name: sauvegarde.import.titre });
    await appuyer(sauvegarde.import.bouton);
  };

  it('photos et rappels ensemble : la photo du fichier, un rappel pour la batterie chargée, rien d’ancien', async () => {
    await preparer(AUTRE);
    await donnees.depots.batteries.marquerEnStockage(batterieId);
    mockPrevues.set('stockage:ancien', {});
    await ouvrirEcran('/plus/sauvegarde');
    await importer();
    await screen.findByRole('header', { name: sauvegarde.apres.titre });
    await waitFor(() => expect([...mockPrevues.keys()].some((cle) => cle.includes(':stockage:'))).toBe(true));
    await laisserFaire();
    expect(await photoDuQuad()).toBe(AUTRE);
    expect(fichiers()).toHaveLength(1);
    expect((await donnees.depots.batteries.lire(batterieId))!.chargee_depuis).not.toBeNull();
  });

  it('import raté : photo d’avant, et rappels d’avant', async () => {
    await preparer(AUTRE);
    await ouvrirEcran('/plus/sauvegarde');
    await laisserFaire();
    const rappels = [...mockPrevues.keys()];
    expect(rappels.length).toBeGreaterThan(0);
    jest.spyOn(donnees.depots.sauvegarde, 'remplacerTout').mockRejectedValue(new Error('disque plein'));
    await importer();
    expect(await screen.findByText(sauvegarde.import.echec)).toBeTruthy();
    await laisserFaire();
    expect(await photoDuQuad()).toBe(PHOTO);
    expect(fichiers()).toEqual(['hibou.jpg']);
    expect([...mockPrevues.keys()]).toEqual(rappels);
  });

  it.each([
    ['avec une photo dans le fichier : « Annuler » refusé, celle du fichier reste', AUTRE, AUTRE],
    ['sans photo dans le fichier : « Annuler » remet l’ancienne', null, PHOTO],
  ])('pendant le bandeau, après un échec, %s', async (_, contenu, attendue) => {
    await preparer(contenu);
    await retirer();
    echouer();
    await annuler();
    await act(async () => router.push('/plus/sauvegarde'));
    await importer();
    await screen.findByRole('header', { name: sauvegarde.apres.titre });
    await laisserFaire();
    expect(visible(photo.annuler_echec)).toBe(true);
    expect(fichiers()).toContain('hibou.jpg');
    await annuler();
    expect(await photoDuQuad()).toBe(attendue);
    expect(fichiers()).toHaveLength(1);
    expect((await lirePhotos()).size).toBe(1);
  });

  it('pendant le bandeau, laissé sans réponse : plus d’orphelin une fois le délai passé', async () => {
    await preparer(null);
    await retirer();
    echouer();
    await annuler();
    await act(async () => router.push('/plus/sauvegarde'));
    await importer();
    await laisserFaire();
    await act(async () => void jest.advanceTimersByTime(6100));
    await waitFor(() => expect(fichiers()).toEqual([]));
    expect(await photoDuQuad()).toBeNull();
  });
});
