/** Bouton de charge, autorisation, « Rappels coupés » et délai (ticket 027b) : vraie appli, vraie base, téléphone simulé. */
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library';
import { AppState, Dimensions, Linking, Platform, type AppStateStatus } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [null, async () => {}, async () => {}] }));

interface Prevue {
  identifier: string;
  content: { title: string; body: string };
}
/** Téléphone : autorisation, canal des rappels et notifications en attente. */
const mockTelephone = {
  granted: false,
  canAskAgain: true,
  canalCoupe: false,
  /** Réponse du pilote à la question du téléphone. */
  accepte: true,
  demandes: 0,
  enPanne: false,
  /** Le téléphone garde les rappels qu'on lui demande d'annuler. */
  refuseAnnuler: false,
  /** Il ne dit pas si les notifications sont autorisées. */
  autorisationIllisible: false,
  prevues: new Map<string, Prevue>(),
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => {
    if (mockTelephone.autorisationIllisible) throw new Error('téléphone');
    return { granted: mockTelephone.granted, canAskAgain: mockTelephone.canAskAgain };
  },
  requestPermissionsAsync: async () => {
    mockTelephone.demandes += 1;
    mockTelephone.granted = mockTelephone.accepte;
    mockTelephone.canAskAgain = mockTelephone.accepte;
  },
  setNotificationChannelAsync: async () => ({ importance: mockTelephone.canalCoupe ? 2 : 6 }),
  getAllScheduledNotificationsAsync: async () => {
    if (mockTelephone.enPanne) throw new Error('téléphone');
    return [...mockTelephone.prevues.values()];
  },
  cancelScheduledNotificationAsync: async (id: string) => {
    if (mockTelephone.refuseAnnuler) throw new Error('téléphone');
    mockTelephone.prevues.delete(id);
  },
  scheduleNotificationAsync: async (prevue: Prevue) => void mockTelephone.prevues.set(prevue.identifier, prevue),
}));

const { bat, commun } = fr;
const { stockage, rappel } = bat;
const JOUR_MS = 24 * 3_600_000;
const PLUS = /^\+1 cycle/;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ecouteurs: ((etat: AppStateStatus) => void)[];
let creees = 0;

