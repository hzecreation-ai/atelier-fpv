/**
 * Pièces d'un quad, par catégorie (besoins §7, architecture §4 et §6).
 *
 * Seuls `id`, `categorie` et `nom` sont garantis : toute autre donnée peut manquer
 * (pièce ajoutée par le pilote, fiche de fabricant incomplète). Le moteur signale alors
 * une « donnée manquante », il ne devine jamais une valeur.
 */

import type { ChimieBatterie } from './batterie';

/** Écartement des trous de fixation, en mm (largeur, longueur), ex. [30.5, 30.5]. */
export type Entraxe_mm = readonly [number, number];

/** Classe de quad du catalogue (ex. « 5po »). */
export type ClasseQuad = string;

/** Formats de caméra, du plus étroit au plus large (besoins CAL-5, contrôle 7). */
export type FormatCamera = 'nano' | 'micro' | '20mm' | 'mini' | 'standard';

/** Plage de nombre d'éléments (S) acceptée, bornes comprises. */
export interface PlageS {
  s_min?: number;
  s_max?: number;
}

/** Plage de tension d'alimentation, quand le fabricant l'annonce en volts. */
export interface PlageTension {
  tension_min_v?: number;
  tension_max_v?: number;
}

/** Trous de fixation d'un moteur ou d'une carte. */
export interface Fixation {
  /** Premier entraxe annoncé. */
  entraxe_mm?: Entraxe_mm;
  /** Autres entraxes publiés, ex. 20 × 20 en plus de 30,5 × 30,5 avec les supports fournis. */
  autres_entraxes_mm?: readonly Entraxe_mm[];
}

/** Dimensions d'une hélice, telles qu'écrites dans un tableau de poussée. */
export interface DimensionsHelice {
  diametre_po: number;
  pas_po: number;
  pales: number;
}

/** Hélice de vol 3D (ticket 048) : absent = hélice classique. Rempli d'après le fabricant, jamais déduit. */
export interface ProfilHelice {
  profil_3d?: true;
}

/** Une ligne d'un tableau de poussée : valeurs pour UN moteur. */
export interface PointPoussee {
  gaz_pct: number;
  poussee_g: number;
  courant_a: number;
}

/** Mesures d'un moteur avec une hélice et un nombre d'éléments donnés. */
export interface TableauPoussee {
  helice: DimensionsHelice & ProfilHelice;
  s: number;
  tension_v?: number;
  points: readonly PointPoussee[];
}

export interface CaracteristiquesChassis {
  /** Diamètre maximal annoncé par le fabricant ; prioritaire sur la taille conseillée (CAL-5, contrôle 1). */
  helice_max_po?: number;
  /** Taille conseillée ou nominale (« 5 pouces »), qui n'est pas un maximum. */
  helice_conseillee_po?: number;
  entraxe_moteur_mm?: Entraxe_mm;
  /** Autres entraxes de moteur aussi acceptés, ex. 19 × 19 en plus de 16 × 16. */
  autres_entraxes_moteur_mm?: readonly Entraxe_mm[];
  /** Un châssis accepte souvent plusieurs entraxes de pile (ex. 20 × 20 et 30,5 × 30,5). */
  entraxes_pile_mm?: readonly Entraxe_mm[];
  formats_camera?: readonly FormatCamera[];
}

export interface CaracteristiquesMoteur extends PlageS, Fixation {
  /** Taille du stator, ex. « 2207 ». */
  taille?: string;
  kv?: number;
  courant_max_a?: number;
  poussee?: readonly TableauPoussee[];
}

export type CaracteristiquesHelice = Partial<DimensionsHelice> & ProfilHelice;

export interface CaracteristiquesEsc extends PlageS, Fixation {
  /** Courant continu par moteur, jamais le courant de pointe (besoins §12, H3). */
  courant_continu_a?: number;
  /** Courant annoncé, sans preuve qu'il soit continu et par moteur (ticket 066) : jamais de « ok » grâce à lui. */
  courant_annonce_a?: number;
}

/** Rôles qu'une carte contenant un FC peut assurer en plus du sien (carte tout-en-un, ADR 0011). */
export type RoleIntegrableFc = 'esc' | 'vtx' | 'recepteur';

/** Rôles qu'un VTX peut assurer en plus du sien (unité vidéo vendue avec sa caméra, ADR 0011). */
export type RoleIntegrableVtx = 'camera';

/** La plage de S et l'entraxe valent pour toute la carte, rôles intégrés compris. */
export interface CaracteristiquesFc extends PlageS, Fixation {
  roles_integres?: readonly RoleIntegrableFc[];
  /** Courant continu par moteur de l'ESC intégré ; seulement si `roles_integres` contient `esc`. */
  courant_continu_a?: number;
  /** Même sens que pour un ESC seul (ticket 066). */
  courant_annonce_a?: number;
}

export interface CaracteristiquesBatterie {
  s?: number;
  capacite_mah?: number;
  /** Taux de décharge continu. */
  c?: number;
  /** Taux le plus haut annoncé, sans preuve qu'il soit continu (ticket 065) : jamais de « ok » grâce à lui. */
  c_max?: number;
  /** Absent = « je ne sais pas » (ticket 041-14b) : jamais déduit du nom, de la capacité ou du C. */
  chimie?: ChimieBatterie;
}

export interface CaracteristiquesCamera extends PlageS, PlageTension {
  format?: FormatCamera;
}

export interface CaracteristiquesVtx extends PlageS, PlageTension, Fixation {
  roles_integres?: readonly RoleIntegrableVtx[];
  /** Format de la caméra intégrée ; seulement si `roles_integres` contient `camera`. */
  format?: FormatCamera;
}

export type CaracteristiquesRecepteur = Record<string, never>;

/** Caractéristiques propres à chaque catégorie de pièce. */
export interface CaracteristiquesParCategorie {
  chassis: CaracteristiquesChassis;
  moteur: CaracteristiquesMoteur;
  helice: CaracteristiquesHelice;
  esc: CaracteristiquesEsc;
  fc: CaracteristiquesFc;
  batterie: CaracteristiquesBatterie;
  camera: CaracteristiquesCamera;
  vtx: CaracteristiquesVtx;
  recepteur: CaracteristiquesRecepteur;
}

export type CategoriePiece = keyof CaracteristiquesParCategorie;

export interface SourcePiece {
  type: 'fabricant' | 'mesure_porteur' | 'boutique';
  url?: string;
  /** Date de vérification, AAAA-MM-JJ. */
  verifie_le: string;
}

/** Pièce d'une catégorie donnée ; poids et prix sont ceux d'UNE unité (un moteur, une hélice). */
export interface PieceDe<C extends CategoriePiece> {
  id: string;
  categorie: C;
  nom: string;
  marque?: string;
  classes?: readonly ClasseQuad[];
  poids_g?: number;
  prix_centimes?: number;
  caracteristiques: CaracteristiquesParCategorie[C];
  source?: SourcePiece;
  /** Pièce retirée du choix, gardée car des builds peuvent y renvoyer. */
  retiree?: boolean;
}

export type PieceMoteur = PieceDe<'moteur'>;
export type PieceHelice = PieceDe<'helice'>;
export type PieceBatterie = PieceDe<'batterie'>;

/** Pièce de n'importe quelle catégorie ; `categorie` détermine les caractéristiques. */
export type Piece = { [C in CategoriePiece]: PieceDe<C> }[CategoriePiece];
