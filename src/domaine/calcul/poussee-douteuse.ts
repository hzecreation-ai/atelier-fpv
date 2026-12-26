import { pieceDuRole, type BuildResolu } from '../modele/build';
import { NOMBRE_MOTEURS, POUSSEE_DOUTEUSE } from '../parametres';

import { sansBruit } from './nombres';
import { poidsTotal } from './poids';
import { pousseeMax } from './poussee';

/**
 * Vrai si une poussée saisie pour UN moteur paraît trop élevée pour ce build, comme le total des quatre.
 * Ne bloque rien et ne change aucun calcul (PO, 2026-12-25).
 */
export function estPousseeDouteuse(build: BuildResolu, saisie_g: number): boolean {
  const total_g = NOMBRE_MOTEURS * saisie_g;
  const s = pieceDuRole(build, 'batterie')?.caracteristiques.s;
  const tableau = pousseeMax(pieceDuRole(build, 'moteur'), pieceDuRole(build, 'helice'), s);
  if (tableau.valeur !== undefined) return total_g > sansBruit(POUSSEE_DOUTEUSE.fois_tableau * tableau.valeur);
  const poids_g = poidsTotal(build).avecBatterie.valeur;
  return (
    saisie_g > POUSSEE_DOUTEUSE.sans_tableau_g ||
    (poids_g !== undefined && sansBruit(total_g / poids_g) > POUSSEE_DOUTEUSE.rapport_max)
  );
}
