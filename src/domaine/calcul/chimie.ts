import { CHIMIES_BATTERIE, type ChimieBatterie } from '../modele/batterie';
import { type BuildResolu, pieceDuRole } from '../modele/build';
import { TENSIONS_ELEMENT_V } from '../parametres';

/** Type de la batterie du build ; `undefined` s'il est absent ou inconnu de l'appli (données du pilote, import). */
export function chimieDuBuild(build: BuildResolu): ChimieBatterie | undefined {
  const lue: unknown = pieceDuRole(build, 'batterie')?.caracteristiques.chimie;
  return CHIMIES_BATTERIE.find((chimie) => chimie === lue);
}

/** Tensions d'un élément. Type inconnu : les valeurs d'une lipo, comme avant le ticket 041-14b. */
export const tensionsElement = (chimie: ChimieBatterie | undefined) => TENSIONS_ELEMENT_V[chimie ?? 'lipo'];
