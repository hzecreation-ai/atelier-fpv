/** Parcours complet de l'atelier dans une version diffusée (ticket 023) : vrai interrupteur, vraie appli, vraie base, photos simulées. */
import { Directory, File, Paths } from 'expo-file-system';
import { fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import { VISIBLE_EN_VERSION_DIFFUSEE, type Fonction } from '@/fonctions';
import fr from '@/i18n/fr.json';

import { PHOTO_GEOLOCALISEE } from '../jeux/photo-geolocalisee';
import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ ...jest.requireActual('expo-crypto'), randomUUID: () => `photo-${++mockNumero}` }));
jest.mock('expo-image-picker', () => {
  const autorisation = async () => ({ granted: true, canAskAgain: true, expires: 'never', status: 'granted' });
  return { requestMediaLibraryPermissionsAsync: autorisation, getMediaLibraryPermissionsAsync: autorisation, launchImageLibraryAsync: () => mockChoisir() };
});
/** La galerie rend une copie dans le cache. */
const mockChoisir = async () => {
  const cache = new Directory(Paths.cache, 'ImagePicker');
  cache.create({ intermediates: true, idempotent: true });
  const copie = new File(cache, `${++mockNumero}.jpeg`);
  await copie.write(Uint8Array.from(Buffer.from(PHOTO_GEOLOCALISEE, 'base64')));
  return { canceled: false, assets: [{ uri: copie.uri, width: 64, height: 36 }] };
};

const { atelier, build, cal, cat, commun, quad } = fr;
const NOM = 'Freestyle 5 pouces 6S';
/** Le récepteur manque : il est ajouté à la fiche. Avec lui et 165 g de divers, 494,2 g sans batterie. */
const PIECES: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra',
};

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const lit = (texte: string) => waitFor(() => expect(lectures()).toContain(texte));
const ecrire = async (libelle: string, valeur: string) => fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${libelle}(, .)?$`)), valeur);
const ouvrirOnglet = async (name: string) => fireEvent.press(await screen.findByRole('tab', { name }));
const relancer = async () => {
  await screen.unmount();
  await lancerAppli();
  await ouvrirOnglet(fr.onglets.atelier);
};
const poser = async (role: string, action: string | undefined, recherche: string, piece = new RegExp(`^${recherche}`)) => {
  await appuyer(new RegExp(`^${role}, `));
  if (action) await appuyer(action);
  await ecrire(cat.recherche, recherche);
  await appuyer(piece);
  await bouton(quad.menu.a11y);
};

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
});
afterEach(() => jest.restoreAllMocks());

it.each([['cachées', false], ['visibles', true]])('batteries %s : build validé, complété, remplacé, « Annuler », pesé, photo, notes, relance, suppression', async (_, batteries) => {
  // Seul interrupteur imposé : la question de suppression en dépend. Celui de l'atelier est le vrai.
  jest.replaceProperty(VISIBLE_EN_VERSION_DIFFUSEE as Record<Fonction, boolean>, 'batteries', batteries);
  const { builds, quads } = donnees.depots;
  const { id: idBuild } = await builds.creer({ nom: NOM, style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(PIECES)) await builds.poserPiece(idBuild, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await builds.poserPiece(idBuild, { role: 'divers', libelle_divers: 'GoPro et sangle', poids_divers_g: 165, quantite: 1 });
  const piecesDuBuild = await builds.listerPieces(idBuild);

  // Atelier vide, puis le build validé tel quel.
  await lancerAppli();
  expect(onglets()).toEqual([...(batteries ? ['Batteries'] : []), 'Builds', 'Atelier', 'Plus']);
  await ouvrirOnglet(fr.onglets.atelier);
  expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
  await appuyer(quad.liste.voir_builds);
  await appuyer(new RegExp(`^${NOM}, `));
  await appuyer(build.menu.a11y);
  await appuyer(cal.bouton.valider_quad);
  expect(await screen.findByText(quad.valider.incomplet)).toBeTruthy();
  await appuyer(quad.valider.creer);
  await bouton(quad.menu.a11y);
  expect(screen.getByText(quad.cree)).toBeTruthy();
  const { id } = (await quads.lister())[0];

  // Pièce manquante ajoutée ; moteurs remplacés, « Annuler », puis remplacés pour de bon.
  await poser('Récepteur', undefined, 'ELRS Nano', /^ELRS Nano, GEPRC/);
  await lit('Calculé, 494,2 g, estimation');
  await poser('Moteurs', quad.remplacer.moteur, 'XING2 2306 1755KV');
  await lit('Calculé, 497,8 g, estimation');
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  await lit('Calculé, 494,2 g, estimation');
  await poser('Moteurs', quad.remplacer.moteur, 'XING2 2306 1755KV');
  await lit('Calculé, 497,8 g, estimation');

  // Poids pesé, photo, notes.
  await appuyer(quad.poids.entrer);
  await ecrire(quad.pesee.champ, '512');
  await appuyer(quad.pesee.enregistrer);
  expect(await screen.findByText(/^14,2\sg de plus que le calcul$/)).toBeTruthy();
  await appuyer(quad.photo.ajouter);
  expect(await screen.findByText(quad.photo.aide_sans_sauvegarde)).toBeTruthy();
  await appuyer(quad.photo.choisir);
  await bouton(quad.photo.a11y.replace('{{nom}}', NOM));
  await appuyer(quad.notes.ajouter);
  await ecrire(quad.notes.titre, 'Vis M3 à refaire');
  await appuyer(cal.nav.retour);
  expect(await screen.findByText('Vis M3 à refaire')).toBeTruthy();

  // Appli relancée : la fiche est la même. Le build, lui, n'a jamais changé.
  await relancer();
  await appuyer(new RegExp(`^${NOM}, `));
  await bouton(quad.photo.a11y.replace('{{nom}}', NOM));
  await lit('Calculé, 497,8 g, estimation');
  expect(lectures().filter((l) => /remplacés, Avant : XING2 2207 1855KV, Après : XING2 2306 1755KV$/.test(l))).toHaveLength(1);
  expect(screen.getByText(/^14,2\sg de plus que le calcul$/)).toBeTruthy();
  expect(screen.getByText('Vis M3 à refaire')).toBeTruthy();
  expect(await builds.listerPieces(idBuild)).toEqual(piecesDuBuild);

  // Suppression, définitive même après une relance.
  await appuyer(quad.menu.a11y);
  await appuyer(quad.menu.supprimer);
  await waitFor(() => expect(screen.queryAllByText(/Tes builds/)).not.toHaveLength(0));
  expect(screen.queryAllByText(/tes batteries restent/).length > 0).toBe(batteries);
  await appuyer(quad.menu.supprimer);
  expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
  expect(await quads.lire(id)).toBeNull();
  await relancer();
  expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
  await ouvrirOnglet(fr.onglets.builds);
  expect(await bouton(new RegExp(`^${NOM}, `))).toBeTruthy();
}, 30_000);
