/**
 * Liste « Mes batteries » (BAT-4, BAT-7) : ordre des lignes et durée de charge à afficher.
 */
import type { Batterie, EtatBatterie } from '../modele/batterie';
import { JOURS_CHARGE_AFFICHES_MAX } from '../parametres';
import type { Fuseau } from './fuseau';

export const TRIS_BATTERIES = ['etat', 'cycles', 'achat'] as const;
export type TriBatteries = (typeof TRIS_BATTERIES)[number];

/** Ce qui demande une action passe en premier. */
const RANG_ETAT: Readonly<Record<EtatBatterie, number>> = { gonflee: 0, a_surveiller: 1, bonne: 2, retiree: 3 };

type BatterieATrier = Pick<Batterie, 'etat' | 'date_achat'> & { nombre_cycles: number };

const plusDeCycles = (a: BatterieATrier, b: BatterieATrier) => b.nombre_cycles - a.nombre_cycles;

/** Dates AAAA-MM-JJ : l'ordre du texte est celui du calendrier. */
function plusAncienne({ date_achat: a }: BatterieATrier, { date_achat: b }: BatterieATrier): number {
  if (!a || !b) return Number(!a) - Number(!b);
  return a < b ? -1 : Number(a > b);
}

const COMPARER: Readonly<Record<TriBatteries, (a: BatterieATrier, b: BatterieATrier) => number>> = {
  etat: (a, b) => RANG_ETAT[a.etat] - RANG_ETAT[b.etat] || plusDeCycles(a, b),
  cycles: plusDeCycles,
  achat: plusAncienne,
};

/**
 * À égalité, l'ordre reçu est gardé. Les batteries à l'état illisible n'entrent pas dans ce tri :
 * l'écran les met en tête, quel qu'il soit.
 */
export function trierBatteries<T extends BatterieATrier>(batteries: readonly T[], tri: TriBatteries): T[] {
  return [...batteries].sort(COMPARER[tri]);
}

/**
 * Durée de charge à afficher, en jours du calendrier du téléphone (0 = aujourd'hui).
 * `null` : pas chargée. `jours` à `null` : chargée, mais sa date est illisible, à venir ou trop
 * ancienne pour être crue ; aucune durée ne doit alors être citée.
 */
export function dureeDeCharge(
  chargee_depuis: string | null,
  maintenant: Date,
  fuseau: Fuseau,
): { jours: number | null } | null {
  if (chargee_depuis === null) return null;
  const charge_ms = Date.parse(chargee_depuis);
  if (Number.isNaN(charge_ms)) return { jours: null };
  const jours = fuseau.versLocal(maintenant.getTime()).jour - fuseau.versLocal(charge_ms).jour;
  return { jours: jours >= 0 && jours <= JOURS_CHARGE_AFFICHES_MAX ? jours : null };
}