const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const creer = async (etat?: EtatBatterie, chargee?: string) => {
  creees += 1;
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-07', code: `CODE${'ABCDEFGH'[creees % 8]}AAA`, s: 6, capacite_mah: 1300 });
  if (chargee) await donnees.depots.batteries.marquerChargee(id, chargee);
  if (etat) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const ilYA = (jours: number) => new Date(Date.now() - jours * JOUR_MS).toISOString();
const chargeDe = async (id: string) => (await donnees.depots.batteries.lire(id))!.chargee_depuis;
const marquages = async (id: string) => (await donnees.depots.batteries.listerEvenements(id)).filter(({ type }) => type !== 'etat').map(({ type }) => type);
const delaiEnBase = () => donnees.depots.reglages.lire('jours_rappel_stockage');
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
/** Laisse finir ce que rien n'annonce à l'écran. */
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const revenirDansLAppli = () => act(async () => ecouteurs.forEach((ecouter) => ecouter('active')));
/** Sans le rappel de sauvegarde (032), planifié à part. */
const desBatteries = () => [...mockTelephone.prevues.values()].filter(({ identifier }) => identifier.startsWith('rappel-batterie:'));
/** De la plus proche à la plus lointaine : l'identifiant finit par le moment. */
const prevues = (type: 'stockage' | 'gonflee') =>
  [...mockTelephone.prevues.values()]
    .filter(({ identifier }) => identifier.includes(`:${type}:`))
    .sort((a, b) => a.identifier.localeCompare(b.identifier))
    .map(({ content }) => ({ title: enEspacesSimples(content.title), body: enEspacesSimples(content.body) }));
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/plus/rappel');
beforeEach(async () => {
  mockStockage.clear();
  Object.assign(mockTelephone, { granted: false, canAskAgain: true, canalCoupe: false, accepte: true, demandes: 0, enPanne: false });
  Object.assign(mockTelephone, { refuseAnnuler: false, autorisationIllisible: false });
  mockTelephone.prevues.clear();
  // Heure fixe : une batterie chargée après 21 h est rappelée un jour plus tard (027), et les durées attendues changent.
  jest.setSystemTime(new Date(2026, 11, 26, 15));
  donnees = await nouvelleBase({ vraieHeure: true });
  ecouteurs = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, ecouter: (etat: AppStateStatus) => void) => {
    ecouteurs.push(ecouter);
    return { remove: () => void (ecouteurs = ecouteurs.filter((e) => e !== ecouter)) };
  }) as never);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('bouton de charge', () => {
  beforeEach(() => void (mockTelephone.granted = true));

  it.each([undefined, 'a_surveiller'] as const)('%s : « Marquer chargée » seul, puis « Mise en stockage » seul', async (etat) => {
    const id = await creer(etat);
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(stockage.marquer);
    expect(await screen.findByText(bat.charge.notee)).toBeTruthy();
    expect(visible(bat.liste.chargee_aujourdhui)).toBe(true);
    expect(screen.queryByRole('button', { name: stockage.marquer })).toBeNull();
    expect(await chargeDe(id)).not.toBeNull();
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));

    passer(1000);
    await appuyer(stockage.marquee_stockage);
    expect(await screen.findByText(stockage.note)).toBeTruthy();
    expect(screen.queryByRole('button', { name: stockage.marquee_stockage })).toBeNull();
    expect(await chargeDe(id)).toBeNull();
    expect(await marquages(id)).toEqual(['chargee', 'stockage']);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(0));
  });

  it.each(['gonflee', 'retiree'] as const)('%s, chargée ou non : aucun des deux', async (etat) => {
    for (const chargee of [undefined, ilYA(1)]) {
      const ecran = await ouvrirEcran(`/batteries/${await creer(etat, chargee)}`);
      await bouton(bat.fiche.vol_deja_fait);
      expect(screen.queryByRole('button', { name: stockage.marquer })).toBeNull();
      expect(screen.queryByRole('button', { name: stockage.marquee_stockage })).toBeNull();
      await ecran.unmount();
    }
  });

  it('double appui, même lent : chargée, un seul événement', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    const marquer = await bouton(stockage.marquer);
    await fireEvent.press(marquer);
    await fireEvent.press(marquer);
    await screen.findByText(bat.charge.notee);
    passer(900);
    await appuyer(stockage.marquee_stockage);
    await laisserFaire();
    expect(await marquages(id)).toEqual(['chargee']);
    expect(await chargeDe(id)).not.toBeNull();
  });

  it('gonflée notée ailleurs pendant que la fiche est ouverte : rien n’est marqué, l’avertissement apparaît', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(stockage.marquer);
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await appuyer(stockage.marquer);
    expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
    expect(visible(bat.charge.notee)).toBe(false);
    expect(await marquages(id)).toEqual([]);
  });

  it('déjà marquée ailleurs : sa date ne bouge pas', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(stockage.marquer);
    const hier = ilYA(1);
    await donnees.depots.batteries.marquerChargee(id, hier);
    await appuyer(stockage.marquer);
    expect(await bouton(stockage.marquee_stockage)).toBeTruthy();
    expect(await chargeDe(id)).toBe(hier);
  });

  it('écriture en panne : dit, rien de changé, nouvel essai aussitôt', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    const panne = jest.spyOn(donnees.depots.batteries, 'marquerChargee').mockRejectedValue(new Error('panne'));
    await appuyer(stockage.marquer);
    expect(await screen.findByText(bat.charge.erreur)).toBeTruthy();
    expect(visible(bat.liste.chargee_aujourdhui)).toBe(false);
    panne.mockRestore();
    await appuyer(stockage.marquer);
    expect(await screen.findByText(bat.charge.notee)).toBeTruthy();
    expect(await chargeDe(id)).not.toBeNull();

    passer(1000);
    const panneStockage = jest.spyOn(donnees.depots.batteries, 'marquerEnStockage').mockRejectedValue(new Error('panne'));
    await appuyer(stockage.marquee_stockage);
    expect(await screen.findByText(stockage.erreur)).toBeTruthy();
    expect(visible(bat.liste.chargee_aujourdhui)).toBe(true);
    panneStockage.mockRestore();
    await appuyer(stockage.marquee_stockage);
    expect(await screen.findByText(stockage.note)).toBeTruthy();
    expect(await chargeDe(id)).toBeNull();
  });

  it('téléphone muet : ni la confirmation ni « Mise en stockage » n’attendent les rappels', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    const notifications = jest.requireMock<{ getAllScheduledNotificationsAsync: () => Promise<unknown> }>('expo-notifications');
    const muet = jest.spyOn(notifications, 'getAllScheduledNotificationsAsync').mockReturnValue(new Promise(() => {}));
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.notee);
    passer(1000);
    await appuyer(stockage.marquee_stockage);
    expect(await screen.findByText(stockage.note)).toBeTruthy();
    // Le téléphone répond de nouveau : après l'abandon, la replanification suivante aboutit.
    muet.mockRestore();
    await act(async () => jest.advanceTimersByTime(31_000));
    await laisserFaire();
    expect(desBatteries().length).toBe(0);
  });

  it('rappels en échec : la charge reste, et l’échec est dit après la confirmation', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await appuyer(stockage.marquer);
    expect(await screen.findByText(bat.charge.notee)).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.erreur)).toBe(false);
    await act(async () => jest.advanceTimersByTime(6100));
    expect(await screen.findByText(rappel.erreur)).toBeTruthy();
    expect(await chargeDe(id)).not.toBeNull();
  });

  it('« +1 cycle », rappels en échec : « Annuler » reste là, l’échec est dit ensuite', async () => {
    const id = await creer(undefined, ilYA(1));
    await ouvrirEcran(`/batteries/${id}`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 1 noté/);
    await laisserFaire();
    passer(1500);
    await appuyer(commun.annuler);
    expect(await screen.findByText(bat.fiche.cycle_retire_chargee)).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(6100));
    expect(await screen.findByText(rappel.erreur)).toBeTruthy();
  });

  it('à surveiller, rappels en échec : dit dans le bandeau', async () => {
    const id = await creer(undefined, ilYA(1));
    await ouvrirEcran(`/batteries/${id}/etat`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await fireEvent.press(await screen.findByRole('radio', { name: bat.etat.a_surveiller }));
    await laisserFaire();
    expect((await donnees.depots.batteries.lire(id))!.etat).toBe('a_surveiller');
    expect(visible(rappel.erreur)).toBe(true);
    expect(visible(rappel.erreur_ecartee)).toBe(false);
  });

  it('« +1 », « Annuler », gonflée, suppression : les rappels suivent', async () => {
    const id = await creer(undefined, ilYA(0));
    await ouvrirEcran(`/batteries/${id}`);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
    await appuyer(PLUS);
    await waitFor(() => expect(desBatteries().length).toBe(0));
    passer(1500);
    await appuyer(commun.annuler);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
    await appuyer(/^État, /);
    await fireEvent.press(await screen.findByRole('radio', { name: bat.etat.gonflee }));
    await waitFor(() => expect(prevues('gonflee')).toHaveLength(1));
    expect(prevues('stockage')).toHaveLength(0);
  });

  it.each(['gonflee', 'retiree'] as const)('%s depuis « État », base illisible aussitôt après : les rappels en place ne comptent plus que l’autre (052)', async (etat) => {
    const autre = await creer(undefined, ilYA(0));
    const id = await creer(undefined, ilYA(0));
    await ouvrirEcran(`/batteries/${id}`);
    await waitFor(() => expect(prevues('stockage')[0]?.body).toMatch(/^2 batteries/));
    await appuyer(/^État, /);
    const choix = await screen.findByRole('radio', { name: bat.etat[etat] });
    jest.spyOn(donnees.depots.batteries, 'lister').mockRejectedValue(new Error('base illisible'));
    await fireEvent.press(choix);
    await laisserFaire();
    expect((await donnees.depots.batteries.lire(id))!.etat).toBe(etat);
    expect(new Set(prevues('stockage').map(({ body }) => body))).toEqual(new Set([stockage.notif.une_sans_date]));
    expect(prevues('stockage')).toHaveLength(7);
    expect(desBatteries().map(({ content }) => (content as { data?: unknown }).data)).toEqual(
      Array.from({ length: 7 }, () => ({ batteries: [autre] })),
    );
  });

  it('suppression d’une batterie chargée : ses rappels partent', async () => {
    await ouvrirEcran(`/batteries/${await creer(undefined, ilYA(0))}`);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    const oui = await screen.findAllByRole('button', { name: bat.supprimer });
    await fireEvent.press(oui.at(-1)!);
    await waitFor(() => expect(desBatteries().length).toBe(0));
  });

  it('bonne et gonflée chargées le même jour : deux notifications, textes exacts', async () => {
    await creer('gonflee', ilYA(0));
    await ouvrirEcran(`/batteries/${await creer()}`);
    await appuyer(stockage.marquer);
    await waitFor(() => expect(desBatteries().length).toBe(8));
    expect(prevues('stockage')[0]).toEqual({ title: stockage.notif.titre, body: stockage.notif.une.replace('{{jours}}', '2') });
    expect(prevues('gonflee')[0]).toEqual({ title: bat.gonflee.notif.titre, body: bat.gonflee.notif.une });
  });

  it.each([
    [undefined, true],
    ['a_surveiller', true],
    ['gonflee', false],
    ['retiree', false],
  ] as const)('chargée depuis 61 jours, %s : aide affichée, %s', async (etat, aide) => {
    for (const fontScale of [1, 2]) {
      Dimensions.set({ window: { width: 320, height: 2000, scale: 2, fontScale } });
      const ecran = await ouvrirEcran(`/batteries/${await creer(etat, ilYA(61))}`);
      expect(await screen.findByText(bat.liste.chargee_sans_date)).toBeTruthy();
      expect(visible(bat.fiche['charge_sans_date.aide'])).toBe(aide);
      await ecran.unmount();
    }
    const ecran = await ouvrirEcran(`/batteries/${await creer(etat, ilYA(60))}`);
    await screen.findByText('Chargée depuis 60 jours');
    expect(visible(bat.fiche['charge_sans_date.aide'])).toBe(false);
    await ecran.unmount();
  });
});

