/** Marquer plusieurs batteries d'un coup (BAT-5, D30). */
import type { Batterie } from '../modele/batterie';
import { estProposable } from './etats';
import { batteriesAProposer } from './planche';

export const SENS_LOT = ['charger', 'stocker'] as const;
/** `charger` : noter chargées celles qui ne le sont pas ; `stocker` : en stockage, celles qui le sont. */
export type SensLot = (typeof SENS_LOT)[number];

/** Jamais une gonflée ni une retirée : elles ne se remettent pas sur un chargeur. Une déjà chargée garde sa date, donc son rappel. */
export const estAMarquer = ({ etat, chargee_depuis }: Pick<Batterie, 'etat' | 'chargee_depuis'>, sens: SensLot) =>
  estProposable(etat) && (chargee_depuis === null) === (sens === 'charger');

/** Batteries à cocher, rangées par numéro. `masquees` : gonflées et retirées, l'écran doit le dire. */
export function batteriesAMarquer<T extends Pick<Batterie, 'etat' | 'numero' | 'chargee_depuis'>>(batteries: readonly T[], sens: SensLot) {
  const { proposees, masquees } = batteriesAProposer(batteries);
  return { proposees: proposees.filter((batterie) => estAMarquer(batterie, sens)), masquees };
}
