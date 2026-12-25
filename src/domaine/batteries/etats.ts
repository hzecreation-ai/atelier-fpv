/**
 * Règles liées à l'état d'une batterie (BAT-4).
 */
import type { Batterie, EtatBatterie } from '../modele/batterie';

/**
 * Vrai si la batterie peut figurer dans les choix par défaut. La liste donne les états admis,
 * pour qu'un état inconnu (fichier importé abîmé) soit écarté et non proposé.
 */
export function estProposable(etat: EtatBatterie): boolean {
  return etat === 'bonne' || etat === 'a_surveiller';
}

export function batteriesProposees<T extends Pick<Batterie, 'etat'>>(batteries: readonly T[]): T[] {
  return batteries.filter((batterie) => estProposable(batterie.etat));
}

export type CleBadgeEtat = 'bat.etat.gonflee.badge' | 'bat.etat.retiree.badge';

/** Clé du badge de mise en évidence ; `null` si la batterie n'a pas à être mise en évidence. */
export function badgeEtat(etat: EtatBatterie): CleBadgeEtat | null {
  switch (etat) {
    case 'gonflee':
      return 'bat.etat.gonflee.badge';
    case 'retiree':
      return 'bat.etat.retiree.badge';
    default:
      return null;
  }
}
