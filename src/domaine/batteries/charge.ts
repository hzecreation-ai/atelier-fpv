/**
 * Marque « chargée » d'une batterie (BAT-3, BAT-5, réponse 4 du PO au ticket 010).
 */
import type { Cycle, EvenementBatterie } from '../modele/batterie';

/**
 * Valeur de `chargee_depuis` déduite de l'historique : date du dernier marquage si c'est
 * « chargée » et si aucun cycle non annulé n'est daté après ; sinon `null`.
 *
 * À recalculer après chaque « +1 », « -1 » ou marquage. « +1 » retire ainsi la marque et « -1 »
 * la remet avec sa date d'origine, à condition que « +1 » n'écrive pas d'événement `stockage`.
 *
 * `evenements` est attendu du plus ancien au plus récent : à date égale, le dernier l'emporte.
 * Une date illisible est ignorée.
 */
export function chargeeDepuis(
  evenements: readonly EvenementBatterie[],
  cycles: readonly Cycle[],
  batterieId: string,
): string | null {
  let dernier: EvenementBatterie | null = null;
  for (const evenement of evenements) {
    if (evenement.batterie_id !== batterieId || evenement.type === 'etat') continue;
    const instant = Date.parse(evenement.date);
    if (Number.isNaN(instant)) continue;
    if (dernier === null || instant >= Date.parse(dernier.date)) dernier = evenement;
  }
  if (dernier === null || dernier.type !== 'chargee') return null;

  const charge = Date.parse(dernier.date);
  const videeDepuis = cycles.some(
    (cycle) =>
      cycle.batterie_id === batterieId && cycle.annule === 0 && Date.parse(cycle.date) > charge,
  );
  return videeDepuis ? null : dernier.date;
}
