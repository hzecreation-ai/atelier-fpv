/** De la planche à la fiche (tickets 025 et 026) : chaque code imprimé, relu par un vrai décodeur, ouvre la bonne batterie. */
import { getRandomBytes } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { genererCode } from '@/domaine/batteries/code';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';

import { lirePlanche } from '../qr/lirePlanche';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
    getAllKeysSync: jest.fn(() => [...mockStockage.keys()]),
  },
}));
jest.mock('expo-crypto', () => ({ getRandomBytes: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => {}), isAvailableAsync: jest.fn(async () => true) }));
jest.mock('expo-print', () => ({ printAsync: jest.fn(), printToFileAsync: jest.fn() }));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
let mockLire: ((contenu: string) => void) | undefined;
jest.mock('expo-camera', () => {
  const React = jest.requireActual('react');
  return {
    CameraView: ({ onBarcodeScanned }: { onBarcodeScanned: (lu: { data: string }) => void }) => {
      React.useEffect(() => {
        mockLire = (data) => onBarcodeScanned({ data });
        return () => void (mockLire = undefined);
      });
      return null;
    },
    useCameraPermissions: () => [{ status: 'granted', granted: true }, async () => {}, async () => {}],
  };
});

const { bat } = fr;
const appuyer = async (nom: string) => fireEvent.press(await screen.findByRole('button', { name: nom }));

prechargerAppli('/batteries/planche', '/batteries/planche/apercu', '/batteries/scanner', '/batteries/x', '/batteries/ajouter');
beforeEach(() => {
  mockStockage.clear();
  let graine = 26;
  jest.mocked(getRandomBytes).mockImplementation((nombre) =>
    Uint8Array.from({ length: nombre }, () => (graine = (graine * 1103515245 + 12345) % 2 ** 31) >>> 16),
  );
  jest.mocked(printToFileAsync).mockReset().mockImplementation(async () => {
    const fichier = new File(Paths.cache, 'chaine.pdf');
    await fichier.write('PDF');
    return { uri: fichier.uri, numberOfPages: 1 };
  });
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

/** Coche tout, partage le PDF et rend ce qu'un téléphone lit sur la page. */
async function imprimer() {
  const planche = await ouvrirEcran('/batteries/planche');
  // Par rang : deux batteries peuvent avoir la même ligne.
  const nombre = (await screen.findAllByLabelText(/^Batterie /)).length;
  for (let rang = 0; rang < nombre; rang += 1) await fireEvent.press(screen.getAllByLabelText(/^Batterie /)[rang]);
  await appuyer(bat.planche.continuer);
  await appuyer(bat.planche.partager);
  await waitFor(() => expect(printToFileAsync).toHaveBeenCalled());
  const lues = lirePlanche(jest.mocked(printToFileAsync).mock.lastCall![0]!.html!).flat();
  await planche.unmount();
  return lues.map(({ contenu }) => contenu!);
}
async function scanner(contenu: string) {
  const rendu = await ouvrirEcran('/batteries/scanner');
  await waitFor(() => expect(mockLire).toBeDefined());
  await act(async () => mockLire!(contenu));
  return rendu;
}

it('quatre batteries, dont deux au même numéro : chaque étiquette ouvre la sienne, jamais une autre', async () => {
  const { depots } = await nouvelleBase();
  const codes = new Set<string>();
  const noms = new Map<string, string>();
  for (const [rang, numero] of ['B-01', 'B-01', 'Grande batterie longue distance 01', 'B-02'].entries()) {
    const code = genererCode(getRandomBytes, codes);
    codes.add(code);
    noms.set(code, `nom ${rang}`);
    await depots.batteries.creer({ numero, code, nom: `nom ${rang}`, s: 6, capacite_mah: 1300 });
  }
  const contenus = await imprimer();
  expect(contenus.map((contenu) => contenu.slice(-8)).sort()).toEqual([...codes].sort());
  for (const contenu of contenus) {
    const rendu = await scanner(contenu);
    expect(await screen.findByRole('button', { name: /^Ajouter un cycle/ })).toBeTruthy();
    expect(screen.getAllByText(/^nom \d$/).map(({ props }) => props.children)).toEqual([noms.get(contenu.slice(-8))]);
    await rendu.unmount();
  }
});

it('étiquette imprimée, batterie devenue gonflée puis supprimée : l’avertissement, puis « inconnue »', async () => {
  const { depots } = await nouvelleBase();
  const { id } = await depots.batteries.creer({ numero: 'B-01', code: genererCode(getRandomBytes, new Set()), s: 6, capacite_mah: 1300 });
  const [contenu] = await imprimer();
  await depots.batteries.changerEtat(id, 'gonflee');
  const rendu = await scanner(contenu);
  expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
  expect(screen.queryByText(bat.fiche.bouton_cycle)).toBeNull();
  await rendu.unmount();
  await depots.batteries.supprimer(id);
  await scanner(contenu);
  expect(await screen.findByText(bat.scan.inconnu)).toBeTruthy();
});

it('batterie créée depuis une étiquette inconnue, puis planche : le même code est réimprimé et ouvre sa fiche', async () => {
  const { depots } = await nouvelleBase();
  await depots.batteries.creer({ numero: 'B-01', code: 'ABCD2345', s: 6, capacite_mah: 1300 });
  const premier = await scanner('AFPV:B:NEUF2345');
  await appuyer(bat.scan.creer);
  await fireEvent.changeText(await screen.findByLabelText(bat.ajout.numero), 'B-21');
  await fireEvent.changeText(screen.getByLabelText(`${fr.cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${fr.cat.champ.capacite_mah}, mAh`), '1300');
  await appuyer(bat.ajout.enregistrer_one);
  await screen.findByText('Batterie B-21 ajoutée');
  await premier.unmount();
  expect((await imprimer()).sort()).toEqual(['AFPV:B:ABCD2345', 'AFPV:B:NEUF2345']);
  await scanner('AFPV:B:NEUF2345');
  expect(await screen.findByRole('header', { name: 'B-21' })).toBeTruthy();
});
