import {
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
} from 'expo-notifications';

import type { Planificateur } from './planificateur';

/** Adaptateur expo-notifications : notifications locales seulement (ADR 0008), aucune fonction « push ». */
export const planificateurExpo: Planificateur = {
  async estAutorise() {
    const { granted, ios } = await getPermissionsAsync();
    return granted || ios?.status === IosAuthorizationStatus.PROVISIONAL;
  },
  lister: async () => (await getAllScheduledNotificationsAsync()).map(({ identifier }) => identifier),
  annuler: (id) => cancelScheduledNotificationAsync(id),
  async planifier({ id, titre, corps, moment }) {
    await scheduleNotificationAsync({
      identifier: id,
      content: { title: titre, body: corps },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: moment },
    });
  },
};
