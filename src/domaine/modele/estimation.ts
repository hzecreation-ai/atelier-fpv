/**
 * Résultat d'un calcul (architecture §5, ADR 0004) : jamais un simple nombre, mais
 * la valeur, sa qualité, ce qui manque et d'où elle vient.
 */
import type { RoleBuild } from './build';

export type Qualite = 'exacte' | 'approchee' | 'saisie' | 'tres_approximative' | 'manquante';

/** Donnée absente : quelle donnée, pour quel rôle, et le nom de la pièce s'il y en a une. */
export interface DonneeManquante {
  role: RoleBuild;
  /** Nom du champ absent, ou « piece » si aucune pièce n'est choisie pour ce rôle. */
  donnee:
    | 'piece' | 'quantite' | 'poids_g' | 'prix_centimes' | 'poussee' | 'courant_a'
    | 'diametre_po' | 'pas_po' | 'pales' | 's' | 'capacite_mah';
  nom?: string;
}

/** Clé de traduction (`fr.json`) et ses paramètres ; le moteur n'écrit jamais de texte. */
export interface Explication {
  cle: string;
  parametres: Readonly<Record<string, string | number>>;
}

/** `valeur` est absente si et seulement si `qualite` vaut « manquante ». */
export interface Estimation {
  valeur?: number;
  qualite: Qualite;
  manquants: readonly DonneeManquante[];
  explication: Explication;
  /** Textes à afficher après l'explication, dans l'ordre. Absent s'il n'y en a pas. */
  notes?: readonly Explication[];
}
