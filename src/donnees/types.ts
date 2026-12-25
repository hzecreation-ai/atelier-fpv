/**
 * Types des lignes de la base, mêmes noms de champs que les colonnes (architecture §4).
 * `null` = donnée inconnue. Le JSON est déjà décodé par les dépôts.
 */
import type { StyleVol } from '@/domaine/parametres';

export type Role =
  | 'chassis'
  | 'moteur'
  | 'helice'
  | 'esc'
  | 'fc'
  | 'batterie'
  | 'camera'
  | 'vtx'
  | 'recepteur'
  | 'divers';
export type RefType = 'catalogue' | 'perso';
export type EtatBatterie = 'bonne' | 'a_surveiller' | 'gonflee' | 'retiree';
export type TypeEvenementBatterie = 'etat' | 'chargee' | 'stockage';
/** Objet JSON dont la forme est validée en amont (schéma par catégorie). */
export type ObjetJson = Record<string, unknown>;

export interface LignePiecePerso {
  id: string;
  categorie: string;
  nom: string;
  marque: string | null;
  poids_g: number | null;
  prix_centimes: number | null;
  caracteristiques: ObjetJson;
  source_texte: string | null;
  id_catalogue_origine: string | null;
  cree_le: string;
  modifie_le: string;
  /** 1 = archivé : plus proposé, mais encore lisible. */
  archive: 0 | 1;
}

export interface LigneBuild {
  id: string;
  nom: string;
  notes: string | null;
  style_vol: StyleVol | null;
  /** Poussée d'UN moteur (à confirmer par le PO). */
  poussee_saisie_g: number | null;
  cree_le: string;
  modifie_le: string;
}

export interface LigneBuildPiece {
  id: string;
  build_id: string;
  role: Role;
  ref_type: RefType | null;
  ref_id: string | null;
  quantite: number;
  libelle_divers: string | null;
  poids_divers_g: number | null;
}

export interface LigneQuad {
  id: string;
  nom: string;
  photo_chemin: string | null;
  build_origine_id: string | null;
  date_construction: string | null;
  poids_pese_g: number | null;
  notes: string | null;
  style_vol: StyleVol | null;
  cree_le: string;
  modifie_le: string;
  /** 1 = archivé : plus proposé, mais encore lisible. */
  archive: 0 | 1;
}

export interface LigneQuadPiece {
  id: string;
  quad_id: string;
  role: Role;
  ref_type: RefType | null;
  ref_id: string | null;
  quantite: number;
  /** Copie complète de la pièce au moment de la pose. */
  instantane: ObjetJson;
}

export interface LigneQuadHistorique {
  id: string;
  quad_id: string;
  date: string;
  role: Role;
  piece_retiree: ObjetJson | null;
  piece_posee: ObjetJson | null;
  note: string | null;
}

export interface LigneBatterie {
  id: string;
  code: string;
  numero: string;
  nom: string | null;
  s: number;
  capacite_mah: number;
  c: number | null;
  marque: string | null;
  date_achat: string | null;
  prix_centimes: number | null;
  poids_g: number | null;
  etat: EtatBatterie;
  chargee_depuis: string | null;
  cree_le: string;
  modifie_le: string;
}

export interface LigneCycle {
  id: string;
  batterie_id: string;
  date: string;
  quad_id: string | null;
  duree_vol_s: number | null;
  tension_repos_mv_par_element: number | null;
  /** 1 = annulé par « -1 » : gardé, mais plus compté. */
  annule: 0 | 1;
}

export interface LigneBatterieQuad {
  batterie_id: string;
  quad_id: string;
}

export interface LigneResistanceInterne {
  id: string;
  batterie_id: string;
  date: string;
  valeur_totale_mohm: number;
  valeurs_par_element_mohm: number[] | null;
}

export interface LigneEvenementBatterie {
  id: string;
  batterie_id: string;
  date: string;
  type: TypeEvenementBatterie;
  valeur: string | null;
}

export interface LigneReglage {
  cle: string;
  valeur: string;
}

/** Rend facultatifs les champs qui acceptent `null` (absent = inconnu). */
type ClesNullables<T> = { [K in keyof T]-?: null extends T[K] ? K : never }[keyof T];
export type Saisie<T> = Omit<T, ClesNullables<T>> & Partial<Pick<T, ClesNullables<T>>>;
