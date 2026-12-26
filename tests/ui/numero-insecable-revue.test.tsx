/** Revue de BUG-035 : le signe invisible ne quitte jamais l'affichage, même après un parcours complet. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => void mockStockage.delete(cle),
    getAllKeysSync: () => [...mockStockage.keys()],
  },
}));

const LIANT = '\u2060';
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

/** Toutes les tables, telles qu'enregistrées. */
async function base() {
  const tables = await donnees.base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
  return JSON.stringify(await Promise.all(tables.map(({ name }) => donnees.base.lire(`SELECT * FROM "${name}"`))));
}

prechargerAppli('/batteries', '/batteries/x/modifier');
beforeEach(async () => {
  mockStockage.clear();
  Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
  donnees = await nouvelleBase();
  ({ id } = await donnees.depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 }));
  await donnees.depots.batteries.creer({ numero: 'B-08', code: 'K7M2Q9XS', s: 6, capacite_mah: 1300 });
});

it('numéro modifié : champ, avertissement, brouillon et base sans signe invisible', async () => {
  await ouvrirEcran(`/batteries/${id}/modifier`);
  const champ = await screen.findByLabelText(fr.bat.ajout.numero);
  expect(champ.props.value).toBe('B-07');
  await fireEvent.changeText(champ, 'B-08');
  await fireEvent(champ, 'blur');
  const avertissement = await screen.findByText(/Tu as déjà une batterie B-08/);
  // Affiché insécable, lu ordinaire.
  expect(avertissement.children.join('')).toContain(LIANT);
  expect(avertissement.props.accessibilityLabel).toContain('batterie B-08');
  // Le brouillon s'écrit après un court délai.
  await act(async () => jest.advanceTimersByTime(2000));
  expect([...mockStockage.values()].join()).toContain('B-08');
  expect([...mockStockage.values()].join()).not.toContain(LIANT);
  await fireEvent.changeText(champ, 'B-09');
  await fireEvent.press(screen.getByRole('button', { name: fr.bat.ajout.enregistrer_one }));
  await screen.findAllByText(/B-09/);
  const contenu = await base();
  expect(contenu).toContain('B-09');
  expect(contenu).not.toContain(LIANT);
  expect([...mockStockage.values()].join()).not.toContain(LIANT);
});

it('échec du changement d’état : annonce sans signe invisible', async () => {
  const annonces = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear();
  jest.spyOn(donnees.depots.batteries, 'changerEtat').mockRejectedValueOnce(new Error('panne'));
  await ouvrirEcran(`/batteries/${id}/etat?origine=fiche`);
  await fireEvent.press(await screen.findByRole('radio', { name: new RegExp(`^${fr.bat.etat.a_surveiller}`) }));
  await screen.findByText(/Ton choix n'est pas enregistré/);
  const dits = annonces.mock.calls.flat();
  expect(dits.filter((dit) => dit.includes('B-07'))).toHaveLength(1);
  expect(dits.filter((dit) => dit.includes(LIANT))).toEqual([]);
  jest.restoreAllMocks();
});
