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

import type { NotificationAPlanifier, Planificateur } from './planificateur';

/** Canal Android des rappels de batteries, stockage et gonflées. Ne jamais changer : le choix du pilote y est attaché. */
export const CANAL_RAPPELS = 'rappels-batteries';

/** Canal du rappel de sauvegarde : le pilote peut couper l'un sans l'autre (PO, ticket 027). Même règle. */
export const CANAL_SAUVEGARDE = 'rappel-sauvegarde';

/** Nom de chaque canal dans les réglages du téléphone. */
const NOMS = { [CANAL_RAPPELS]: 'bat.rappel.canal', [CANAL_SAUVEGARDE]: 'sauvegarde.rappel.titre' } as const;
type Canal = keyof typeof NOMS;

export type SansBatteries = Omit<NotificationAPlanifier, 'batteries'>;

/**
 * Crée le canal, ou remet son nom à jour, et dit si le pilote l'a coupé. Un canal existant garde le
 * réglage du pilote. Il est créé même sans autorisation : sur Android 13 et plus, la demande
 * d'autorisation (ticket 027) ne s'affiche que si un canal existe.
 */
async function canalCoupe(id: Canal): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const canal = await setNotificationChannelAsync(id, {
    name: i18n.t(NOMS[id]),
    importance: AndroidImportance.HIGH,
  });
  return canal?.importance === AndroidImportance.NONE;
}

/** Liste gardée dans la notification ; `null` si le téléphone rend autre chose que ce qui y a été mis. */
function lireBatteries(data: Record<string, unknown> | null | undefined): string[] | null {
  const liste = data?.batteries;
  if (!Array.isArray(liste) || liste.length === 0) return null;
  return liste.every((id) => typeof id === 'string' && id !== '') ? liste : null;
}

/** Adaptateur expo-notifications : notifications locales seulement (ADR 0008), aucune fonction « push ». */
const creerPlanificateur = (canal: Canal): Planificateur<SansBatteries & Partial<NotificationAPlanifier>> => ({
  async estAutorise() {
    const coupe = await canalCoupe(canal);
    const { granted, ios } = await getPermissionsAsync();
    if (coupe) return false;
    return granted || ios?.status === IosAuthorizationStatus.PROVISIONAL;
  },
  lister: async () =>
    (await getAllScheduledNotificationsAsync()).map(({ identifier, content }) => ({
      id: identifier,
      batteries: lireBatteries(content?.data),
    })),
  annuler: (id) => cancelScheduledNotificationAsync(id),
  async planifier({ id, titre, corps, moment, heureQuotidienne = null, batteries }) {
    await scheduleNotificationAsync({
      identifier: id,
      content: { title: titre, body: corps, ...(batteries && { data: { batteries: [...batteries] } }) },
      trigger:
        heureQuotidienne === null
          ? { type: SchedulableTriggerInputTypes.DATE, date: moment, channelId: canal }
          : { type: SchedulableTriggerInputTypes.DAILY, hour: heureQuotidienne, minute: 0, channelId: canal },
    });
  },
});

export const planificateurExpo: Planificateur = creerPlanificateur(CANAL_RAPPELS);
export const planificateurSauvegarde: Planificateur<SansBatteries> = creerPlanificateur(CANAL_SAUVEGARDE);
