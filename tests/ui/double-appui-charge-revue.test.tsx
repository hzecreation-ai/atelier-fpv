/** Revue de BUG-037 : la seconde sans effet ne fait perdre aucun vol voulu et ne bloque jamais un bouton. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';

import fr from '@/i18n/fr.json';
import { construireContenuQr } from '@/qr/contenu';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockCamera: { lire?: (lu: { data: string }) => void } = {};
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-camera', () => ({
  CameraView: ({ onBarcodeScanned }: { onBarcodeScanned?: (lu: { data: string }) => void }) => {
    mockCamera.lire = onBarcodeScanned;
    return null;
  },
  useCameraPermissions: () => [{ status: 'granted', granted: true, canAskAgain: true }, async () => {}, async () => {}],
}));

const { fiche, stockage } = fr.bat;
const PLUS = /^\+1 cycle/;
const MOINS = fiche['moins_un.a11y'];
const CODES = ['K7M2Q9XR', 'K7M2Q9XS'];
let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];
let a: string;
let b: string;
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const calmer = () =>
  act(async () => {
    for (let n = 0; n < 60; n += 1) await Promise.resolve();
  });
const appuyer = async (name: string | RegExp) => {
  await fireEvent.press((await screen.findAllByRole('button', { name })).at(-1)!);
  await calmer();
};
const cycles = async (id: string) => (await depots.batteries.lister()).lignes.find((l) => l.id === id)!.nombre_cycles;
const scanner = async (code: string) => {
  await act(async () => mockCamera.lire!({ data: construireContenuQr(code) }));
  await calmer();
};

prechargerAppli('/batteries', '/batteries/x', '/batteries/scanner', '/batteries/x/etat');
beforeEach(async () => {
  ({ depots } = await nouvelleBase());
  [a, b] = await Promise.all(CODES.map(async (code, n) => (await depots.batteries.creer({ numero: `B-0${n + 1}`, code, s: 6, capacite_mah: 1300 })).id));
  await depots.batteries.marquerChargee(a);
  await depots.batteries.marquerChargee(b);
});
afterEach(() => jest.restoreAllMocks());

describe('deux batteries chargées à la suite, sans attendre', () => {
  it('« Scanner la suivante » : chaque vol compte', async () => {
    const rendu = await ouvrirEcran(`/batteries/${a}`);
    await appuyer(PLUS);
    await appuyer(/^Scanner la suivante/);
    await scanner(CODES[1]);
    expect(rendu.getPathname()).toBe(`/batteries/${b}`);
    await appuyer(PLUS);
    expect([await cycles(a), await cycles(b)]).toEqual([1, 1]);
  });

  it('directement d’une fiche à l’autre', async () => {
    const rendu = await ouvrirEcran(`/batteries/${a}`);
    await appuyer(PLUS);
    await act(async () => router.navigate({ pathname: '/batteries/[id]', params: { id: b } }));
    await calmer();
    expect(rendu.getPathname()).toBe(`/batteries/${b}`);
    await appuyer(PLUS);
    expect([await cycles(a), await cycles(b)]).toEqual([1, 1]);
  });

  it('par la liste, puis retour sur la première', async () => {
    await ouvrirEcran('/batteries');
    for (const id of [a, b]) {
      await act(async () => router.navigate({ pathname: '/batteries/[id]', params: { id } }));
      await calmer();
      await appuyer(PLUS);
      await act(async () => router.back());
      await calmer();
    }
    await act(async () => router.navigate({ pathname: '/batteries/[id]', params: { id: a } }));
    await calmer();
    await appuyer(PLUS);
    expect([await cycles(a), await cycles(b)]).toEqual([2, 1]);
  });
});

it('charge changée ailleurs, fiche restée ouverte dessous : bloquée une seconde au plus, puis chaque vol compte', async () => {
  await ouvrirEcran(`/batteries/${a}`);
  await act(async () => router.push({ pathname: '/batteries/[id]/etat', params: { id: a } }));
  await calmer();
  await depots.batteries.marquerEnStockage(a);
  passer(5000);
  await act(async () => router.back());
  await calmer();
  await screen.findByRole('button', { name: stockage.marquer });
  passer(1000);
  await appuyer(PLUS);
  expect(await cycles(a)).toBe(1);
});

it('retour sur la fiche, charge inchangée : le premier appui compte aussitôt', async () => {
  await ouvrirEcran(`/batteries/${a}`);
  await act(async () => router.push({ pathname: '/batteries/[id]/etat', params: { id: a } }));
  await calmer();
  await act(async () => router.back());
  await calmer();
  await appuyer(PLUS);
  expect(await cycles(a)).toBe(1);
});

it('écriture refusée : rien n’a bougé, le nouvel essai compte aussitôt', async () => {
  await ouvrirEcran(`/batteries/${a}`);
  jest.spyOn(depots.cycles, 'ajouter').mockRejectedValueOnce(new Error('panne'));
  await appuyer(PLUS);
  expect(await cycles(a)).toBe(0);
  await appuyer(PLUS);
  expect(await cycles(a)).toBe(1);
});

it.each([-60_000, -500, 86_400_000])('heure décalée de %i ms pendant la seconde : débloqué au plus tard deux secondes après', async (ecart) => {
  await ouvrirEcran(`/batteries/${a}`);
  await appuyer(PLUS);
  passer(ecart);
  passer(1500);
  await appuyer(MOINS);
  expect(await cycles(a)).toBe(0);
});
