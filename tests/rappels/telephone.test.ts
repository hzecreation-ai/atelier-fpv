/** Adaptateur expo-notifications et suivi des ouvertures : seuls les modules natifs sont remplacés. */
import * as Notifications from 'expo-notifications';
import { AppState, Platform, type AppStateStatus } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { replanifierRappels, suivreOuvertures } from '@/rappels';
import { lireAutorisation } from '@/rappels/autorisation';
import { CANAL_RAPPELS, CANAL_SAUVEGARDE, planificateurExpo, planificateurSauvegarde } from '@/rappels/planificateurExpo';

import { creerDepotsDeTest } from '../baseSqlJs';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  setNotificationChannelAsync: jest.fn(),
}));
jest.mock('@/donnees/ouverture', () => ({ ouvrirDonnees: jest.fn() }));

const permission = (reponse: object) =>
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue(reponse as Notifications.NotificationPermissionsStatus);
const laisserFinir = () => new Promise((suite) => setTimeout(suite, 50));

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.restoreAllMocks());

describe('planificateurExpo', () => {
  it.each([
    [{ granted: true }, true],
    [{ granted: false }, false],
    [{ granted: false, ios: { status: 3 } }, true],
    [{ granted: false, ios: { status: 1 } }, false],
  ])('autorisation %j : %s', async (reponse, attendu) => {
    permission(reponse);
    expect(await planificateurExpo.estAutorise()).toBe(attendu);
  });

  it('planifie à une date précise, liste et annule par identifiant', async () => {
    const moment = new Date('2026-01-03T18:00:00Z');
    await planificateurExpo.planifier({ id: 'a', titre: 'T', corps: 'C', moment, batteries: ['b1', 'b2'] });
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'a',
      content: { title: 'T', body: 'C', data: { batteries: ['b1', 'b2'] } },
      trigger: { type: 'date', date: moment, channelId: CANAL_RAPPELS },
    });
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockResolvedValueOnce([{ identifier: 'a', content: { data: { batteries: ['b1', 'b2'] } } }] as unknown as Notifications.NotificationRequest[]);
    expect(await planificateurExpo.lister()).toEqual([{ id: 'a', batteries: ['b1', 'b2'] }]);
    await planificateurExpo.annuler('a');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('a');
  });

  it('rappel quotidien : répété à l’heure du téléphone, sans date (BUG-040)', async () => {
    const moment = new Date('2026-01-03T18:00:00Z');
    await planificateurExpo.planifier({ id: 'g', titre: 'T', corps: 'C', moment, heureQuotidienne: 18, batteries: ['b1'] });
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'g',
      content: { title: 'T', body: 'C', data: { batteries: ['b1'] } },
      trigger: { type: 'daily', hour: 18, minute: 0, channelId: CANAL_RAPPELS },
    });
  });
});

it.each([
  [undefined],
  [{}],
  [{ data: null }],
  [{ data: {} }],
  [{ data: { batteries: [] } }],
  [{ data: { batteries: 'b1' } }],
  [{ data: { batteries: { 0: 'b1' } } }],
  [{ data: { batteries: ['b1', 2] } }],
  [{ data: { batteries: ['b1', ''] } }],
])('contenu %j : notification sans liste, jamais « aucune batterie » (052)', async (content) => {
  jest
    .mocked(Notifications.getAllScheduledNotificationsAsync)
    .mockResolvedValueOnce([{ identifier: 'a', content }] as unknown as Notifications.NotificationRequest[]);
  expect(await planificateurExpo.lister()).toEqual([{ id: 'a', batteries: null }]);
});

it('rappel de sauvegarde (032) : son canal, sans donnée ajoutée', async () => {
  const moment = new Date('2026-01-03T18:00:00Z');
  await planificateurSauvegarde.planifier({ id: 's', titre: 'T', corps: 'C', moment });
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
    identifier: 's',
    content: { title: 'T', body: 'C' },
    trigger: { type: 'date', date: moment, channelId: CANAL_SAUVEGARDE },
  });
});

