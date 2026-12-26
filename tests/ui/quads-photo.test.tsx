/** Photo d'un quad (ticket 021), dans la vraie appli : base sql.js, fichiers en mémoire, appareil et galerie simulés. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Directory, File, Paths } from 'expo-file-system';
import * as galerie from 'expo-image-picker';
import { router } from 'expo-router';
import { AppState, Dimensions, Linking } from 'react-native';

import fr from '@/i18n/fr.json';

import { lirePosition } from '../jeux/exif';
import { PHOTO_GEOLOCALISEE } from '../jeux/photo-geolocalisee';
import { piecesFreestyle } from '../jeux/quad-freestyle';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `photo-${++mockNumero}` }));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  getCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  getMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const { quad: textes, commun, bat } = fr;
const { photo } = textes;
const picker = jest.mocked(galerie);
const REGLAGES = bat.scan.ouvrir_reglages;
const LECTURE = photo.a11y.replace('{{nom}}', 'Hibou');

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;
const chemin = async () => (await donnees.depots.quads.lire(id))!.photo_chemin;
const dossier = () => new Directory(Paths.document, 'photos');
const fichiers = () => (dossier().exists ? dossier().list().map(({ name }) => name) : []);
const copies = () => {
  const cache = new Directory(Paths.cache, 'ImagePicker');
  return cache.exists ? cache.list() : [];
};
const autoriser = (granted: boolean) => ({ granted, canAskAgain: false, expires: 'never', status: granted ? 'granted' : 'denied' }) as never;
/** Ce que rendent l'appareil photo et la galerie : une copie dans le cache, position comprise. */
async function choisie(contenu: string | Uint8Array = Uint8Array.from(Buffer.from(PHOTO_GEOLOCALISEE, 'base64'))) {
  const cache = new Directory(Paths.cache, 'ImagePicker');
  cache.create({ intermediates: true, idempotent: true });
  const copie = new File(cache, `${++mockNumero}.jpeg`);
  await copie.write(contenu);
  return { canceled: false, assets: [{ uri: copie.uri, width: 64, height: 36 }] } as never;
}
async function ouvrirFiche() {
  await ouvrirEcran(`/quad/${id}`);
  await bouton(textes.menu.a11y);
}
async function ajouter() {
  await ouvrirFiche();
  await appuyer(photo.ajouter);
  await appuyer(photo.choisir);
  await bouton(LECTURE);
}

prechargerAppli('/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  if (dossier().exists) dossier().delete();
  ({ id } = await donnees.depots.quads.creer({ nom: 'Hibou' }, piecesFreestyle()));
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  picker.requestCameraPermissionsAsync.mockReset().mockResolvedValue(autoriser(true));
  picker.requestMediaLibraryPermissionsAsync.mockReset().mockResolvedValue(autoriser(true));
  picker.launchCameraAsync.mockReset().mockImplementation(() => choisie());
  picker.launchImageLibraryAsync.mockReset().mockImplementation(() => choisie());
});
afterEach(() => jest.restoreAllMocks());

it.each([
  ['prendre', 'requestCameraPermissionsAsync', 'launchCameraAsync', 'launchImageLibraryAsync'],
  ['choisir', 'requestMediaLibraryPermissionsAsync', 'launchImageLibraryAsync', 'launchCameraAsync'],
] as const)('%s : autorisation à l’appui seulement, puis la photo en tête de fiche et dans la liste', async (action, permission, lancer, autre) => {
  await ouvrirFiche();
  expect(screen.queryByRole('button', { name: LECTURE })).toBeNull();
  await appuyer(photo.ajouter);
  expect(await screen.findByText(photo.aide)).toBeTruthy();
  expect(screen.queryByRole('button', { name: photo.retirer })).toBeNull();
  expect(picker[permission]).not.toHaveBeenCalled();

  await appuyer(photo[action]);
  const image = await bouton(LECTURE);
  expect(visible(photo.titre)).toBe(false);
  expect(visible(photo.ajouter)).toBe(false);
  expect(picker[permission]).toHaveBeenCalledTimes(1);
  expect(picker[lancer]).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ['images'] }));
  expect(picker[autre]).not.toHaveBeenCalled();
  expect(styleDe(image).borderRadius).toBe(24);

  // Chemin relatif ; ni la copie gardée, ni une copie de travail ne porte la position.
  expect(await chemin()).toBe(`photos/${fichiers()[0]}`);
  expect(lirePosition(await new File(dossier(), fichiers()[0]).bytes())).toBeNull();
  expect(copies()).toEqual([]);

  await screen.unmount();
  await ouvrirEcran('/atelier');
  await bouton(/^Hibou/);
  expect(styleDe(screen.getByTestId('photo'))).toMatchObject({ width: 56, height: 56, borderRadius: 12 });
});

