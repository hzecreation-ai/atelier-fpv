/**
 * Tous les seuils et facteurs réglables du moteur de calcul (architecture §5).
 *
 * Les valeurs font foi dans `docs/besoins.md` (section 7) : le product-owner les
 * ajuste là, le développeur les recopie ici avec leur origine en commentaire.
 * Ce fichier est pur : aucun import de React, React Native ou Expo (règle de lint).
 *
 * Version initiale (ticket 001) : seules quelques valeurs de départ ; le ticket 002
 * complète la liste (marge ESC, seuils d'étiquettes, repères KV, etc.).
 */

/** Part de la capacité de la batterie réellement utilisée en vol (besoins §7, formule 4 : ≈ 80 %). */
export const CAPACITE_UTILISABLE = 0.8;

/** Styles de vol proposés au pilote. */
export type StyleVol = 'calme' | 'freestyle' | 'course';

/**
 * Facteur appliqué au courant de vol stationnaire selon le style de vol
 * (besoins §7, formule 4 ; hypothèses à caler, Q5 ; décision A6 du 2026-12-18 : inchangés).
 */
export const FACTEURS_STYLE_VOL: Readonly<Record<StyleVol, number>> = {
  calme: 1.2,
  freestyle: 2,
  course: 3,
};