describe('écartée, rappels non mis à jour : dit dans la page', () => {
  beforeEach(() => void (mockTelephone.granted = true));
  const consigne = (etat: 'gonflee' | 'retiree') => (etat === 'gonflee' ? bat.etat['gonflee.alerte'] : bat.scan.retiree.resume);
  const choisirEtat = async (etat: EtatBatterie) => fireEvent.press(await screen.findByRole('radio', { name: bat.etat[etat] }));
  const rangDe = (texte: string) => screen.getAllByText(/./).findIndex(({ props }) => enEspacesSimples(String(props.children)) === texte);

  it.each([
    ['gonflee', 'enPanne'],
    ['gonflee', 'refuseAnnuler'],
    ['retiree', 'enPanne'],
    ['retiree', 'refuseAnnuler'],
  ] as const)('%s, %s : sous la consigne de « État », puis dans la fiche ; part au retour réussi', async (etat, panne) => {
    const id = await creer(undefined, ilYA(0));
    await ouvrirEcran(`/batteries/${id}`);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
    mockTelephone[panne] = true;
    await appuyer(/^État, /);
    await choisirEtat(etat);
    await screen.findByText(rappel.erreur_ecartee);
    await laisserFaire();
    expect(rangDe(rappel.erreur_ecartee)).toBe(rangDe(consigne(etat)) + 1);
    expect(visible(rappel.erreur)).toBe(false);
    // Le risque dit au pilote : ces rappels parlent encore de stockage.
    expect(prevues('stockage')).toHaveLength(7);

    await appuyer('B-07');
    await laisserFaire();
    const resume = rangDe(bat.scan[etat].resume);
    expect(resume).toBeGreaterThanOrEqual(0);
    expect(rangDe(rappel.erreur_ecartee)).toBeGreaterThan(resume);
    expect(rangDe(rappel.erreur_ecartee)).toBeLessThan(rangDe('B-07'));
    await act(async () => jest.advanceTimersByTime(10_000));
    expect(visible(rappel.erreur_ecartee)).toBe(true);
    expect(visible(rappel.erreur)).toBe(false);

    mockTelephone[panne] = false;
    await revenirDansLAppli();
    await waitFor(() => expect(visible(rappel.erreur_ecartee)).toBe(false));
    expect(prevues('stockage')).toHaveLength(0);
  });

  it.each(['gonflee', 'retiree'] as const)('%s, « Noter un vol déjà fait » puis « -1 » : la ligne, pas le bandeau', async (etat) => {
    await ouvrirEcran(`/batteries/${await creer(etat, ilYA(1))}`);
    await laisserFaire();
    expect(visible(rappel.erreur_ecartee)).toBe(false);
    for (const geste of [bat.fiche.vol_deja_fait, /^-1, retirer/]) {
      mockTelephone.enPanne = true;
      await appuyer(geste);
      expect(await screen.findByText(rappel.erreur_ecartee)).toBeTruthy();
      await laisserFaire();
      await act(async () => jest.advanceTimersByTime(6100));
      expect(visible(rappel.erreur)).toBe(false);
      mockTelephone.enPanne = false;
      await revenirDansLAppli();
      await waitFor(() => expect(visible(rappel.erreur_ecartee)).toBe(false));
    }
  });

  it('« +1 cycle » en échec juste avant « Gonflée » : son bandeau, affiché ou en attente, laisse la place à la ligne', async () => {
    for (const attente of [true, false]) {
      mockTelephone.enPanne = false;
      const ecran = await ouvrirEcran(`/batteries/${await creer(undefined, ilYA(1))}`);
      await laisserFaire();
      mockTelephone.enPanne = true;
      await appuyer(PLUS);
      await screen.findByText(/^Cycle 1 noté/);
      await laisserFaire();
      if (!attente) {
        await act(async () => jest.advanceTimersByTime(6100));
        await screen.findByText(rappel.erreur);
      }
      await appuyer(/^État, /);
      await choisirEtat('gonflee');
      await screen.findByText(rappel.erreur_ecartee);
      await laisserFaire();
      expect(visible(rappel.erreur)).toBe(false);
      await act(async () => jest.advanceTimersByTime(6100));
      expect(visible(rappel.erreur)).toBe(false);
      await ecran.unmount();
    }
  });

  it('gonflée, puis retour à la liste avant l’échec : la liste le dit, sans bandeau, puis la fiche', async () => {
    await ouvrirEcran(`/batteries/${await creer(undefined, ilYA(1))}`);
    await laisserFaire();
    const notifications = jest.requireMock<{ getAllScheduledNotificationsAsync: () => Promise<unknown> }>('expo-notifications');
    let echouer = (_: Error) => {};
    const lent = jest.spyOn(notifications, 'getAllScheduledNotificationsAsync').mockReturnValue(new Promise((_, rejeter) => void (echouer = rejeter)));
    await appuyer(/^État, /);
    await choisirEtat('gonflee');
    await screen.findByText(bat.etat['gonflee.alerte']);
    await appuyer('B-07');
    await appuyer(bat.liste.titre);
    await laisserFaire();
    await act(async () => echouer(new Error('téléphone')));
    lent.mockRestore();
    expect(await screen.findByText(rappel.erreur_liste)).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.erreur)).toBe(false);
    await fireEvent.press(await screen.findByLabelText(/B-07, /));
    expect(await screen.findByText(rappel.erreur_ecartee)).toBeTruthy();
  });

  it.each(['gonflee', 'retiree'] as const)('échec connu à l’ouverture de la liste, %s : premier avis ; part au retour réussi', async (etat) => {
    mockTelephone.enPanne = true;
    mockTelephone.canAskAgain = false;
    mockTelephone.granted = false;
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', 'abc');
    await creer(undefined, ilYA(1));
    await creer(etat);
    await ouvrirEcran('/batteries');
    await screen.findByText(rappel.erreur_liste);
    await screen.findByText(rappel.refuse);
    const rangs = [rappel.erreur_liste, rappel['reglage.illisible'].replace('{{jours}}', '2'), rappel.refuse].map(rangDe);
    expect(rangs[0]).toBeGreaterThan(0);
    expect(rangs).toEqual([...rangs].sort((a, b) => a - b));
    expect(visible(rappel.erreur)).toBe(false);
    mockTelephone.enPanne = false;
    await revenirDansLAppli();
    await waitFor(() => expect(visible(rappel.erreur_liste)).toBe(false));
  });

  /** De la liste à la fiche : la liste reste montée dessous. */
  const ouvrirDepuisListe = async (numero: RegExp) => {
    await ouvrirEcran('/batteries');
    await laisserFaire();
    await fireEvent.press(await screen.findByLabelText(numero));
    await bouton(bat.fiche['menu.a11y']);
  };
  const autre = (numero: string, etat?: EtatBatterie) =>
    creer(etat, ilYA(1)).then(async (id) => {
      await donnees.base.executer('UPDATE batterie SET numero = ? WHERE id = ?', [numero, id]);
      return id;
    });

  it('échec d’un appui dans la liste elle-même : la ligne, sans bandeau', async () => {
    mockTelephone.granted = false;
    await creer('gonflee', ilYA(1));
    await ouvrirEcran('/batteries');
    await bouton(rappel['demande.oui']);
    await laisserFaire();
    expect(visible(rappel.erreur_liste)).toBe(false);
    mockTelephone.enPanne = true;
    await appuyer(rappel['demande.oui']);
    expect(await screen.findByText(rappel.erreur_liste)).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.erreur)).toBe(false);
  });

  it('aucune gonflée ni retirée : pas de ligne, le bandeau', async () => {
    await creer(undefined, ilYA(1));
    await ouvrirDepuisListe(/B-07, /);
    mockTelephone.enPanne = true;
    await appuyer(/^État, /);
    await choisirEtat('a_surveiller');
    expect(await screen.findByText(rappel.erreur)).toBeTruthy();
    await appuyer('B-07');
    await appuyer(bat.liste.titre);
    await laisserFaire();
    expect(visible(rappel.erreur_liste)).toBe(false);
    expect(visible(rappel.erreur)).toBe(true);
  });

  it('fiche d’une bonne, gonflée ailleurs dans la liste : le bandeau, puis la ligne à sa place au retour', async () => {
    await autre('B-03', 'gonflee');
    await creer(undefined, ilYA(1));
    await ouvrirDepuisListe(/B-07, /);
    mockTelephone.enPanne = true;
    await appuyer(stockage.marquee_stockage);
    await screen.findByText(stockage.note);
    await laisserFaire();
    await act(async () => jest.advanceTimersByTime(6100));
    expect(await screen.findByText(rappel.erreur)).toBeTruthy();
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(rappel.erreur_liste)).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.erreur)).toBe(false);
  });

  it.each([true, false])('gonflée supprimée depuis la liste ; il en reste une, %s : la ligne, sinon le bandeau', async (reste) => {
    if (reste) await autre('B-03', 'gonflee');
    await autre('B-09');
    await creer('gonflee');
    await ouvrirDepuisListe(/B-07, /);
    mockTelephone.enPanne = true;
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    const oui = await screen.findAllByRole('button', { name: bat.supprimer });
    await fireEvent.press(oui.at(-1)!);
    expect(await screen.findByText(reste ? rappel.erreur_liste : rappel.erreur)).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.erreur_liste)).toBe(reste);
    expect(visible(rappel.erreur)).toBe(!reste);
  });

  it('gonflée supprimée, rappels en échec : la fiche se ferme, le bandeau le dit dans la liste', async () => {
    await ouvrirEcran(`/batteries/${await creer('gonflee')}`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    const oui = await screen.findAllByRole('button', { name: bat.supprimer });
    await fireEvent.press(oui.at(-1)!);
    expect(await screen.findByText(rappel.erreur)).toBeTruthy();
  });
});

