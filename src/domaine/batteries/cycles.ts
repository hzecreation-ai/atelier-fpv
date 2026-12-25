/**
 * Cycles d'une batterie (BAT-3, D13) : « +1 » ajoute un cycle, « -1 » annule le dernier
 * sans rien effacer (architecture §4).
 */
import type { Cycle } from '../modele/batterie';

function cyclesComptes(cycles: readonly Cycle[], batterieId: string): Cycle[] {
  return cycles.filter((cycle) => cycle.batterie_id === batterieId && cycle.annule === 0);
}

export function compterCycles(cycles: readonly Cycle[], batterieId: string): number {
  return cyclesComptes(cycles, batterieId).length;
}

/** Une date illisible est classée la plus ancienne, pour ne jamais masquer un cycle bien daté. */
function instantCycle(cycle: Cycle): number {
  const instant = Date.parse(cycle.date);
  return Number.isNaN(instant) ? -Infinity : instant;
}

/**
 * Dernier cycle non annulé, celui que « -1 » doit annuler ; `null` s'il n'y en a pas.
 * À date égale, le dernier de la liste l'emporte (ordre d'enregistrement).
 */
export function dernierCycle(cycles: readonly Cycle[], batterieId: string): Cycle | null {
  return cyclesComptes(cycles, batterieId).reduce<Cycle | null>(
    (dernier, cycle) =>
      dernier === null || instantCycle(cycle) >= instantCycle(dernier) ? cycle : dernier,
    null,
  );
}

/** Rend une nouvelle liste où le dernier cycle compté est annulé (liste inchangée s'il n'y en a pas). */
export function annulerDernierCycle(cycles: readonly Cycle[], batterieId: string): Cycle[] {
  const dernier = dernierCycle(cycles, batterieId);
  return cycles.map((cycle) => (cycle === dernier ? { ...cycle, annule: 1 } : cycle));
}
