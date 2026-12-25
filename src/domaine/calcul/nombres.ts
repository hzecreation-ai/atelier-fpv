/** Petits outils numériques communs aux calculs. */

/** Vrai pour un nombre fini strictement positif : un poids ou une poussée de 0 n'est pas une donnée. */
export function estPositif(valeur: number | null | undefined): valeur is number {
  return typeof valeur === 'number' && Number.isFinite(valeur) && valeur > 0;
}

/**
 * Efface le bruit des nombres décimaux (0,1 + 0,2 = 0,30000000000000004), qui ferait
 * basculer un résultat d'un côté ou de l'autre d'un seuil. Ce n'est pas un arrondi d'affichage.
 */
export function sansBruit(valeur: number): number {
  return Math.round(valeur * 1e6) / 1e6;
}