describe('consigne d’une gonflée ou d’une retirée : aucun message ne la cache', () => {
  beforeEach(() => void (mockTelephone.granted = true));
  const choisirEtat = async (etat: EtatBatterie) => fireEvent.press(await screen.findByRole('radio', { name: bat.etat[etat] }));

  it.each([
    ['gonflee', stockage.marquer, bat.charge.notee],
    ['retiree', stockage.marquer, bat.charge.notee],
    ['gonflee', stockage.marquee_stockage, bat.stockage.note],
    ['retiree', stockage.marquee_stockage, bat.stockage.note],
  ] as const)('%s après « %s » : la confirmation part quand la consigne s’affiche', async (etat, geste, note) => {
    await ouvrirEcran(`/batteries/${await creer(undefined, geste === stockage.marquer ? undefined : ilYA(1))}`);
    await appuyer(geste);
    await screen.findByText(note);
    await appuyer(/^État, /);
    await screen.findByRole('radio', { name: bat.etat[etat] });
    expect(visible(note)).toBe(true);
    await choisirEtat('a_surveiller');
    await screen.findByText(bat.etat['a_surveiller.aide']);
    expect(visible(note)).toBe(true);
    await choisirEtat(etat);
    await waitFor(() => expect(visible(note)).toBe(false));
    expect(visible(etat === 'gonflee' ? bat.etat['gonflee.alerte'] : bat.scan.retiree.resume)).toBe(true);
  });

  it('échec de la charge, puis « Gonflée » : il part aussi', async () => {
    await ouvrirEcran(`/batteries/${await creer()}`);
    jest.spyOn(donnees.depots.batteries, 'marquerChargee').mockRejectedValue(new Error('panne'));
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.erreur);
    await appuyer(/^État, /);
    await choisirEtat('gonflee');
    await waitFor(() => expect(visible(bat.charge.erreur)).toBe(false));
  });

  it.each(['gonflee', 'retiree'] as const)('« Cycle noté », puis %s : il garde son « Annuler », qui répond', async (etat) => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(PLUS);
    await screen.findByText('Cycle 1 noté');
    await appuyer(/^État, /);
    await choisirEtat(etat);
    await laisserFaire();
    expect(visible('Cycle 1 noté')).toBe(true);
    passer(1000);
    await appuyer(commun.annuler);
    // Réponse à un appui fait devant la consigne : elle s'affiche.
    expect(await screen.findByText(bat.fiche.cycle_retire)).toBeTruthy();
    expect((await donnees.depots.batteries.lire(id))!.etat).toBe(etat);
  });

  it('gonflée notée ailleurs pendant que la fiche se relit : la charge n’est pas confirmée par-dessus', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(stockage.marquer);
    const vraie = donnees.depots.batteries.lister;
    jest.spyOn(donnees.depots.batteries, 'lister').mockImplementationOnce(async () => {
      const lue = await vraie();
      await donnees.depots.batteries.changerEtat(id, 'gonflee');
      return lue;
    });
    await appuyer(stockage.marquer);
    await laisserFaire();
    expect(await chargeDe(id)).not.toBeNull();
    expect(visible(bat.charge.notee)).toBe(false);
  });

  it('gonflée redevenue bonne, rappels remis à jour : l’ancien échec ne reste pas affiché', async () => {
    await ouvrirEcran(`/batteries/${await creer('gonflee', ilYA(1))}`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await revenirDansLAppli();
    await screen.findByText(rappel.erreur_ecartee);
    // Le téléphone répond après le changement de la page : l'ancien échec est redit, puis plus vrai.
    const notifications = jest.requireMock<{ getAllScheduledNotificationsAsync: () => Promise<unknown> }>('expo-notifications');
    let repondre = (_: unknown[]) => {};
    const lent = jest.spyOn(notifications, 'getAllScheduledNotificationsAsync').mockReturnValue(new Promise((r) => void (repondre = r)));
    await appuyer(/^État, /);
    await choisirEtat('bonne');
    await appuyer(bat.etat.changer);
    await screen.findByText(rappel.erreur);
    lent.mockRestore();
    mockTelephone.enPanne = false;
    await act(async () => repondre([]));
    await waitFor(() => expect(visible(rappel.erreur)).toBe(false));
    expect(visible(rappel.erreur_ecartee)).toBe(false);
  });

  it('échec connu, fiche d’une bonne ouverte ensuite : rien n’est redit', async () => {
    mockTelephone.enPanne = true;
    await ouvrirEcran(`/batteries/${await creer(undefined, ilYA(1))}`);
    await bouton(stockage.marquee_stockage);
    await laisserFaire();
    expect(visible(rappel.erreur)).toBe(false);
  });

  it('retour à une liste qui contient une gonflée : la confirmation de la charge reste', async () => {
    await creer('gonflee');
    await ouvrirEcran(`/batteries/${await creer()}`);
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.notee);
    await appuyer(bat.liste.titre);
    await screen.findAllByLabelText(/B-07, /);
    await laisserFaire();
    expect(visible(bat.charge.notee)).toBe(true);
  });
});

