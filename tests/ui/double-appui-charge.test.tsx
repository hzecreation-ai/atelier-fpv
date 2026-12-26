/**
 * BUG-037 : la ligne « Chargée » apparaît ou disparaît, un autre bouton arrive sous le doigt. Le second appui d'un
 * double appui ne doit changer ni le compteur ni la charge.
 */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo } from 'react-native';

import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
const mockVibrer = jest.fn();
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => mockVibrer() }));

const { fiche, stockage } = fr.bat;
const PLUS = /^\+1 cycle/;
const MOINS = fiche['moins_un.a11y'];
const CHARGER = stockage.marquer;
const STOCKER = stockage.marquee_stockage;
const ANNULER = fr.commun.annuler;
type Nom = string | RegExp;

let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];
let id: string;
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const laisserEcrire = () =>
  act(async () => {
    for (let n = 0; n < 50; n += 1) await Promise.resolve();
  });
const bouton = async (name: Nom) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: Nom) => {
  await fireEvent.press(await bouton(name));
  await laisserEcrire();
};
const etat = async (batterie = id) => {
  const lue = (await depots.batteries.lister()).lignes.find((b) => b.id === batterie)!;
  return [lue.nombre_cycles, lue.chargee_depuis === null ? 'en stockage' : 'chargée'];
};
/** Deux cycles au départ : « -1 » reste possible. */
const creer = async (numero: string, code: string) => {
  const cree = await depots.batteries.creer({ numero, code, s: 6, capacite_mah: 1300 });
  await depots.cycles.ajouter(cree.id);
  await depots.cycles.ajouter(cree.id);
  return cree.id;
};

prechargerAppli('/batteries', '/batteries/x');
beforeEach(async () => {
  mockVibrer.mockClear();
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  ({ depots } = await nouvelleBase());
  id = await creer('B-07', 'K7M2Q9XR');
});
afterEach(() => jest.restoreAllMocks());

/** Gestes à plus d'une seconde l'un de l'autre, le dernier est le premier appui du double appui. */
const ouvrir = async (chargee: boolean, gestes: readonly Nom[]) => {
  if (chargee) await depots.batteries.marquerChargee(id);
  await ouvrirEcran(`/batteries/${id}`);
  for (const [n, geste] of gestes.entries()) {
    if (n > 0) passer(1000);
    await appuyer(geste);
  }
};

// Bouton amené sous le doigt, mesuré dans un navigateur (fiche BUG-037).
const CAS: [string, boolean, Nom[], Nom, (string | number)[], (string | number)[]][] = [
  ['« +1 » puis « -1 »', true, [PLUS], MOINS, [3, 'en stockage'], [2, 'chargée']],
  ['« +1 » puis « Marquer chargée »', true, [PLUS], CHARGER, [3, 'en stockage'], [3, 'chargée']],
  ['« Marquer en stockage » puis « +1 »', true, [STOCKER], PLUS, [2, 'en stockage'], [3, 'en stockage']],
  ['« Marquer chargée » puis « +1 »', false, [CHARGER], PLUS, [2, 'chargée'], [3, 'en stockage']],
  ['« Marquer chargée » puis « -1 »', false, [CHARGER], MOINS, [2, 'chargée'], [1, 'chargée']],
  ['« -1 » qui recharge puis « +1 »', true, [PLUS, MOINS], PLUS, [2, 'chargée'], [3, 'en stockage']],
  ['« Annuler » qui recharge puis « +1 »', true, [PLUS, ANNULER], PLUS, [2, 'chargée'], [3, 'en stockage']],
  ['« Annuler » qui recharge puis « Marquer en stockage »', true, [PLUS, ANNULER], STOCKER, [2, 'chargée'], [2, 'en stockage']],
];
it.each(CAS)('%s : sans effet pendant une seconde, puis répond', async (_nom, chargee, gestes, second, avant, apres) => {
  await ouvrir(chargee, gestes);
  passer(300);
  await appuyer(second);
  passer(699);
  await appuyer(second);
  expect(await etat()).toEqual(avant);
  passer(1);
  await appuyer(second);
  expect(await etat()).toEqual(apres);
});

it('écriture de deux secondes : la seconde part du moment où l’écran bouge', async () => {
  let liberer = () => {};
  const { cycles } = depots;
  const vraie = cycles.ajouter;
  await ouvrir(true, []);
  jest.spyOn(cycles, 'ajouter').mockImplementationOnce(async (...args) => {
    await new Promise<void>((ok) => (liberer = ok));
    return vraie(...args);
  });
  await appuyer(PLUS);
  passer(2000);
  await appuyer(MOINS);
  liberer();
  await laisserEcrire();
  await screen.findByRole('button', { name: CHARGER });
  passer(999);
  await appuyer(MOINS);
  expect(await etat()).toEqual([3, 'en stockage']);
  passer(1);
  await appuyer(MOINS);
  expect(await etat()).toEqual([2, 'chargée']);
});

it.each([true, false])('« Annuler » lent (chargée au départ : %s) : le bouton qu’il cachait ne répond pas au double appui', async (chargee) => {
  await ouvrir(chargee, [PLUS]);
  passer(1000);
  let liberer = () => {};
  const { cycles } = depots;
  const vraie = cycles.annuler;
  jest.spyOn(cycles, 'annuler').mockImplementationOnce(async (...args) => {
    await new Promise<void>((ok) => (liberer = ok));
    return vraie(...args);
  });
  await appuyer(ANNULER);
  passer(300);
  await appuyer(CHARGER);
  await appuyer(MOINS);
  liberer();
  await laisserEcrire();
  expect(await etat()).toEqual([2, chargee ? 'chargée' : 'en stockage']);
});

it('appui ignoré : ni vibration, ni message, ni bouton annoncé désactivé', async () => {
  const annoncer = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await ouvrir(true, [PLUS]);
  mockVibrer.mockClear();
  annoncer.mockClear();
  const avant = JSON.stringify(screen.toJSON());
  for (const nom of [MOINS, CHARGER, PLUS]) {
    expect((await bouton(nom)).props.accessibilityState?.disabled).toBeFalsy();
    await appuyer(nom);
  }
  expect(JSON.stringify(screen.toJSON())).toBe(avant);
  expect(mockVibrer).not.toHaveBeenCalled();
  expect(annoncer).not.toHaveBeenCalled();
});

it.each([
  ['« -1 »', MOINS, [2, 'en stockage']],
  ['« Marquer chargée »', CHARGER, [3, 'chargée']],
])('batterie non chargée : %s répond aussitôt après « +1 »', async (_nom, second, attendu) => {
  await ouvrir(false, [PLUS]);
  await appuyer(second);
  expect(await etat()).toEqual(attendu);
});

it.each([-3_600_000, 3_600_000])('heure changée de %i ms après le vol : « -1 » répond', async (ecart) => {
  await ouvrir(true, [PLUS]);
  passer(ecart);
  await appuyer(MOINS);
  expect(await etat()).toEqual([2, 'chargée']);
});

it('fiche ouverte, ou autre batterie : le premier appui compte aussitôt', async () => {
  const autre = await creer('B-08', 'K7M2Q9XS');
  await ouvrir(true, []);
  await act(async () => router.setParams({ id: autre }));
  await screen.findByRole('button', { name: CHARGER });
  await appuyer(PLUS);
  expect(await etat(autre)).toEqual([3, 'en stockage']);
});
