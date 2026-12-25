/**
 * Build « résolu » (architecture §2 et §4) : les pièces sont déjà chargées depuis le
 * catalogue ou la base, le moteur de calcul n'a plus rien à aller lire.
 * Un build peut être incomplet (CAL-1) : un rôle sans ligne n'a pas encore de pièce choisie.
 */
import type { StyleVol } from '../parametres';

import type { CategoriePiece, PieceDe } from './piece';

/** Rôle d'une ligne de build : une catégorie de pièce, ou « divers » (vis, sangle, GoPro…). */
export type RoleBuild = CategoriePiece | 'divers';

/**
 * Ligne portant une pièce ; une seule ligne au plus par rôle.
 * `quantite` est ignorée pour `moteur` et `helice` : un quad en porte toujours 4 (CAL-2).
 */
export type LignePiece = {
  [C in CategoriePiece]: { role: C; quantite: number; piece: PieceDe<C> };
}[CategoriePiece];

/** Ligne « divers » à poids libre, sans prix (le modèle de données n'en prévoit pas). */
export interface LigneDivers {
  role: 'divers';
  quantite: number;
  libelle_divers?: string;
  poids_divers_g?: number;
}

export type LigneBuild = LignePiece | LigneDivers;

export interface BuildResolu {
  id: string;
  nom: string;
  notes?: string;
  style_vol?: StyleVol;
  /** Poussée à plein gaz d'UN moteur, saisie par le pilote (comme sur une fiche de fabricant). */
  poussee_saisie_g?: number;
  lignes: readonly LigneBuild[];
}

/** Pièce choisie pour un rôle, ou `undefined` si le pilote n'a encore rien choisi. */
export function pieceDuRole<C extends CategoriePiece>(build: BuildResolu, role: C): PieceDe<C> | undefined {
  const ligne = build.lignes.find((l) => l.role === role);
  // Le type LignePiece garantit que la pièce a la catégorie du rôle ; TypeScript ne le déduit pas ici.
  return (ligne as { piece: PieceDe<C> } | undefined)?.piece;
}