describe('première charge', () => {
  const chargerUneBatterie = async () => {
    const id = await creer();
    const ecran = await ouvrirEcran(`/batteries/${id}`);
    await appuyer(stockage.marquer);
    return { id, ecran };
  };

  it('enregistrée avant le panneau ; « Autoriser les rappels » pose la question, puis planifie', async () => {
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', '1');
    const { id } = await chargerUneBatterie();
    expect(await screen.findByText(rappel['demande.titre'])).toBeTruthy();
    passer(1000);
    expect(visible(rappel['demande.texte_one'].replace('{{jours}}', '1'))).toBe(true);
    expect(await chargeDe(id)).not.toBeNull();
    expect(mockTelephone.demandes).toBe(0);
    await laisserFaire();
    mockTelephone.prevues.clear();
    await appuyer(rappel['demande.oui']);
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
    expect(mockTelephone.demandes).toBe(1);
    expect(visible(rappel['demande.titre'])).toBe(false);
  });

  it.each(['plus_tard', 'refus', 'fermee'])('%s : charge gardée, le panneau ne revient pas', async (choix) => {
    mockTelephone.accepte = false;
    const { id, ecran } = await chargerUneBatterie();
    await screen.findByText(rappel['demande.titre']);
    passer(1000);
    if (choix === 'plus_tard') await appuyer(rappel['demande.non']);
    if (choix === 'refus') await appuyer(rappel['demande.oui']);
    await laisserFaire();
    expect(await chargeDe(id)).not.toBeNull();
    await ecran.unmount();
    await chargerUneBatterie();
    await screen.findByText(bat.charge.notee);
    await laisserFaire();
    expect(visible(rappel['demande.titre'])).toBe(false);
    expect(mockTelephone.demandes).toBe(choix === 'refus' ? 1 : 0);
  });

  it.each([
    ['accordée', { granted: true }],
    ['refusée pour de bon', { canAskAgain: false }],
    ['canal coupé', { granted: true, canalCoupe: true }],
  ])('%s : pas de panneau', async (_, telephone) => {
    jest.replaceProperty(Platform, 'OS', 'android');
    Object.assign(mockTelephone, telephone);
    await chargerUneBatterie();
    await screen.findByText(bat.charge.notee);
    await laisserFaire();
    expect(visible(rappel['demande.titre'])).toBe(false);
  });

  it('rien n’est demandé au démarrage, ni en ouvrant la liste, la fiche ou le réglage', async () => {
    const id = await creer(undefined, ilYA(1));
    for (const adresse of ['/batteries', `/batteries/${id}`, '/plus/rappel']) {
      const ecran = await ouvrirEcran(adresse);
      await laisserFaire();
      await ecran.unmount();
    }
    expect(mockTelephone.demandes).toBe(0);
  });

  it.each(['a_surveiller', 'gonflee'] as const)('« État » ouvert avant la réponse du téléphone, %s : le panneau attend une autre charge', async (etat) => {
    const notifications = jest.requireMock<{ getPermissionsAsync: () => Promise<unknown> }>('expo-notifications');
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await laisserFaire();
    const reponses: ((r: unknown) => void)[] = [];
    const lent = jest.spyOn(notifications, 'getPermissionsAsync').mockImplementation(() => new Promise((r) => void reponses.push(r)));
    const repondre = async () => {
      lent.mockRestore();
      for (let n = 0; n < 4; n += 1) {
        await act(async () => reponses.splice(0).forEach((r) => r({ granted: false, canAskAgain: true })));
        await laisserFaire();
      }
    };
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.notee);
    if (etat === 'gonflee') {
      // Fiche au premier plan, état changé ailleurs : seule la base le sait.
      await donnees.depots.batteries.changerEtat(id, 'gonflee');
      await repondre();
      expect(visible(rappel['demande.titre'])).toBe(false);
      await donnees.depots.batteries.changerEtat(id, 'bonne', 'bat.etat.quitter_gonflee');
    } else {
      await appuyer(/^État, /);
      await fireEvent.press(await screen.findByRole('radio', { name: bat.etat[etat] }));
      await repondre();
      expect(visible(rappel['demande.titre'])).toBe(false);
      await appuyer('B-07');
      await laisserFaire();
      expect(visible(rappel['demande.titre'])).toBe(false);
    }
    passer(1000);
    await appuyer(stockage.marquee_stockage);
    await screen.findByText(bat.stockage.note);
    await laisserFaire();
    passer(1000);
    await appuyer(stockage.marquer);
    expect(await screen.findByText(rappel['demande.titre'])).toBeTruthy();
  });

  it.each(['demande.oui', 'demande.non'] as const)('« %s » : sans effet pendant la première seconde', async (cle) => {
    await chargerUneBatterie();
    await screen.findByText(rappel['demande.titre']);
    passer(900);
    await appuyer(rappel[cle]);
    await laisserFaire();
    expect(visible(rappel['demande.titre'])).toBe(true);
    expect(mockTelephone.demandes).toBe(0);
    passer(100);
    await appuyer(rappel[cle]);
    await laisserFaire();
    expect(visible(rappel['demande.titre'])).toBe(false);
    expect(mockTelephone.demandes).toBe(cle === 'demande.oui' ? 1 : 0);
  });

  it('la question échoue : la charge reste, l’échec est dit', async () => {
    const { id } = await chargerUneBatterie();
    await screen.findByText(rappel['demande.titre']);
    passer(1000);
    const notifications = jest.requireMock<{ requestPermissionsAsync: () => Promise<unknown> }>('expo-notifications');
    jest.spyOn(notifications, 'requestPermissionsAsync').mockRejectedValue(new Error('téléphone'));
    await appuyer(rappel['demande.oui']);
    await laisserFaire();
    await act(async () => jest.advanceTimersByTime(6100));
    expect(await screen.findByText(rappel['demande.erreur'])).toBeTruthy();
    expect(visible(rappel.erreur)).toBe(false);
    expect(await chargeDe(id)).not.toBeNull();
  });
});

