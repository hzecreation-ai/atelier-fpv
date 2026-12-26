/** « Marquer chargée » et « Marquer en stockage » de la fiche (BAT-5). */
import type { Depots } from '@/donnees/depots';
import type { Batterie } from '@/domaine/modele/batterie';
import { estProposable } from '@/domaine/batteries/etats';

import { relire } from './cycles';

export type ChargeNotee = 'chargee' | 'stockage';

/**
 * Inverse la charge affichée. `null` : rien n'est noté, car la base ne dit plus la même chose que l'écran. Une
 * gonflée ne se marque pas, et marquer une seconde fois repousserait la date de charge, donc le rappel.
 */
export async function noterCharge(
  depots: Pick<Depots, 'batteries'>,
  affichee: Pick<Batterie, 'id' | 'etat' | 'chargee_depuis'>,
): Promise<ChargeNotee | null> {
  const actuelle = await relire(depots, affichee.id);
  if (actuelle === null || !estProposable(actuelle.etat) || actuelle.etat !== affichee.etat) return null;
  const chargee = affichee.chargee_depuis !== null;
  if ((actuelle.chargee_depuis !== null) !== chargee) return null;
  await (chargee ? depots.batteries.marquerEnStockage(affichee.id) : depots.batteries.marquerChargee(affichee.id));
  return chargee ? 'stockage' : 'chargee';
}
