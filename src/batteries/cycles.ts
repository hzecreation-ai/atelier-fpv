/** « +1 cycle », « -1 » et « Annuler », avec ce que l'écran doit en dire (BAT-3). */
import type { Depots } from '@/donnees/depots';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ErreurLigneIllisible } from '@/donnees/tables';
import type { Batterie } from '@/domaine/modele/batterie';

type DepotsCycles = Pick<Depots, 'batteries' | 'cycles'>;

/** `null` : batterie supprimée, ou état illisible. */
export async function relire({ batteries }: Pick<Depots, 'batteries'>, id: string): Promise<Batterie | null> {
  try {
    return await batteries.lire(id);
  } catch (erreur) {
    if (erreur instanceof ErreurLigneIllisible) return null;
    throw erreur;
  }
}

export interface CycleNote {
  id: string;
  /** Rang du cycle : nombre de cycles après lui. */
  n: number;
  /** Elle était marquée chargée, et ne l'est plus. */
  dechargee: boolean;
}

/**
 * Note un cycle sur la batterie affichée. `null` : rien n'est noté, car son état en base n'est plus celui de
 * l'écran. Le pilote doit d'abord voir l'avertissement d'une gonflée.
 */
export async function noterCycle(depots: DepotsCycles, affichee: BatterieAvecCycles): Promise<CycleNote | null> {
  const avant = await relire(depots, affichee.id);
  if (avant?.etat !== affichee.etat) return null;
  const { id } = await depots.cycles.ajouter(affichee.id);
  // Le cycle est noté : un échec du comptage ne doit pas faire croire le contraire.
  const n = await depots.cycles.compter(affichee.id).catch(() => affichee.nombre_cycles + 1);
  return { id, n, dechargee: avant.chargee_depuis !== null };
}

/** Retire ce cycle, ou le dernier. Rend `true` si la batterie est de nouveau marquée chargée. */
export async function retirerCycle(depots: DepotsCycles, batterieId: string, cycleId?: string): Promise<boolean> {
  const avant = await relire(depots, batterieId);
  await (cycleId === undefined ? depots.cycles.annulerDernier(batterieId) : depots.cycles.annuler(cycleId));
  const apres = await relire(depots, batterieId).catch(() => null);
  return avant?.chargee_depuis === null && apres !== null && apres.chargee_depuis !== null;
}