describe('« Rappels coupés » dans la liste', () => {
  const ouvrirListe = async () => {
    const ecran = await lancerAppli();
    await ecran.unmount();
    await ouvrirEcran('/batteries');
    await laisserFaire();
  };

  it.each([
    ['jamais demandée', {}, true],
    ['refusée pour de bon', { canAskAgain: false }, false],
    ['accordée, canal coupé', { granted: true, canalCoupe: true }, false],
    ['jamais demandée, canal coupé', { canalCoupe: true }, true],
  ])('%s : le bouton qui convient', async (_, telephone, question) => {
    jest.replaceProperty(Platform, 'OS', 'android');
    Object.assign(mockTelephone, telephone);
    await creer(undefined, ilYA(1));
    const reglages = jest.spyOn(Linking, 'openSettings').mockClear().mockResolvedValue();
    await ouvrirListe();
    expect(await screen.findByText(rappel.refuse)).toBeTruthy();
    expect(screen.queryByRole('button', { name: question ? commun.ouvrir_reglages : rappel['demande.oui'] })).toBeNull();
    const lien = await bouton(question ? rappel['demande.oui'] : commun.ouvrir_reglages);
    expect(styleDe(lien).minHeight).toBeGreaterThanOrEqual(48);
    await fireEvent.press(lien);
    await laisserFaire();
    expect(mockTelephone.demandes).toBe(question ? 1 : 0);
    expect(reglages).toHaveBeenCalledTimes(question ? 0 : 1);
    // Autorisation donnée, canal toujours coupé : il reste les réglages.
    const canalCoupe = 'canalCoupe' in telephone;
    expect(visible(rappel.refuse)).toBe(!question || canalCoupe);
    if (question && canalCoupe) expect(await bouton(commun.ouvrir_reglages)).toBeTruthy();
  });

  it.each([
    ['aucune chargée', undefined, false, false],
    ['seule une retirée', 'retiree', true, false],
    ['à surveiller', 'a_surveiller', true, true],
    ['gonflée', 'gonflee', true, true],
  ] as const)('%s : ligne affichée, %s', async (_, etat, chargee, attendue) => {
    await creer(etat, chargee ? ilYA(1) : undefined);
    await ouvrirListe();
    expect(visible(rappel.refuse)).toBe(attendue);
  });

  it('autorisés : pas de ligne', async () => {
    mockTelephone.granted = true;
    await creer(undefined, ilYA(1));
    await ouvrirListe();
    expect(visible(rappel.refuse)).toBe(false);
  });

  it('accordés dans les réglages : au retour, la ligne disparaît et les rappels sont planifiés', async () => {
    mockTelephone.canAskAgain = false;
    await creer(undefined, ilYA(0));
    await ouvrirListe();
    await screen.findByText(rappel.refuse);
    mockTelephone.prevues.clear();
    mockTelephone.granted = true;
    await revenirDansLAppli();
    await waitFor(() => expect(visible(rappel.refuse)).toBe(false));
    await waitFor(() => expect(prevues('stockage')).toHaveLength(7));
  });

  it('autorisation illisible : « non vérifiés », puis ce que dit la lecture suivante', async () => {
    mockTelephone.autorisationIllisible = true;
    await creer(undefined, ilYA(1));
    const reglages = jest.spyOn(Linking, 'openSettings').mockClear().mockResolvedValue();
    await ouvrirListe();
    expect(await screen.findByText(rappel.inconnu)).toBeTruthy();
    expect(visible(rappel.refuse)).toBe(false);
    await appuyer(commun.ouvrir_reglages);
    expect(reglages).toHaveBeenCalledTimes(1);
    mockTelephone.autorisationIllisible = false;
    await revenirDansLAppli();
    expect(await screen.findByText(rappel.refuse)).toBeTruthy();
    expect(visible(rappel.inconnu)).toBe(false);
    // Une lecture réussie ne vaut plus après un échec.
    mockTelephone.granted = true;
    await revenirDansLAppli();
    await waitFor(() => expect(visible(rappel.refuse)).toBe(false));
    mockTelephone.autorisationIllisible = true;
    await revenirDansLAppli();
    expect(await screen.findByText(rappel.inconnu)).toBeTruthy();
  });

  it.each(['liste', 'réglage'])('autorisation en cours de lecture, %s : rien', async (ecran) => {
    const notifications = jest.requireMock<{ getPermissionsAsync: () => Promise<unknown> }>('expo-notifications');
    await creer(undefined, ilYA(1));
    const muet = jest.spyOn(notifications, 'getPermissionsAsync').mockReturnValue(new Promise(() => {}));
    // Une seule ouverture : une seconde perdrait la minuterie qui libère la file des rappels.
    await ouvrirEcran(ecran === 'liste' ? '/batteries' : '/plus/rappel');
    expect(await screen.findByText(ecran === 'liste' ? 'B-07' : rappel['reglage.heure'])).toBeTruthy();
    await laisserFaire();
    expect(visible(rappel.inconnu) || visible(rappel.refuse)).toBe(false);
    muet.mockRestore();
    await act(async () => jest.advanceTimersByTime(31_000));
    await laisserFaire();
  });

  it('autorisation illisible, aucune batterie chargée : rien dans la liste', async () => {
    mockTelephone.autorisationIllisible = true;
    await creer();
    await ouvrirListe();
    expect(visible(rappel.inconnu)).toBe(false);
  });

  it('délai non relu : « Choisir le délai », puis « Garder 2 jours » ; l’avis part des deux écrans', async () => {
    mockTelephone.granted = true;
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', 'abc');
    await creer();
    await ouvrirListe();
    const NON_RELU = rappel['reglage.illisible'].replace('{{jours}}', '2');
    const GARDER = rappel['reglage.garder'].replace('{{jours}}', '2');
    const lien = await bouton(rappel['reglage.choisir']);
    expect(styleDe(lien).minHeight).toBeGreaterThanOrEqual(48);
    await fireEvent.press(lien);
    const garder = await bouton(GARDER);
    expect(styleDe(garder).minHeight).toBeGreaterThanOrEqual(48);
    expect(await delaiEnBase()).toBe('abc');

    const panne = jest.spyOn(donnees.depots.reglages, 'ecrire').mockRejectedValue(new Error('panne'));
    await fireEvent.press(garder);
    expect(await screen.findByText(rappel['reglage.erreur_ecriture'])).toBeTruthy();
    expect(visible(NON_RELU)).toBe(true);
    expect(await delaiEnBase()).toBe('abc');
    panne.mockRestore();

    await appuyer(GARDER);
    await laisserFaire();
    expect(await delaiEnBase()).toBe('2');
    expect(visible(NON_RELU)).toBe(false);
    expect(screen.queryByRole('button', { name: GARDER })).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.batteries }));
    await laisserFaire();
    expect(screen.queryByRole('button', { name: rappel['reglage.choisir'] })).toBeNull();
  });

  it('délai non relu : dit en tête, même sans batterie chargée', async () => {
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', 'abc');
    await creer();
    await ouvrirListe();
    expect(await screen.findByText(rappel['reglage.illisible'].replace('{{jours}}', '2'))).toBeTruthy();
  });
});

