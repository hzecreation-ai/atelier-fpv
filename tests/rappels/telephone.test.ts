/** Adaptateur expo-notifications et suivi des ouvertures : seuls les modules natifs sont remplacés. */
import * as Notifications from 'expo-notifications';
import { AppState, type AppStateStatus } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { suivreOuvertures } from '@/rappels';
import { planificateurExpo } from '@/rappels/planificateurExpo';

import { creerDepotsDeTest } from '../baseSqlJs';

jest.mock('expo-notifications', () => ({
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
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
    await planificateurExpo.planifier({ id: 'a', titre: 'T', corps: 'C', moment });
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'a',
      content: { title: 'T', body: 'C' },
      trigger: { type: 'date', date: moment },
    });
    jest
      .mocked(Notifications.getAllScheduledNotificationsAsync)
      .mockResolvedValueOnce([{ identifier: 'a' }] as Notifications.NotificationRequest[]);
    expect(await planificateurExpo.lister()).toEqual(['a']);
    await planificateurExpo.annuler('a');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('a');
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