describe('canal Android', () => {
  const canal = (importance: number | null) =>
    jest
      .mocked(Notifications.setNotificationChannelAsync)
      .mockResolvedValue(importance === null ? null : ({ importance } as Notifications.NotificationChannel));
  beforeEach(() => void jest.replaceProperty(Platform, 'OS', 'android'));

  it('un canal par sorte de rappel : couper l’un ne coupe pas l’autre (032)', async () => {
    permission({ granted: true, canAskAgain: true });
    jest
      .mocked(Notifications.setNotificationChannelAsync)
      .mockImplementation(async (id) => ({ importance: id === CANAL_RAPPELS ? 2 : 6 }) as Notifications.NotificationChannel);
    expect(await lireAutorisation()).toBe('bloquee');
    expect(await lireAutorisation('sauvegarde')).toBe('accordee');
    expect(Notifications.setNotificationChannelAsync).toHaveBeenLastCalledWith(CANAL_SAUVEGARDE, { name: 'Rappel de sauvegarde', importance: 6 });
  });

  it.each([
    ['ouvert', 6, true, true],
    ['baissé par le pilote', 4, true, true],
    ['coupé seul', 2, true, false],
    ['ouvert, appli non autorisée', 6, false, false],
    ['absent (Android 7)', null, true, true],
  ])('canal %s', async (_, importance, granted, attendu) => {
    canal(importance);
    permission({ granted });
    expect(await planificateurExpo.estAutorise()).toBe(attendu);
  });

  it('porte le nom fixé par le PO et existe avant toute planification, même sans autorisation', async () => {
    const { depots } = await creerDepotsDeTest();
    const { id } = await depots.batteries.creer({ code: 'ABCDEFGH', numero: 'B-001', s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id);
    jest.mocked(ouvrirDonnees).mockResolvedValue(depots);
    canal(6);
    permission({ granted: false });
    await replanifierRappels();
    const creer = jest.mocked(Notifications.setNotificationChannelAsync);
    expect(creer.mock.calls).toEqual([[CANAL_RAPPELS, { name: 'Rappels batteries', importance: 6 }]]);

    const planifier = jest.mocked(Notifications.scheduleNotificationAsync);
    expect(planifier).toHaveBeenCalledTimes(7);
    expect(creer.mock.invocationCallOrder[0]).toBeLessThan(planifier.mock.invocationCallOrder[0]);
  });

  it('coupé après coup : un rappel devenu inutile est annulé et l’appelant le sait', async () => {
    const { depots } = await creerDepotsDeTest();
    jest.mocked(ouvrirDonnees).mockResolvedValue(depots);
    canal(2);
    permission({ granted: true });
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockResolvedValueOnce([{ identifier: 'rappel-batterie:x' }] as Notifications.NotificationRequest[]);
    expect(await replanifierRappels()).toEqual({ autorise: false, planifies: 0, illisibles: [] });
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('rappel-batterie:x');
  });

  it('coupé seul puis rétabli : les sept rappels sont toujours là, les autres notifications aussi', async () => {
    const enAttente = new Set(['rappel-sauvegarde:x']);
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockImplementation(async () => [...enAttente].map((identifier) => ({ identifier }) as Notifications.NotificationRequest));
    jest.mocked(Notifications.cancelScheduledNotificationAsync).mockImplementation(async (id) => void enAttente.delete(id));
    jest.mocked(Notifications.scheduleNotificationAsync).mockImplementation(async ({ identifier }) => {
      enAttente.add(identifier!);
      return identifier!;
    });
    const { depots } = await creerDepotsDeTest();
    const { id } = await depots.batteries.creer({ code: 'ABCDEFGH', numero: 'B-001', s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id);
    jest.mocked(ouvrirDonnees).mockResolvedValue(depots);
    permission({ granted: true });

    const tailles: number[] = [];
    for (const importance of [6, 2, 4]) {
      canal(importance);
      await replanifierRappels();
      tailles.push(enAttente.size);
    }
    expect(tailles).toEqual([8, 8, 8]);
    expect(enAttente.has('rappel-sauvegarde:x')).toBe(true);
  });

  it('création du canal refusée : autorisation non vérifiée, les rappels sont tenus à jour quand même (052)', async () => {
    const { depots } = await creerDepotsDeTest();
    jest.mocked(ouvrirDonnees).mockResolvedValue(depots);
    jest.mocked(Notifications.setNotificationChannelAsync).mockRejectedValue(new Error('canal refusé'));
    permission({ granted: true });
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockResolvedValue([{ identifier: 'rappel-batterie:x' }] as Notifications.NotificationRequest[]);
    expect(await replanifierRappels()).toEqual({ autorise: null, planifies: 0, illisibles: [] });
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('rappel-batterie:x');
  });

  it('iPhone : aucun canal', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    permission({ granted: true });
    expect(await planificateurExpo.estAutorise()).toBe(true);
    expect(Notifications.setNotificationChannelAsync).not.toHaveBeenCalled();
  });
});

describe('suivreOuvertures', () => {
  it('replanifie au lancement et à chaque retour au premier plan, sans demander l’autorisation', async () => {
    const { depots } = await creerDepotsDeTest();
    jest.mocked(ouvrirDonnees).mockResolvedValue(depots);
    permission({ granted: false });
    let changer: (etat: AppStateStatus) => void = () => {};
    const remove = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, ecouteur) => {
      changer = ecouteur;
      return { remove } as unknown as ReturnType<typeof AppState.addEventListener>;
    });

    const arreter = suivreOuvertures();
    await laisserFinir();
    expect(ouvrirDonnees).toHaveBeenCalledTimes(1);
    changer('background');
    await laisserFinir();
    expect(ouvrirDonnees).toHaveBeenCalledTimes(1);
    changer('active');
    await laisserFinir();
    expect(ouvrirDonnees).toHaveBeenCalledTimes(2);
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
    arreter();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('un échec ne remonte pas jusqu’à l’appli', async () => {
    jest.mocked(ouvrirDonnees).mockRejectedValue(new Error('disque plein'));
    const arreter = suivreOuvertures();
    await laisserFinir();
    expect(ouvrirDonnees).toHaveBeenCalledTimes(1);
    arreter();
  });
});