describe('réglage du délai', () => {
  beforeEach(() => void (mockTelephone.granted = true));
  const moins = () => screen.getByRole('button', { name: rappel['reglage.moins.a11y'] });
  const plus = () => screen.getByRole('button', { name: rappel['reglage.plus.a11y'] });
  const attendre = (texte: string) => screen.findByText(texte);
  const NON_RELU = rappel['reglage.illisible'].replace('{{jours}}', '2');

  it('depuis Plus : 2 jours sans message, borné à 1 et à 7, retrouvé, et les rappels suivent', async () => {
    await creer(undefined, ilYA(0));
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.plus }));
    await appuyer(`${rappel.reglage}, 2 jours`);
    await attendre('2 jours');
    expect(visible(NON_RELU)).toBe(false);
    expect(visible(stockage.reglage.aide)).toBe(true);
    expect(visible(rappel['reglage.heure'])).toBe(true);
    expect(visible(fr.glossaire.tension_stockage)).toBe(true);
    expect(await delaiEnBase()).toBeNull();

    await fireEvent.press(moins());
    await attendre('1 jour');
    expect(moins()).toBeDisabled();
    for (let jours = 2; jours <= 7; jours += 1) {
      await fireEvent.press(plus());
      await attendre(`${jours} jours`);
    }
    expect(plus()).toBeDisabled();
    await fireEvent.press(moins());
    await fireEvent.press(moins());
    await attendre('5 jours');
    await laisserFaire();
    expect(await delaiEnBase()).toBe('5');
    await waitFor(() => expect(prevues('stockage')[0]?.body).toContain('depuis 5 jours'));
    await appuyer(fr.reglages.titre);
    expect(await bouton(`${rappel.reglage}, 5 jours`)).toBeTruthy();
  });

  it.each(['abc', '0', '30', '2,5', ''])('« %s » en base : 2 jours, dit, valeur gardée jusqu’au nouveau choix', async (valeur) => {
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', valeur);
    await creer(undefined, ilYA(0));
    await ouvrirEcran('/plus/rappel');
    expect(await attendre(NON_RELU)).toBeTruthy();
    expect(visible('2 jours')).toBe(true);
    await waitFor(() => expect(prevues('stockage')[0]?.body).toContain('depuis 2 jours'));
    expect(await delaiEnBase()).toBe(valeur);
    await fireEvent.press(plus());
    await attendre('3 jours');
    expect(visible(NON_RELU)).toBe(false);
    await laisserFaire();
    expect(await delaiEnBase()).toBe('3');
  });

  it('écriture en panne : l’ancien délai revient, avec le message', async () => {
    await donnees.depots.reglages.ecrire('jours_rappel_stockage', '4');
    await ouvrirEcran('/plus/rappel');
    await attendre('4 jours');
    const panne = jest.spyOn(donnees.depots.reglages, 'ecrire').mockRejectedValue(new Error('panne'));
    await fireEvent.press(plus());
    expect(await attendre(rappel['reglage.erreur_ecriture'])).toBeTruthy();
    expect(visible('4 jours')).toBe(true);
    panne.mockRestore();
    await fireEvent.press(plus());
    await attendre('5 jours');
    expect(visible(rappel['reglage.erreur_ecriture'])).toBe(false);
    await laisserFaire();
    expect(await delaiEnBase()).toBe('5');
  });

  it('rappels en échec : le délai reste, et l’échec est dit', async () => {
    await ouvrirEcran('/plus/rappel');
    await attendre('2 jours');
    await laisserFaire();
    mockTelephone.enPanne = true;
    await fireEvent.press(plus());
    expect(await attendre(rappel.erreur)).toBeTruthy();
    expect(visible('3 jours')).toBe(true);
    expect(await delaiEnBase()).toBe('3');
  });

  it('base illisible : dit, puis « Réessayer »', async () => {
    const panne = jest.spyOn(donnees.depots.reglages, 'lire').mockRejectedValue(new Error('panne'));
    await ouvrirEcran('/plus/rappel');
    expect(await attendre(rappel['reglage.erreur'])).toBeTruthy();
    panne.mockRestore();
    await appuyer(commun.reessayer);
    expect(await attendre('2 jours')).toBeTruthy();
  });

  it('police agrandie à 320 : « 2 jours » passe au-dessus des boutons, qui restent à l’écran', async () => {
    Dimensions.set({ window: { width: 320, height: 2000, scale: 2, fontScale: 2 } });
    await ouvrirEcran('/plus/rappel');
    const moins = await bouton(rappel['reglage.moins.a11y']);
    const rang = moins.parent!;
    expect(within(rang).getByRole('button', { name: rappel['reglage.plus.a11y'] })).toBeTruthy();
    expect(within(rang).queryByText(/jours/)).toBeNull();
    expect(screen.getByText(/^2\sjours$/)).toBeTruthy();
  });

  it('rappels coupés : dit ici aussi, avec le bouton', async () => {
    mockTelephone.granted = false;
    await ouvrirEcran('/plus/rappel');
    expect(await attendre(rappel.refuse)).toBeTruthy();
    await appuyer(rappel['demande.oui']);
    await waitFor(() => expect(visible(rappel.refuse)).toBe(false));
  });

  it('batteries cachées dans la version diffusée : ni ligne ni écran', async () => {
    simulerVersionDiffusee('calculateur');
    await ouvrirEcran('/plus/rappel');
    expect(screen.queryByText(rappel.reglage)).toBeNull();
    expect(screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel))).not.toContain(rappel['reglage.plus.a11y']);
  });
});
