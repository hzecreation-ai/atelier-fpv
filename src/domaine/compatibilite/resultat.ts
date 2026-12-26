/**
 * Résultat des contrôles de compatibilité (besoins CAL-5) et outils communs aux contrôles.
 * Le moteur rend des clés de `fr.json` et leurs valeurs, jamais de texte.
 */
import type { Explication } from '../modele/estimation';
import type { CaracteristiquesParCategorie, CategoriePiece, PieceDe } from '../modele/piece';

/** Les 8 contrôles, dans l'ordre de CAL-5. */
export const CONTROLES = [
  'helice',
  'entraxe_moteur',
  'entraxe_pile',
  'esc',
  'elements',
  'kv',
  'camera',
  'decharge',
] as const;

export type Controle = (typeof CONTROLES)[number];

/** Du plus grave au moins grave : rouge « bloquant probable », orange « à vérifier ». */
export const NIVEAUX = ['rouge', 'orange', 'non_verifie', 'ok'] as const;

export type Niveau = (typeof NIVEAUX)[number];

export type NiveauAlerte = 'rouge' | 'orange';

export interface MessageControle extends Explication {
  /**
   * Paramètres qui sont eux-mêmes des textes à traduire (formats de caméra, entraxes…),
   * à joindre par une virgule. `traduireMessage` (src/i18n) s'en charge.
   */
  textes?: Readonly<Record<string, readonly Explication[]>>;
}

/** Donnée absente ou illisible ; son nom est la clé `cal.donnee.*`. */
export interface DonneeControle {
  role: CategoriePiece;
  donnee:
    | 'piece' | 'taille_helice' | 'diametre_po' | 'pas_po' | 'pales' | 'entraxe_moteur_mm' | 'entraxes_pile_mm' | 'entraxe_mm'
    | 'courant_continu_a' | 'courant_max_a' | 's' | 'plage_s' | 'kv' | 'taille' | 'format' | 'formats_camera'
    | 'capacite_mah' | 'c';
  nom?: string;
}

/** Une alerte n'empêche jamais d'enregistrer un build (principe 4) : c'est une information. */
export interface ResultatControle {
  controle: Controle;
  niveau: Niveau;
  message: MessageControle;
  /** Autres messages à montrer sous le premier : autre pièce en cause, source d'un chiffre. */
  complements: readonly MessageControle[];
  /** Données absentes ou illisibles ; peut être rempli même avec une alerte sur une autre pièce. */
  manquants: readonly DonneeControle[];
}

/** Ce que rend un contrôle ; `complements` et `manquants` sont vides par défaut. */
export type Verdict = Pick<ResultatControle, 'niveau' | 'message'> &
  Partial<Pick<ResultatControle, 'complements' | 'manquants'>>;

export function message(
  cle: string,
  parametres: Explication['parametres'] = {},
  textes?: MessageControle['textes'],
): MessageControle {
  return textes ? { cle, parametres, textes } : { cle, parametres };
}

/** Caractéristiques d'une pièce, vides si la pièce ou ses caractéristiques manquent. */
export function caracteristiquesDe<C extends CategoriePiece>(
  piece: PieceDe<C> | undefined,
): Partial<CaracteristiquesParCategorie[C]> {
  return piece?.caracteristiques ?? {};
}

/** Donnée manquante d'un rôle ; sans pièce, c'est la pièce elle-même qui manque. */
export function manquant(
  role: CategoriePiece,
  piece: { nom: string } | undefined,
  donnee: DonneeControle['donnee'],
): DonneeControle {
  return piece ? { role, donnee, nom: piece.nom } : { role, donnee: 'piece' };
}

/** Nom d'une pièce dans un message ; à défaut de nom lisible, celui de son rôle, à traduire. */
export function nommer(role: CategoriePiece, { nom }: { nom: string }): Pick<Required<MessageControle>, 'parametres' | 'textes'> {
  return nom.trim() === ''
    ? { parametres: {}, textes: { piece: [{ cle: `cal.role.${role}`, parametres: {} }] } }
    : { parametres: { piece: nom }, textes: {} };
}

/** Donnée non renseignée, à distinguer d'une donnée illisible (NaN, négative, mauvais type). */
export function estAbsente(valeur: unknown): valeur is null | undefined {
  return valeur === null || valeur === undefined;
}

/** Nombre d'éléments utilisable : entier positif. */
export function estNombreElements(valeur: unknown): valeur is number {
  return Number.isInteger(valeur) && (valeur as number) > 0;
}

/**
 * Résume les alertes de plusieurs pièces : la plus grave d'abord, sinon « non vérifié », sinon ok.
 * Les remarques s'ajoutent aux compléments sans changer le niveau.
 */
export function resumer(
  alertes: readonly { niveau: NiveauAlerte; message: MessageControle }[],
  manquants: readonly DonneeControle[],
  nonVerifie: MessageControle,
  ok: MessageControle,
  remarques: readonly MessageControle[],
): Verdict {
  const [pire, ...autres] = [...alertes].sort((a, b) => NIVEAUX.indexOf(a.niveau) - NIVEAUX.indexOf(b.niveau));
  if (pire) {
    return { ...pire, complements: [...autres.map((a) => a.message), ...remarques], manquants };
  }
  return manquants.length > 0
    ? { niveau: 'non_verifie', message: nonVerifie, complements: remarques, manquants }
    : { niveau: 'ok', message: ok, complements: remarques, manquants };
}