it('appareil refusé : le texte, « Choisir une photo » en principal, les réglages, et une sortie', async () => {
  picker.requestCameraPermissionsAsync.mockResolvedValue(autoriser(false));
  const reglages = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  await ouvrirFiche();
  await appuyer(photo.ajouter);
  await appuyer(photo.prendre);
  expect(await screen.findByText(photo.refusee)).toBeTruthy();
  expect(picker.launchCameraAsync).not.toHaveBeenCalled();
  const fond = (element: Awaited<ReturnType<typeof bouton>>) => styleDe(element).backgroundColor;
  expect(fond(await bouton(photo.choisir))).not.toBe(fond(await bouton(REGLAGES)));
  expect(fond(await bouton(commun.annuler))).toBe(fond(await bouton(REGLAGES)));
  await appuyer(REGLAGES);
  expect(reglages).toHaveBeenCalledTimes(1);
  // L'autre chemin marche.
  await appuyer(photo.choisir);
  expect(await bouton(LECTURE)).toBeTruthy();
});

it('galerie refusée : le texte, « Prendre une photo » et les réglages ; au retour des réglages, le choix revient', async () => {
  picker.requestMediaLibraryPermissionsAsync.mockResolvedValue(autoriser(false));
  const ecoutes: ((etat: 'active') => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_nom: string, ecoute: never) => {
    ecoutes.push(ecoute);
    return { remove: () => ecoutes.splice(ecoutes.indexOf(ecoute), 1) };
  }) as never);
  await ouvrirFiche();
  await appuyer(photo.ajouter);
  await appuyer(photo.choisir);
  expect(await screen.findByText(photo.galerie_refusee)).toBeTruthy();
  expect(await bouton(photo.prendre)).toBeTruthy();
  const revenir = (granted: boolean) => {
    picker.getMediaLibraryPermissionsAsync.mockResolvedValue(autoriser(granted));
    return act(async () => ecoutes.forEach((ecoute) => ecoute('active')));
  };
  await revenir(false);
  expect(visible(photo.galerie_refusee)).toBe(true);
  await revenir(true);
  expect(visible(photo.galerie_refusee)).toBe(false);
  expect(await bouton(photo.choisir)).toBeTruthy();
});

it('refusées toutes les deux : la fiche reste utilisable', async () => {
  picker.requestCameraPermissionsAsync.mockResolvedValue(autoriser(false));
  picker.requestMediaLibraryPermissionsAsync.mockResolvedValue(autoriser(false));
  await ouvrirFiche();
  await appuyer(photo.ajouter);
  await appuyer(photo.prendre);
  await appuyer(photo.choisir);
  expect(await screen.findByText(photo.galerie_refusee)).toBeTruthy();
  await appuyer(commun.annuler);
  expect(visible(photo.titre)).toBe(false);
  expect(await bouton(photo.ajouter)).toBeTruthy();
});

it('choix annulé : retour à la fiche sans message, l’ancienne photo reste', async () => {
  await ajouter();
  const avant = await chemin();
  picker.launchCameraAsync.mockResolvedValue({ canceled: true, assets: null });
  await appuyer(LECTURE);
  await appuyer(photo.prendre);
  await waitFor(() => expect(visible(photo.titre)).toBe(false));
  expect(visible(photo.echec)).toBe(false);
  expect(await chemin()).toBe(avant);
});

it.each([
  ['photo illisible', () => void picker.launchImageLibraryAsync.mockImplementation(() => choisie('pas une image'))],
  ['téléphone plein', () => {
    const reelle = File.prototype.write;
    jest.spyOn(File.prototype, 'write').mockImplementation(async function (this: File, ...args: Parameters<typeof reelle>) {
      if (this.uri.includes('/photos/')) throw new Error('ENOSPC');
      return reelle.apply(this, args);
    });
  }],
  ['appareil en panne', () => void picker.launchImageLibraryAsync.mockRejectedValue(new Error('panne'))],
])('%s : c’est dit dans le panneau, l’ancienne photo reste', async (_nom, provoquer) => {
  await ajouter();
  const avant = await chemin();
  provoquer();
  await appuyer(LECTURE);
  await appuyer(photo.choisir);
  expect(await screen.findByText(photo.echec)).toBeTruthy();
  expect(await bouton(photo.prendre)).toBeTruthy();
  expect(await chemin()).toBe(avant);
  expect(fichiers()).toHaveLength(1);
  expect(copies()).toEqual([]);
});

it('double appui : l’appareil photo ne s’ouvre qu’une fois', async () => {
  await ouvrirFiche();
  await appuyer(photo.ajouter);
  const prendre = await bouton(photo.prendre);
  await act(async () => {
    prendre.props.onClick();
    prendre.props.onClick();
  });
  await bouton(LECTURE);
  expect(picker.launchCameraAsync).toHaveBeenCalledTimes(1);
});

