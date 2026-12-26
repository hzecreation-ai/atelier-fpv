/** Revue du 051 et de BUG-025 : place de la confirmation sur chaque écran à bouton fixe, et « Annuler » quand l'heure ou le message change. */
import { router, type Href } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions } from 'react-native';

import type { useConfirmation } from '@/ui/Confirmation';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

let mockConfirmer: ReturnType<typeof useConfirmation>;
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ status: 'granted', granted: true }, async () => {}, async () => {}],
}));
// Chaque écran lit la vraie confirmation : le test peut ainsi l'ouvrir sur n'importe lequel.
jest.mock('@/ui/Confirmation', () => {
  const vrai = jest.requireActual('@/ui/Confirmation');
  return {
    ...vrai,
    useDeclarerPied: () => {
      mockConfirmer = vrai.useConfirmation();
      return vrai.useDeclarerPied();
    },
  };
});

/** Place d'un bouton d'une ligne et de ses marges. */
const PAR_DEFAUT = 84;
const ids = { build: '', batterie: '', quad: '' };
const avancer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const dire = (texte: string, annuler?: () => Promise<void>) => act(async () => mockConfirmer(texte, annuler));
const bas = () => Number(styleDe(screen.getByText('Fait').parent!).bottom);
const annuler = () => fireEvent.press(screen.getAllByRole('button', { name: 'Annuler' }).at(-1)!);
const aller = (lien: Href) => act(async () => router.push(lien));
const retour = () => act(async () => router.back());

/** Pied de l'écran : l'ancêtre de ce texte que le téléphone mesure. */
async function mesurerPied(repere: string | RegExp, height: number) {
  let vue: ReturnType<typeof screen.getByText> | null = (await screen.findAllByText(repere)).at(-1)!;
  while (vue && !vue.props.onLayout) vue = vue.parent;
  if (!vue) throw new Error('pied introuvable');
  await fireEvent(vue, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 320, height } } });
}

prechargerAppli('/batteries', '/builds', '/atelier');
beforeEach(async () => {
  const { depots } = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  ids.build = (await depots.builds.creer({ nom: 'A' })).id;
  await depots.builds.poserPiece(ids.build, { role: 'esc', ref_type: 'catalogue', ref_id: 'esc-speedybee-bls-55a-30x30', quantite: 1 });
  ids.quad = (await depots.quads.creer({ nom: 'Q' } as never, [])).id;
  ids.batterie = (await depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 })).id;
});
afterEach(() => jest.restoreAllMocks());

describe('hauteur du bouton fixe', () => {
  it.each<[string, () => string, string | RegExp]>([
    ['build', () => `/build/${ids.build}`, 'Voir les résultats'],
    ['fiche d’une pièce à choisir', () => `/build/${ids.build}/piece/esc-speedybee-bls-35a-mini-v2-4-en-1`, 'Choisir pour ce build'],
    ['ajout d’une batterie', () => '/batteries/ajouter', /^Enregistrer/],
    ['planche QR', () => '/batteries/planche', 'Voir la planche'],
    ['scanner', () => '/batteries/scanner', 'Lampe'],
  ])('%s : donnée, retirée sous un autre écran, rendue au retour', async (_nom, adresse, repere) => {
    await ouvrirEcran(adresse());
    await mesurerPied(repere, 150);
    await dire('Fait');
    expect(bas()).toBe(150);
    await aller({ pathname: '/build/[id]/poussee', params: { id: ids.build } });
    await dire('Fait');
    expect(bas()).toBe(PAR_DEFAUT);
    await retour();
    await dire('Fait');
    expect(bas()).toBe(150);
  });

  it('batterie, après un cycle : au-dessus de « Scanner la suivante », encore au retour de « État »', async () => {
    await ouvrirEcran(`/batteries/${ids.batterie}`);
    await fireEvent.press(await screen.findByRole('button', { name: /^\+1 cycle/ }));
    await mesurerPied('Scanner la suivante', 150);
    await fireEvent.press(await screen.findByRole('button', { name: /^État/ }));
    await screen.findByText('Gonflée');
    await dire('Fait');
    const dessus = bas();
    await retour();
    await dire('Fait');
    expect([dessus, bas()]).toEqual([PAR_DEFAUT, 150]);
  });

  it('notes du quad et choix de comparaison : au-dessus de leur message d’échec', async () => {
    await ouvrirEcran(`/quad/${ids.quad}/notes`);
    mettreEnPanne();
    await fireEvent.changeText(screen.getByLabelText('Notes'), 'Fils refaits');
    await act(async () => jest.advanceTimersByTime(3000));
    await mesurerPied(/^Enregistrement impossible/, 120);
    await dire('Fait');
    expect(bas()).toBe(120);
    mettreEnPanne(false);
    await screen.unmount();

    await ouvrirEcran(`/build/${ids.build}/comparer`);
    mettreEnPanne();
    await fireEvent.press(await screen.findByRole('button', { name: /^Dupliquer/ }));
    await mesurerPied(/^Enregistrement impossible/, 120);
    await dire('Fait');
    expect(bas()).toBe(120);
  });

  it('onglets : toujours juste au-dessus d’eux, quel que soit le bouton de la liste', async () => {
    await ouvrirEcran('/builds');
    await mesurerPied('Nouveau build', 150);
    await dire('Fait');
    expect(bas()).toBe(80);
    await fireEvent.press(screen.getByRole('tab', { name: 'Batteries' }));
    await mesurerPied('Scanner un QR code', 200);
    await dire('Fait');
    expect(bas()).toBe(80);
    // Un écran plein ouvert depuis l'onglet ne garde rien de la liste.
    await aller({ pathname: '/build/[id]/poussee', params: { id: ids.build } });
    await dire('Fait');
    expect(bas()).toBe(PAR_DEFAUT);
  });
});

