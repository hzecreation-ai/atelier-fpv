/** Parcours complet des batteries dans une version diffusée (ticket 030) : vrais interrupteurs, vraie appli, vraie base, téléphone simulé. */
import { File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';

import { piecesFreestyle } from '../jeux/quad-freestyle';
import { enEspacesSimples } from '../jeux/textes';
import { lirePlanche } from '../qr/lirePlanche';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, passerPremiereSeconde, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
    getAllKeysSync: () => [...mockStockage.keys()],
  },
}));
let mockGraine = 30;
jest.mock('expo-crypto', () => ({
  getRandomBytes: (nombre: number) => Uint8Array.from({ length: nombre }, () => (mockGraine = (mockGraine * 1103515245 + 12345) % 2 ** 31) >>> 16),
}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-sharing', () => ({ shareAsync: async () => {}, isAvailableAsync: async () => true }));
/** Page donnée à imprimer. */
let mockPage: string | undefined;
jest.mock('expo-print', () => ({ printAsync: jest.fn(), printToFileAsync: ({ html }: { html: string }) => mockConvertir(html) }));
const mockConvertir = async (html: string) => {
  mockPage = html;
  const fichier = new File(Paths.cache, 'planche.pdf');
  await fichier.write('PDF');
  return { uri: fichier.uri, numberOfPages: 1 };
};
/** Ce que voit la caméra. */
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
interface Reponse {
  notification: { request: { identifier: string } };
}
const mockTelephone = { autorise: false, prevues: new Set<string>(), ecoutes: new Set<(reponse: Reponse) => void>() };
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => ({ granted: mockTelephone.autorise, canAskAgain: !mockTelephone.autorise }),
  requestPermissionsAsync: async () => void (mockTelephone.autorise = true),
  setNotificationChannelAsync: async () => ({ importance: 6 }),
  getAllScheduledNotificationsAsync: async () => [...mockTelephone.prevues].map((identifier) => ({ identifier, content: {} })),
  cancelScheduledNotificationAsync: async (id: string) => void mockTelephone.prevues.delete(id),
  scheduleNotificationAsync: async ({ identifier }: { identifier: string }) => void mockTelephone.prevues.add(identifier),
  addNotificationResponseReceivedListener: (ecoute: (reponse: Reponse) => void) => {
    mockTelephone.ecoutes.add(ecoute);
    return { remove: () => mockTelephone.ecoutes.delete(ecoute) };
  },
  getLastNotificationResponse: () => null,
  clearLastNotificationResponse: () => {},
}));

const { bat, cat, commun, quad } = fr;
const JOUR_MS = 24 * 3_600_000;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const titre = (name: string) => screen.findByRole('header', { name });
const ouvrirOnglet = async (name: string) => fireEvent.press(await screen.findByRole('tab', { name }));
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const cocher = async (numero: string) => fireEvent.press(await screen.findByRole('checkbox', { name: new RegExp(`^Batterie ${numero},`) }));
const cases = () => screen.queryAllByRole('checkbox').map((c) => /^Batterie ([^,]+)/.exec(String(c.props.accessibilityLabel))![1]);
const choisirEtat = async (numero: string, etat: string) => {
  await appuyer(new RegExp(`^${bat.etat.titre}, `));
  await fireEvent.press(await screen.findByRole('radio', { name: etat }));
  await waitFor(() => expect(screen.getByRole('radio', { name: etat })).toBeChecked());
  await appuyer(numero);
};
/** `renderRouter` fige l'heure : un second appui trop proche serait ignoré. */
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const rappels = (type: 'stockage' | 'gonflee') => [...mockTelephone.prevues].filter((id) => id.includes(`:${type}:`));
const scanner = async (contenu: string) => {
  await waitFor(() => expect(mockLire).toBeDefined());
  await act(async () => mockLire!(contenu));
};
const parNumero = async () =>
  Object.fromEntries((await donnees.depots.batteries.lister()).lignes.map((b) => [b.numero, { etat: b.etat, cycles: b.nombre_cycles, chargee: b.chargee_depuis !== null }]));

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/ajouter', '/batteries/planche', '/batteries/planche/apercu', '/batteries/scanner');
beforeEach(async () => {
  donnees = await nouvelleBase({ vraieHeure: true });
  mockStockage.clear();
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  jest.replaceProperty(globalThis as unknown as { __DEV__: boolean }, '__DEV__', false);
});
afterEach(() => jest.restoreAllMocks());

