/** La confirmation se pose au-dessus du bouton fixe de l'écran visible, même au retour d'un autre (BUG-025, BUG-026). */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build, cal, cat } = fr;
/** Place d'un bouton d'une ligne et de ses marges. */
const PAR_DEFAUT = 84;
let id: string;

const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
/** Mesure du pied du build (résumé et bouton) par le téléphone. */
const mesurer = async (height: number) =>
  fireEvent(screen.getByRole('button', { name: build.resultats, includeHiddenElements: true }).parent!, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 320, height } } });
const bas = async (message: string) => Number(styleDe((await screen.findByText(message)).parent!).bottom);
const retour = () => act(async () => router.back());

prechargerAppli('/builds');
beforeEach(async () => {
  // Police agrandie : le build n'a plus de pied fixe.
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  const { depots } = await nouvelleBase();
  ({ id } = await depots.builds.creer({ nom: 'A' }));
  for (const [role, ref_id] of [['esc', 'esc-speedybee-bls-55a-30x30'], ['vtx', 'vtx-speedybee-tx-ultra']] as const) {
    await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  await ouvrirEcran(`/build/${id}`);
  await mesurer(140);
});

/** Le choix se ferme et ramène au build, où la confirmation s'affiche. */
async function retirerEsc() {
  await appuyer(/^ESC, BLS 55A/);
  await screen.findByRole('header', { name: build.choix.titre.esc });
  await appuyer(build.choix.retirer.esc);
  await bouton(build.resultats);
}

it('build : au retour d’un choix, au-dessus de « Voir les résultats » sur deux lignes', async () => {
  await retirerEsc();
  expect(await bas(build.retire.esc)).toBe(140);
});

it('build : encore juste après plusieurs allers-retours', async () => {
  for (const role of [/^ESC, BLS 55A/, /^VTX, TX Ultra/]) {
    await appuyer(role);
    await screen.findByLabelText(cat.recherche);
    await retour();
  }
  await appuyer(build.resultats);
  await screen.findByText(cal.alertes.titre);
  await retour();
  await retirerEsc();
  expect(await bas(build.retire.esc)).toBe(140);
});

describe('police agrandie : le bouton suit la liste (BUG-026)', () => {
  beforeEach(async () => {
    await screen.unmount();
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await ouvrirEcran(`/build/${id}`);
    // Le bouton seul, sur deux lignes ; 28 de marge en dessous.
    await mesurer(112);
  });

  it('au retour d’un choix : au-dessus de « Voir les résultats »', async () => {
    await retirerEsc();
    expect(await bas(build.retire.esc)).toBe(140);
  });

  it('autre écran ouvert : la place par défaut, puis de nouveau au-dessus au retour', async () => {
    await retirerEsc();
    await appuyer(build.resultats);
    await screen.findByText(cal.alertes.titre);
    expect(await bas(build.retire.esc)).toBe(PAR_DEFAUT);
    await retour();
    expect(await bas(build.retire.esc)).toBe(140);
  });
});

it('écran sans bouton fixe : la place par défaut, même si celui du dessous est mesuré à nouveau', async () => {
  await retirerEsc();
  await appuyer(build.resultats);
  await screen.findByText(cal.alertes.titre);
  expect(await bas(build.retire.esc)).toBe(PAR_DEFAUT);
  await mesurer(200);
  expect(await bas(build.retire.esc)).toBe(PAR_DEFAUT);
  await retour();
  expect(await bas(build.retire.esc)).toBe(200);
});
