/**
 * Interrupteurs « fonction visible » (ADR 0010).
 *
 * Une fonction découpée en plusieurs tickets reste visible en mode développement
 * (Expo Go, pour les essais du porteur) mais cachée dans une version diffusée,
 * jusqu'à la fusion de son ticket « rendre visible » (019, 023, 030, 060), qui passe
 * sa valeur à `true` ci-dessous.
 *
 * Les quatre sont visibles depuis le 060. Repasser une valeur à `false` ferme encore ses écrans, ses lignes et
 * ses rappels, mais quelques phrases la citeraient : leurs variantes ont été retirées (liste dans la fiche 060).
 */

export type Fonction = 'calculateur' | 'atelier' | 'batteries' | 'sauvegarde';

/** Visibilité dans une version diffusée (hors mode développement). */
export const VISIBLE_EN_VERSION_DIFFUSEE: Readonly<Record<Fonction, boolean>> = {
  calculateur: true, // ticket 019
  atelier: true, // ticket 023
  batteries: true, // ticket 030
  sauvegarde: true, // ticket 060
};

/**
 * Indique si une fonction doit être montrée.
 * @param modeDeveloppement vrai dans Expo Go / en développement (`__DEV__` par défaut).
 */
export function estVisible(fonction: Fonction, modeDeveloppement: boolean = __DEV__): boolean {
  return modeDeveloppement || VISIBLE_EN_VERSION_DIFFUSEE[fonction];
}
