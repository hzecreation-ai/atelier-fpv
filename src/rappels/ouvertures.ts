/** Rappel touché par le pilote : quel rappel, une seule fois, que l'appli ait été fermée ou non (BAT-5, SAV-3). */
import {
  addNotificationResponseReceivedListener,
  clearLastNotificationResponse,
  getLastNotificationResponse,
  type NotificationResponse,
} from 'expo-notifications';
import Storage from 'expo-sqlite/kv-store';

import type { TypeRappel } from '@/domaine/batteries/rappels';

import { PREFIXE_RAPPEL_BATTERIE } from './replanification';
import { PREFIXE_RAPPEL_SAUVEGARDE } from './sauvegarde';

export type TypeTouche = TypeRappel | 'sauvegarde';

/** Dernier rappel déjà ouvert : le téléphone peut le redonner à une ouverture suivante. */
export const CLE_RAPPEL_OUVERT = 'rappels.ouvert';

/** `null` : autre notification de l'appli. Le type est dans l'identifiant, comme pour la planification. */
export function typeDuRappel(id: string): TypeTouche | null {
  if (id.startsWith(PREFIXE_RAPPEL_SAUVEGARDE)) return 'sauvegarde';
  return (['stockage', 'gonflee'] as const).find((type) => id.startsWith(`${PREFIXE_RAPPEL_BATTERIE}${type}:`)) ?? null;
}

/** Un refus du téléphone n'empêche jamais l'appli de s'ouvrir. */
function tenter<T>(operation: () => T): T | undefined {
  try {
    return operation();
  } catch {
    return undefined;
  }
}

/**
 * Appelle `ouvrir` pour le rappel qui a lancé l'appli, puis pour chaque rappel touché. Rend la fonction qui arrête ce
 * suivi. `estOuvrable` : `false` si l'écran de ce rappel est caché ; il est alors laissé au téléphone.
 */
export function suivreRappelsTouches(ouvrir: (type: TypeTouche) => void, estOuvrable: (type: TypeTouche) => boolean): () => void {
  const traiter = ({ notification }: NotificationResponse) => {
    const id = notification.request.identifier;
    const type = typeDuRappel(id);
    if (!type || !estOuvrable(type)) return;
    tenter(clearLastNotificationResponse);
    tenter(() => Storage.setItemSync(CLE_RAPPEL_OUVERT, id));
    ouvrir(type);
  };
  const ecoute = tenter(() => addNotificationResponseReceivedListener(traiter));
  tenter(() => {
    const premiere = getLastNotificationResponse();
    if (premiere && premiere.notification.request.identifier !== Storage.getItemSync(CLE_RAPPEL_OUVERT)) traiter(premiere);
  });
  return () => void tenter(() => ecoute?.remove());
}
