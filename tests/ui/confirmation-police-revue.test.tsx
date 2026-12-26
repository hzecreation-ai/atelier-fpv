/** Revue de BUG-033 : « Annuler » en police agrandie quand l'écriture dure, qu'on change d'écran ou de police, ou qu'un rappel arrive. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import { ESPACES } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { fiche } = fr.bat;
const SUR_LE_PIED = ESPACES.esp2;
const PLUS = /^\+1 cycle/;
let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];
let id: string;
let autre: string;

const police = (fontScale: number) => Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } });
const phrase = (texte: string, n: number) => texte.replace('{{n}}', String(n));
const bandeau = (texte: string) => screen.findByLabelText(texte);
const affiche = async (texte: string) => enEspacesSimples(String((await bandeau(texte)).props.children));
const bas = async (texte: string) => Number(styleDe((await bandeau(texte)).parent!).bottom);
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const laisserEcrire = () =>
  act(async () => {
    for (let n = 0; n < 50; n += 1) await Promise.resolve();
  });
const appuyer = async (name: string | RegExp) => {
  await fireEvent.press((await screen.findAllByRole('button', { name })).at(-1)!);
  await laisserEcrire();
};
const actifs = async (batterie: string) => (await depots.cycles.lister(batterie)).filter((c) => c.annule === 0).map((c) => c.id);

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat');
beforeEach(async () => {
  police(2);
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  ({ depots } = await nouvelleBase());
  ({ id } = await depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 }));
  ({ id: autre } = await depots.batteries.creer({ numero: 'B-08', code: 'K7M2Q9XS', s: 6, capacite_mah: 1300 }));
});
afterEach(() => jest.restoreAllMocks());

it('deux cycles de suite : « Annuler » ne retire que le second, une seule fois', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  const [premier] = await actifs(id);
  passer(1000);
  await appuyer(PLUS);
  expect(await actifs(id)).toHaveLength(2);
  await appuyer(fr.commun.annuler);
  expect(await actifs(id)).toHaveLength(2);
  passer(1000);
  const annuler = screen.getByRole('button', { name: fr.commun.annuler });
  await fireEvent.press(annuler);
  await fireEvent.press(annuler);
  await laisserEcrire();
  expect(await actifs(id)).toEqual([premier]);
});

it('« Annuler » vise le cycle du message, pas le dernier enregistré', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  const [vise] = await actifs(id);
  passer(1000);
  await depots.cycles.ajouter(id);
  await appuyer(fr.commun.annuler);
  expect(await actifs(id)).toEqual([expect.not.stringMatching(vise!)]);
});

it('écriture finie après être passé à une autre fiche : place habituelle, et « Annuler » vise la bonne batterie', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  let liberer = () => {};
  const vraie = depots.cycles.ajouter;
  jest.spyOn(depots.cycles, 'ajouter').mockImplementationOnce(async (...args) => {
    await new Promise<void>((ok) => (liberer = ok));
    return vraie(...args);
  });
  await appuyer(PLUS);
  await act(async () => router.push({ pathname: '/batteries/[id]', params: { id: autre } }));
  await depots.cycles.ajouter(autre);
  passer(1200);
  liberer();
  await laisserEcrire();
  expect(await bas(phrase(fiche.cycle_note, 1))).toBeGreaterThan(SUR_LE_PIED);
  passer(1000);
  await appuyer(fr.commun.annuler);
  expect([await actifs(id), await actifs(autre)]).toEqual([[], [expect.any(String)]]);
});

it('rappel touché pendant le message : la liste s’ouvre, le message ne couvre pas ses onglets', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  expect(await bas(phrase(fiche.cycle_note, 1))).toBe(SUR_LE_PIED);
  await act(async () => router.navigate('/batteries'));
  await laisserEcrire();
  const reste = screen.queryByLabelText(phrase(fiche.cycle_note, 1));
  if (reste) expect(Number(styleDe(reste.parent!).bottom)).toBeGreaterThan(SUR_LE_PIED);
  expect(await actifs(id)).toHaveLength(1);
});

it('fiche ouverte par le scanner : même place', async () => {
  await ouvrirEcran(`/batteries/${id}?scan=1`);
  await appuyer(PLUS);
  expect(await bas(phrase(fiche.cycle_note, 1))).toBe(SUR_LE_PIED);
});

it('police changée appli ouverte : le même message suit, et la seconde sans effet ne repart pas', async () => {
  police(1);
  await depots.batteries.marquerChargee(id);
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  const entier = phrase(fiche.cycle_note_plus_chargee, 1);
  const normale = await bas(entier);
  expect(normale).toBeGreaterThan(SUR_LE_PIED);
  expect(await affiche(entier)).toBe(entier);
  passer(1000);
  await act(async () => police(2));
  expect([await affiche(entier), await bas(entier)]).toEqual([phrase(fiche.cycle_note, 1), SUR_LE_PIED]);
  await act(async () => police(1));
  expect([await affiche(entier), await bas(entier)]).toEqual([entier, normale]);
  await act(async () => police(2));
  await appuyer(fr.commun.annuler);
  expect(await actifs(id)).toEqual([]);
});

it('texte court : ce qu’il tait se lit sur la fiche', async () => {
  await depots.batteries.marquerChargee(id);
  await ouvrirEcran(`/batteries/${id}`);
  await screen.findByRole('button', { name: fr.bat.stockage.marquee_stockage });
  await appuyer(PLUS);
  expect(await affiche(phrase(fiche.cycle_note_plus_chargee, 1))).toBe(phrase(fiche.cycle_note, 1));
  expect(screen.getByRole('button', { name: fr.bat.stockage.marquer })).toBeTruthy();
  expect(screen.queryByRole('button', { name: fr.bat.stockage.marquee_stockage })).toBeNull();
});

// À passer en `it` avec la correction. La ligne « Chargée » disparaît, l'écran remonte : « -1 » arrive sous le doigt.
it.failing('BUG-037 : « -1 » touché juste après « +1 cycle » ne retire pas le vol', async () => {
  await depots.batteries.marquerChargee(id);
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  passer(300);
  await appuyer(fiche['moins_un.a11y']);
  expect(await actifs(id)).toHaveLength(1);
});
