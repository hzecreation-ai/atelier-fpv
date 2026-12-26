/**
 * Types des batteries et de leurs cycles.
 *
 * Les noms de champs sont ceux des tables `batterie` et `cycle` (architecture §4).
 * `null` = donnée manquante ou non saisie : à afficher comme telle, jamais remplacée par une valeur.
 * Les dates sont des textes ISO 8601 en UTC (architecture §3).
 */

/** États possibles d'une batterie (BAT-4), du meilleur au plus dégradé. */
export const ETATS_BATTERIE = ['bonne', 'a_surveiller', 'gonflee', 'retiree'] as const;

export type EtatBatterie = (typeof ETATS_BATTERIE)[number];

/** Type de batterie, donné par le fabricant ou le pilote, jamais deviné. Les calculs ne lisent que celui de la pièce. */
export const CHIMIES_BATTERIE = ['lipo', 'lihv', 'li_ion'] as const;

export type ChimieBatterie = (typeof CHIMIES_BATTERIE)[number];

export interface Batterie {
  id: string;
  /** Identifiant court du QR code : ne change jamais, même si la batterie est renumérotée. */
  code: string;
  /** Numéro affiché, par exemple « B-012 ». */
  numero: string;
  nom: string | null;
  /** Nombre d'éléments en série. */
  s: number;
  capacite_mah: number;
  /** Courant de décharge maximal annoncé, en multiple de la capacité. */
  c: number | null;
  /** `null` : le pilote ne sait pas ; à ne pas lire comme « lipo ». */
  chimie: ChimieBatterie | null;
  marque: string | null;
  date_achat: string | null;
  prix_centimes: number | null;
  poids_g: number | null;
  etat: EtatBatterie;
  /** Date du marquage « chargée » ; `null` si la batterie n'est pas chargée. */
  chargee_depuis: string | null;
  cree_le: string;
  modifie_le: string;
}

export interface Cycle {
  id: string;
  batterie_id: string;
  date: string;
  quad_id: string | null;
  duree_vol_s: number | null;
  /** Tension au repos après le vol, en millivolts par élément. */
  tension_repos_mv_par_element: number | null;
  /** 1 = cycle annulé par « -1 » : il reste enregistré mais n'est plus compté. */
  annule: 0 | 1;
}

/** Ligne de l'historique d'une batterie (table `evenement_batterie`, BAT-4 et BAT-5). */
export interface EvenementBatterie {
  id: string;
  batterie_id: string;
  date: string;
  type: 'etat' | 'chargee' | 'stockage';
  valeur: string | null;
}
