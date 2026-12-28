/** Autorisation des notifications (ticket 031d) : seuls les modules natifs sont remplacés. */
import * as Notifications from 'expo-notifications';

import { demanderAutorisation, lireAutorisation } from '@/rappels/autorisation';
import { planificateurExpo } from '@/rappels/planificateurExpo';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(async () => ({})),
}));

const etat = (rappelsPossibles: boolean, granted: boolean, canAskAgain: boolean) => {
  jest.spyOn(planificateurExpo, 'estAutorise').mockResolvedValue(rappelsPossibles);
  jest
    .mocked(Notifications.getPermissionsAsync)
    .mockResolvedValue({ granted, canAskAgain } as Notifications.NotificationPermissionsStatus);
};

it.each([
  ['accordée', true, true, true, 'accordee'],
  ['jamais demandée', false, false, true, 'a_demander'],
  ['refusée, la question n’est plus posée', false, false, false, 'bloquee'],
  ['accordée, mais canal coupé : la redemander ne servirait à rien', false, true, true, 'bloquee'],
] as const)('%s', async (_, possibles, granted, canAskAgain, attendu) => {
  etat(possibles, granted, canAskAgain);
  expect(await lireAutorisation()).toBe(attendu);
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
});

it('demande, sans mêler un échec de relecture à celui de la question', async () => {
  jest.spyOn(planificateurExpo, 'estAutorise').mockRejectedValue(new Error('téléphone'));
  await demanderAutorisation();
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
});
