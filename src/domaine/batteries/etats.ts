/**
 * Règles liées à l'état d'une batterie (BAT-4).
 */
import type { Batterie, EtatBatterie, EvenementBatterie } from '../modele/batterie';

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

export type CleConfirmationEtat = 'bat.etat.quitter_gonflee' | 'bat.etat.a_ete_gonflee';

/**
 * Question à poser avant d'enregistrer `choisi`, ou `null`. Rendre « bonne » ou « à surveiller » une batterie
 * qui est ou a été notée gonflée effacerait l'avertissement : il faut le confirmer.
 * `actuel` à `null` : état illisible. `historique` : événements de la batterie.
 */
export function confirmationEtat(
  actuel: EtatBatterie | null,
  choisi: EtatBatterie,
  historique: readonly Pick<EvenementBatterie, 'type' | 'valeur'>[],
): CleConfirmationEtat | null {
  if (!estProposable(choisi)) return null;
  if (actuel === 'gonflee') return 'bat.etat.quitter_gonflee';
  if (actuel !== null && estProposable(actuel)) return null;
  return historique.some(({ type, valeur }) => type === 'etat' && valeur === 'gonflee') ? 'bat.etat.a_ete_gonflee' : null;
}
