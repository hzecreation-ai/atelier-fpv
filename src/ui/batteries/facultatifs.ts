/** Durée et tension notées après un cycle (BAT-3), sans affichage : le texte tapé est lu et contrôlé ici. */
import type { DetailsCycle } from '@/donnees/depots/cycles';
import { TENSION_REPOS_ELEMENT_MAX_V } from '@/domaine/parametres';

import { lireNombre } from '../nombres';
import { LIMITES, vide } from '../pieces/saisie';

export interface SaisieFacultative {
  minutes: string;
  secondes: string;
  tension: string;
}
export const SAISIE_VIDE: SaisieFacultative = { minutes: '', secondes: '', tension: '' };

export type ChampFacultatif = 'duree' | 'tension';
type CleErreur = 'bat.fiche.duree.erreur' | 'bat.fiche.tension_repos.erreur' | 'perso.valeur.invalide' | 'perso.valeur.hors_limites';

export interface ControleFacultatif {
  /** Seulement ce qui est valable, `null` pour un champ vidé : le reste ne touche pas à ce qui est enregistré. */
  details: DetailsCycle;
  erreurs: Partial<Record<ChampFacultatif, CleErreur>>;
}

function lireDuree(minutes: string, secondes: string): { valeur: number | null } | { erreur: CleErreur } {
  if (vide(minutes) && vide(secondes)) return { valeur: null };
  const [min, s] = [minutes, secondes].map((texte) => (vide(texte) ? 0 : lireNombre(texte)));
  if (min === null || s === null || !Number.isInteger(min) || !Number.isInteger(s) || s > 59) return { erreur: 'bat.fiche.duree.erreur' };
  const valeur = min * 60 + s;
  if (valeur === 0) return { erreur: 'bat.fiche.duree.erreur' };
  return valeur > LIMITES.max ? { erreur: 'perso.valeur.hors_limites' } : { valeur };
}

/** En millivolts. Une tension de toute la batterie est refusée, jamais divisée : l'appli devinerait. */
function lireTension(texte: string): { valeur: number | null } | { erreur: CleErreur } {
  if (vide(texte)) return { valeur: null };
  const volts = lireNombre(texte);
  if (volts === null) return { erreur: 'perso.valeur.invalide' };
  if (volts > TENSION_REPOS_ELEMENT_MAX_V) return { erreur: 'bat.fiche.tension_repos.erreur' };
  const valeur = Math.round(volts * 1000);
  return valeur > 0 ? { valeur } : { erreur: 'perso.valeur.invalide' };
}

export function controlerFacultatifs({ minutes, secondes, tension }: SaisieFacultative): ControleFacultatif {
  const duree = lireDuree(minutes, secondes);
  const repos = lireTension(tension);
  return {
    details: {
      ...('valeur' in duree && { duree_vol_s: duree.valeur }),
      ...('valeur' in repos && { tension_repos_mv_par_element: repos.valeur }),
    },
    erreurs: {
      ...('erreur' in duree && { duree: duree.erreur }),
      ...('erreur' in repos && { tension: repos.erreur }),
    },
  };
}
