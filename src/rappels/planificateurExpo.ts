import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  getAllScheduledNotificationsAsync,
  getPermissionsAsync,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { i18n } from '@/i18n';

import type { Planificateur } from './planificateur';

/** Canal Android des rappels de batteries, stockage et gonflées. Ne jamais changer : le choix du pilote y est attaché. */
export const CANAL_RAPPELS = 'rappels-batteries';

/**
 * Crée le canal, ou remet son nom à jour, et dit si le pilote l'a coupé. Un canal existant garde le
 * réglage du pilote. Il est créé même sans autorisation : sur Android 13 et plus, la demande
 * d'autorisation (ticket 027) ne s'affiche que si un canal existe.
 */
async function canalCoupe(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const canal = await setNotificationChannelAsync(CANAL_RAPPELS, {
    name: i18n.t('bat.rappel.canal'),
    importance: AndroidImportance.HIGH,
  });
  return canal?.importance === AndroidImportance.NONE;
}

/** Adaptateur expo-notifications : notifications locales seulement (ADR 0008), aucune fonction « push ». */
export const planificateurExpo: Planificateur = {
  async estAutorise() {
    const coupe = await canalCoupe();
    const { granted, ios } = await getPermissionsAsync();
    if (coupe) return false;
    return granted || ios?.status === IosAuthorizationStatus.PROVISIONAL;
  },
  lister: async () => (await getAllScheduledNotificationsAsync()).map(({ identifier }) => identifier),
  annuler: (id) => cancelScheduledNotificationAsync(id),
  async planifier({ id, titre, corps, moment }) {
    await scheduleNotificationAsync({
      identifier: id,
      content: { title: titre, body: corps },
      trigger: { type: SchedulableTriggerInputTypes.DATE, date: moment, channelId: CANAL_RAPPELS },
    });
  },
};