describe('retirer', () => {
  beforeEach(async () => {
    await ajouter();
    await appuyer(LECTURE);
    await appuyer(photo.retirer);
    await screen.findByText(photo.retiree);
  });

  it('« Annuler » : la photo revient, son fichier aussi après le délai', async () => {
    expect(await bouton(photo.ajouter)).toBeTruthy();
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await bouton(LECTURE);
    expect(visible(photo.retiree)).toBe(false);
    await act(async () => {});
    expect(await chemin()).toBe(`photos/${fichiers()[0]}`);
  });

  describe('« Annuler » en panne', () => {
    beforeEach(async () => {
      passerDelaiAnnuler();
      jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));
      await appuyer(commun.annuler);
      expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
      await act(async () => {});
      expect(fichiers()).toHaveLength(1);
      expect(await chemin()).toBeNull();
    });

    it('c’est dit, « Annuler » est de nouveau proposé et remet la photo', async () => {
      passerDelaiAnnuler();
      await appuyer(commun.annuler);
      await bouton(LECTURE);
      await act(async () => {});
      expect(visible(commun.erreur_enregistrement)).toBe(false);
      expect(await chemin()).toBe(`photos/${fichiers()[0]}`);
    });

    it('en panne une seconde fois : toujours proposé', async () => {
      passerDelaiAnnuler();
      const ecriture = jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));
      await appuyer(commun.annuler);
      await act(async () => {});
      expect(ecriture).toHaveBeenCalledTimes(2);
      expect(await bouton(commun.annuler)).toBeTruthy();
      expect(fichiers()).toHaveLength(1);
    });

    it('délai passé sans nouvel appui : plus de fichier', async () => {
      await act(async () => void jest.advanceTimersByTime(6100));
      await waitFor(() => expect(fichiers()).toEqual([]));
      expect(visible(commun.erreur_enregistrement)).toBe(false);
    });
  });

  it('délai passé : plus de fichier', async () => {
    expect(fichiers()).toHaveLength(1);
    await act(async () => void jest.advanceTimersByTime(5900));
    expect(fichiers()).toHaveLength(1);
    await act(async () => void jest.advanceTimersByTime(200));
    await waitFor(() => expect(fichiers()).toEqual([]));
    expect(await chemin()).toBeNull();
  });

  it('fiche quittée : « Annuler » reste proposé, et marche', async () => {
    jest.setSystemTime(Date.now() + 2000);
    await act(async () => router.replace('/atelier'));
    await bouton(/^Hibou/);
    expect(visible(photo.retiree)).toBe(true);
    await appuyer(commun.annuler);
    await waitFor(async () => expect(await chemin()).toBe(`photos/${fichiers()[0]}`));
  });
});

it('retrait impossible : c’est dit, la photo reste', async () => {
  await ajouter();
  await appuyer(LECTURE);
  mettreEnPanne();
  await appuyer(photo.retirer);
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  mettreEnPanne(false);
  expect(await chemin()).toBe(`photos/${fichiers()[0]}`);
});

it('quad supprimé : plus de fichier', async () => {
  await ajouter();
  await appuyer(textes.menu.a11y);
  await appuyer(textes.menu.supprimer);
  await appuyer(textes.menu.supprimer);
  await waitFor(() => expect(fichiers()).toEqual([]));
  expect(await donnees.depots.quads.lister()).toEqual([]);
});

it('fichier absent : fiche et liste s’ouvrent, « Photo introuvable », et une autre se choisit', async () => {
  await donnees.depots.quads.modifier(id, { photo_chemin: 'photos/perdue.jpg' });
  await ouvrirEcran('/atelier');
  expect(await bouton(/^Hibou/)).toBeTruthy();
  expect(screen.queryByTestId('photo')).toBeNull();
  await screen.unmount();
  await ouvrirFiche();
  expect(visible(photo.introuvable)).toBe(true);
  await appuyer(photo.ajouter);
  await appuyer(photo.choisir);
  await bouton(LECTURE);
  expect(visible(photo.introuvable)).toBe(false);
});

it('fichier abîmé, que le téléphone n’affiche pas : « Photo introuvable »', async () => {
  await ajouter();
  await fireEvent(screen.getByTestId('photo'), 'error');
  expect(visible(photo.introuvable)).toBe(true);
  expect(await bouton(photo.ajouter)).toBeTruthy();
});

it('à l’ouverture de l’appli, efface une photo restée d’un délai interrompu', async () => {
  dossier().create({ intermediates: true, idempotent: true });
  await new File(dossier(), 'restee.jpg').write('x');
  await ouvrirEcran('/atelier');
  await waitFor(() => expect(fichiers()).toEqual([]));
});