it('série, QR codes, scan, cycles, charge, lot, rappel, gonflée, retirée, quad associé, relance', async () => {
  const { depots } = donnees;
  const { id: idQuad } = await depots.quads.creer({ nom: 'Hibou' }, piecesFreestyle());

  // Premier lancement : trois batteries d'un coup, puis leur planche.
  await lancerAppli();
  expect(onglets()).toEqual(['Batteries', 'Builds', 'Atelier', 'Plus']);
  expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
  await appuyer(commun.ajouter);
  await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
  await appuyer(bat.ajout['plus.a11y']);
  await appuyer(bat.ajout['plus.a11y']);
  await appuyer(bat.ajout.enregistrer_other.replace('{{n}}', '3'));
  await bouton(bat.ajout.creer_planche);
  passerPremiereSeconde();
  await appuyer(bat.ajout.creer_planche);
  await appuyer(bat.planche.continuer);
  await appuyer(bat.planche.partager);
  await waitFor(() => expect(mockPage).toBeDefined());
  const etiquettes = lirePlanche(mockPage!).flat().map(({ contenu }) => contenu!);
  const { lignes } = await depots.batteries.lister();
  const etiquette = (numero: string) => etiquettes.find((contenu) => contenu.endsWith(lignes.find((b) => b.numero === numero)!.code))!;
  expect(etiquettes).toHaveLength(3);

  // Appli relancée : deux étiquettes scannées à la suite, un vol chacune ; le premier avec le quad.
  await screen.unmount();
  await lancerAppli();
  await appuyer(bat.liste.scanner);
  await scanner(etiquette('B-01'));
  await appuyer(/^\+1 cycle/);
  await appuyer(`${bat.fiche.quad}, ${commun.ajouter}`);
  await fireEvent.press(await screen.findByRole('radio', { name: 'Hibou' }));
  passer(1500);
  await appuyer(bat.scan.suivante);
  await scanner(etiquette('B-02'));
  await titre('B-02');
  await appuyer(/^\+1 cycle/);
  await screen.findByText('Cycle 1 noté');
  passer(1500);
  await appuyer(/^\+1 cycle/);
  await screen.findByText('Cycle 2 noté');
  passer(1500);
  await appuyer(bat.fiche['moins_un.a11y']);
  await screen.findByText(bat.fiche.cycle_retire);
  expect(await parNumero()).toMatchObject({ 'B-01': { cycles: 1 }, 'B-02': { cycles: 1 }, 'B-03': { cycles: 0 } });
  expect((await depots.cycles.lister(lignes.find((b) => b.numero === 'B-01')!.id)).map(({ quad_id }) => quad_id)).toEqual([idQuad]);

  // Première charge : l'appli explique le rappel avant la question du téléphone.
  passer(1500);
  await appuyer(bat.stockage.marquer);
  await screen.findByText(bat.rappel['demande.titre']);
  expect(mockTelephone.autorise).toBe(false);
  passer(1500);
  await appuyer(bat.rappel['demande.oui']);
  await waitFor(() => expect(mockTelephone.autorise).toBe(true));
  await waitFor(() => expect(rappels('stockage').length).toBeGreaterThan(0));

  // Les deux autres chargées d'un coup.
  await appuyer(bat.liste.titre);
  await appuyer(bat.liste['menu.a11y']);
  await appuyer(bat.lot.charger);
  await waitFor(() => expect(cases()).toEqual(['B-01', 'B-03']));
  await appuyer(bat.lot.tout);
  await appuyer('Marquer 2 batteries chargées');
  await screen.findByText('2 batteries notées chargées');

  // Trois jours plus tard, le rappel touché mène aux batteries à mettre en stockage.
  passer(3 * JOUR_MS);
  await act(async () => mockTelephone.ecoutes.forEach((ecoute) => ecoute({ notification: { request: { identifier: rappels('stockage')[0] } } })));
  await titre(bat.lot.stocker);
  await waitFor(() => expect(cases()).toEqual(['B-01', 'B-02', 'B-03']));
  await cocher('B-01');
  await appuyer('Marquer 1 batterie en stockage');
  await screen.findByText('1 batterie notée en stockage');

  // B-03 gonfle, B-02 est retirée : ni vol, ni charge, et un autre rappel pour la gonflée.
  await appuyer(/^Batterie B-03,/);
  await choisirEtat('B-03', bat.etat.gonflee);
  expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
  for (const interdit of [bat.stockage.marquer, bat.stockage.marquee_stockage, /^\+1 cycle/]) expect(screen.queryByRole('button', { name: interdit })).toBeNull();
  await waitFor(() => expect(rappels('gonflee').length).toBeGreaterThan(0));
  await appuyer(bat.liste.titre);
  await appuyer(/^Batterie B-02,/);
  await choisirEtat('B-02', bat.etat.retiree);
  expect(await screen.findByText(bat.scan.retiree.resume)).toBeTruthy();
  await waitFor(() => expect(rappels('stockage')).toEqual([]));
  await appuyer(bat.liste.titre);

  // Le quad ne propose que la bonne.
  await ouvrirOnglet(fr.onglets.atelier);
  await appuyer(/^Hibou, /);
  await appuyer(quad.batteries.choisir);
  await waitFor(() => expect(cases()).toEqual(['B-01']));
  expect(screen.getByText(bat.liste['masquees'].info)).toBeTruthy();
  await cocher('B-01');
  await waitFor(() => expect(screen.getByRole('checkbox')).toBeChecked());
  await appuyer('Hibou');
  await waitFor(() => expect(lectures().filter((l) => /^Batterie B-/.test(l)).map((l) => l.slice(9, 13))).toEqual(['B-01']));
  expect(screen.getByText(quad.batteries.controle)).toBeTruthy();

  // Appli relancée : états, cycles, charges et association sont là. L'étiquette de la gonflée avertit d'abord.
  const avant = await parNumero();
  expect(avant).toEqual({
    'B-01': { etat: 'bonne', cycles: 1, chargee: false },
    'B-02': { etat: 'retiree', cycles: 1, chargee: true },
    'B-03': { etat: 'gonflee', cycles: 0, chargee: true },
  });
  await screen.unmount();
  await lancerAppli();
  await bouton(new RegExp(`^Batterie B-03, .*${bat.etat['gonflee.badge']}`));
  await bouton(new RegExp(`^Batterie B-02, .*${bat.etat['retiree.badge']}`));
  await bouton(/^Batterie B-01, .*1 cycle/);
  await appuyer(bat.liste.scanner);
  await scanner(etiquette('B-03'));
  expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
  expect(await parNumero()).toEqual(avant);
  expect([...(await depots.batteriesQuads.idsDuQuad(idQuad))]).toEqual([lignes.find((b) => b.numero === 'B-01')!.id]);
}, 30_000);
