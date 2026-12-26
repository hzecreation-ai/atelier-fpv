/**
 * Interrupteurs « fonction visible » (ADR 0010).
 *
 * Une fonction découpée en plusieurs tickets reste visible en mode développement
 * (Expo Go, pour les essais du porteur) mais cachée dans une version diffusée,
 * jusqu'à la fusion de son ticket « rendre visible » (019, 023, 030, 031d), qui passe
 * sa valeur à `true` ci-dessous.
 */

export type Fonction = 'calculateur' | 'atelier' | 'batteries' | 'sauvegarde';

/** Visibilité dans une version diffusée (hors mode développement). */
export const VISIBLE_EN_VERSION_DIFFUSEE: Readonly<Record<Fonction, boolean>> = {
  calculateur: false, // rendue visible par le ticket 019
  atelier: false, // rendue visible par le ticket 023
  batteries: false, // rendue visible par le ticket 030
  sauvegarde: false, // rendue visible par le ticket 031d
};

/**
 * Indique si une fonction doit être montrée.
 * @param modeDeveloppement vrai dans Expo Go / en développement (`__DEV__` par défaut).
 */
export function estVisible(fonction: Fonction, modeDeveloppement: boolean = __DEV__): boolean {
  return modeDeveloppement || VISIBLE_EN_VERSION_DIFFUSEE[fonction];
}