describe('« Annuler » pendant la première seconde', () => {
  const premier = jest.fn(async () => {});
  const second = jest.fn(async () => {});
  beforeEach(async () => {
    premier.mockClear();
    second.mockClear();
    await ouvrirEcran(`/build/${ids.build}`);
  });

  it('trop tôt à 999 ms, puis juste après : une seule annulation', async () => {
    await dire('Fait', premier);
    avancer(999);
    await annuler();
    await annuler();
    expect(premier).not.toHaveBeenCalled();
    avancer(1);
    await annuler();
    expect(premier).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Fait')).toBeNull();
  });

  it('deux messages qui se suivent : le second repart pour une seconde, et n’annule que le sien', async () => {
    await dire('Avant', premier);
    avancer(1500);
    await dire('Fait', second);
    await annuler();
    expect(screen.queryByText('Avant')).toBeNull();
    expect(second).not.toHaveBeenCalled();
    avancer(1000);
    await annuler();
    expect(second).toHaveBeenCalledTimes(1);
    expect(premier).not.toHaveBeenCalled();
  });

  it('deux messages dans la même milliseconde : le second garde ses 6 s et son « Annuler »', async () => {
    await dire('Avant', premier);
    await dire('Fait', second);
    await act(async () => jest.advanceTimersByTime(5900));
    await annuler();
    expect(second).toHaveBeenCalledTimes(1);
    expect(premier).not.toHaveBeenCalled();
  });

  it.each([
    ['avance d’une heure', 3_600_000, 0],
    ['recule d’une heure', -3_600_000, 0],
    // Le pire cas : l'heure recule d'un rien, l'attente dure au plus le double.
    ['recule de 999 ms', -999, 1999],
  ])('l’heure du téléphone %s : « Annuler » répond en moins de 2 s, et le message part bien', async (_nom, ecart, attente) => {
    await dire('Fait', premier);
    avancer(ecart);
    await act(async () => jest.advanceTimersByTime(attente));
    await annuler();
    expect(premier).toHaveBeenCalledTimes(1);
    await dire('Fait', second);
    avancer(ecart);
    await act(async () => jest.advanceTimersByTime(6100));
    expect(screen.queryByText('Fait')).toBeNull();
  });

  it('lecteur d’écran : appui trop tôt ignoré, le message reste au-delà de 6 s et « Annuler » répond', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    await dire('Fait', premier);
    await annuler();
    expect(premier).not.toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(20_000));
    await annuler();
    expect(premier).toHaveBeenCalledTimes(1);
    expect(annonce).toHaveBeenCalledTimes(1);
  });
});
