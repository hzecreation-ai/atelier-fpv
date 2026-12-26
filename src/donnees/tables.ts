/** Description des tables et écriture/lecture génériques, partagées par les dépôts. */
import { ETATS_BATTERIE, type Batterie, type Cycle, type EvenementBatterie } from '@/domaine/modele/batterie';

import type { BaseSql, ValeurSql } from './base';
import type {
  LigneBatterieQuad,
  LigneBuild,
  LigneBuildPiece,
  LignePiecePerso,
  LigneQuad,
  LigneQuadHistorique,
  LigneQuadPiece,
  LigneReglage,
  LigneResistanceInterne,
  Role,
  Saisie,
} from './types';

/** `etat` : état d'une batterie, vérifié à la lecture (sécurité : jamais un état inconnu dans l'appli). */
type Codage = 'simple' | 'json' | 'etat';

export interface Table<T> {
  nom: string;
  colonnes: Readonly<Record<keyof T & string, Codage>>;
}

const S = 'simple';

/** Toutes les tables du MVP, dans un ordre d'insertion compatible avec les clés étrangères. */
export const TABLES: {
  readonly piecePerso: Table<LignePiecePerso>;
  readonly build: Table<LigneBuild>;
  readonly buildPiece: Table<LigneBuildPiece>;
  readonly quad: Table<LigneQuad>;
  readonly quadPiece: Table<LigneQuadPiece>;
  readonly quadHistorique: Table<LigneQuadHistorique>;
  readonly batterie: Table<Batterie>;
  readonly cycle: Table<Cycle>;
  readonly batterieQuad: Table<LigneBatterieQuad>;
  readonly resistanceInterne: Table<LigneResistanceInterne>;
  readonly evenementBatterie: Table<EvenementBatterie>;
  readonly reglage: Table<LigneReglage>;
} = {
  piecePerso: {
    nom: 'piece_perso',
    colonnes: {
      id: S, categorie: S, nom: S, marque: S, poids_g: S, prix_centimes: S, caracteristiques: 'json',
      source_texte: S, id_catalogue_origine: S, cree_le: S, modifie_le: S, archive: S,
    },
  },
  build: {
    nom: 'build',
    colonnes: { id: S, nom: S, notes: S, style_vol: S, poussee_saisie_g: S, poussee_saisie_pour: S, cree_le: S, modifie_le: S },
  },
  buildPiece: {
    nom: 'build_piece',
    colonnes: {
      id: S, build_id: S, role: S, ref_type: S, ref_id: S, quantite: S, libelle_divers: S, poids_divers_g: S,
    },
  },
  quad: {
    nom: 'quad',
    colonnes: {
      id: S, nom: S, photo_chemin: S, build_origine_id: S, date_construction: S, poids_pese_g: S, poids_pese_le: S,
      notes: S, style_vol: S, cree_le: S, modifie_le: S, archive: S,
    },
  },
  quadPiece: {
    nom: 'quad_piece',
    colonnes: { id: S, quad_id: S, role: S, ref_type: S, ref_id: S, quantite: S, instantane: 'json' },
  },
  quadHistorique: {
    nom: 'quad_historique',
    colonnes: { id: S, quad_id: S, date: S, role: S, piece_retiree: 'json', piece_posee: 'json', note: S },
  },
  batterie: {
    nom: 'batterie',
    colonnes: {
      id: S, code: S, numero: S, nom: S, s: S, capacite_mah: S, c: S, chimie: S, marque: S, date_achat: S,
      prix_centimes: S, poids_g: S, etat: 'etat', chargee_depuis: S, cree_le: S, modifie_le: S,
    },
  },
  cycle: {
    nom: 'cycle',
    colonnes: {
      id: S, batterie_id: S, date: S, quad_id: S, duree_vol_s: S, tension_repos_mv_par_element: S,
      annule: S,
    },
  },
  batterieQuad: {
    nom: 'batterie_quad',
    colonnes: { batterie_id: S, quad_id: S },
  },
  resistanceInterne: {
    nom: 'resistance_interne',
    colonnes: { id: S, batterie_id: S, date: S, valeur_totale_mohm: S, valeurs_par_element_mohm: 'json' },
  },
  evenementBatterie: {
    nom: 'evenement_batterie',
    colonnes: { id: S, batterie_id: S, date: S, type: S, valeur: S },
  },
  reglage: { nom: 'reglage', colonnes: { cle: S, valeur: S } },
};

function encoder(codage: Codage, valeur: unknown): ValeurSql {
  if (valeur === undefined || valeur === null) return null;
  if (codage === 'json') return JSON.stringify(valeur);
  return valeur as ValeurSql;
}

function decoder(codage: Codage, valeur: ValeurSql): unknown {
  if (codage === 'etat' && !(ETATS_BATTERIE as readonly unknown[]).includes(valeur)) {
    throw new Error('État de batterie inconnu');
  }
  if (valeur === null) return null;
  if (codage === 'json') return JSON.parse(valeur as string);
  return valeur;
}

function entrees<T>(table: Table<T>): [string, Codage][] {
  return Object.entries<Codage>(table.colonnes);
}

/** Ligne présente dans la base, mais dont une colonne est abîmée (JSON illisible, état de batterie inconnu). */
export interface LigneIllisible {
  table: string;
  id: string;
  colonne: string;
  /** Rôle de la pièce, si la table en a un : l'écran peut nommer ce qui est à remplacer. */
  role?: Role;
}

export class ErreurLigneIllisible extends Error {
  constructor(readonly ligne: LigneIllisible) {
    super(`Ligne illisible : ${ligne.table} ${ligne.id}, colonne ${ligne.colonne}`);
    this.name = 'ErreurLigneIllisible';
  }
}

/**
 * Résultat d'une liste dont les lignes contiennent du JSON ou un état de batterie. Une ligne abîmée n'empêche pas de lire
 * les autres : elle est rendue à part, et l'écran doit le dire (un total serait incomplet).
 */
export interface Lecture<T> {
  lignes: T[];
  illisibles: LigneIllisible[];
}

/** Lève `ErreurLigneIllisible` si une colonne est abîmée. */
export function decoderLigne<T>(table: Table<T>, ligne: Record<string, ValeurSql>): T {
  return Object.fromEntries(
    entrees(table).map(([colonne, codage]) => {
      try {
        return [colonne, decoder(codage, ligne[colonne])];
      } catch {
        throw new ErreurLigneIllisible({
          table: table.nom,
          id: String(ligne.id),
          colonne,
          ...('role' in table.colonnes && { role: ligne.role as Role }),
        });
      }
    }),
  ) as T;
}

/** Insère une ligne et la rend telle qu'enregistrée (champs absents = `null`). */
export async function inserer<T>(base: BaseSql, table: Table<T>, ligne: Saisie<T>): Promise<T> {
  const valeurs = ligne as Record<string, unknown>;
  const complete: Record<string, ValeurSql> = {};
  for (const [colonne, codage] of entrees(table)) {
    complete[colonne] = encoder(codage, valeurs[colonne]);
  }
  const colonnes = Object.keys(complete);
  await base.executer(
    `INSERT INTO ${table.nom} (${colonnes.join(', ')}) VALUES (${colonnes.map(() => '?').join(', ')})`,
    Object.values(complete),
  );
  return decoderLigne(table, complete);
}

/**
 * Modifie les champs fournis (`undefined` = inchangé, `null` = effacé).
 * Échoue si la ligne n'existe pas : une saisie ne doit jamais se perdre en silence.
 */
export async function modifierLigne<T>(
  base: BaseSql,
  table: Table<T>,
  id: string,
  changements: Partial<T>,
): Promise<void> {
  const codages: Record<string, Codage> = table.colonnes;
  const champs = Object.entries(changements).filter(([, valeur]) => valeur !== undefined);
  for (const [colonne] of champs) {
    // Les noms de colonnes entrent dans le SQL : seuls ceux de la table sont admis.
    if (!Object.hasOwn(codages, colonne)) throw new Error(`Colonne inconnue : ${table.nom}.${colonne}`);
  }
  if (champs.length === 0) return;
  const modifiees = await base.executer(
    `UPDATE ${table.nom} SET ${champs.map(([colonne]) => `${colonne} = ?`).join(', ')} WHERE id = ?`,
    [...champs.map(([colonne, valeur]) => encoder(codages[colonne], valeur)), id],
  );
  if (modifiees === 0) throw new Error(`Ligne introuvable : ${table.nom} ${id}`);
}

/**
 * Lit des lignes ; `suite` est le reste de la requête (`WHERE … ORDER BY …`).
 * Pour lister des batteries ou une table qui a du JSON, utiliser `lireAvecIllisibles`.
 */
export async function lireLignes<T>(
  base: BaseSql,
  table: Table<T>,
  suite: string,
  parametres: ValeurSql[] = [],
): Promise<T[]> {
  const { lignes, illisibles } = await lireAvecIllisibles(base, table, suite, parametres);
  if (illisibles.length > 0) throw new ErreurLigneIllisible(illisibles[0]);
  return lignes;
}

/** Comme `lireLignes`, mais met à part les lignes abîmées au lieu d'échouer. */
export async function lireAvecIllisibles<T>(
  base: BaseSql,
  table: Table<T>,
  suite: string,
  parametres: ValeurSql[] = [],
): Promise<Lecture<T>> {
  const brutes = await base.lire<Record<string, ValeurSql>>(
    `SELECT ${table.nom}.* FROM ${table.nom} ${suite}`,
    parametres,
  );
  return decoderLignes(brutes, (brute) => decoderLigne(table, brute));
}

/** Décode chaque ligne et met à part celles qui sont abîmées. */
export function decoderLignes<B, T>(brutes: readonly B[], decoderUne: (brute: B) => T): Lecture<T> {
  const lecture: Lecture<T> = { lignes: [], illisibles: [] };
  for (const brute of brutes) {
    try {
      lecture.lignes.push(decoderUne(brute));
    } catch (erreur) {
      if (!(erreur instanceof ErreurLigneIllisible)) throw erreur;
      lecture.illisibles.push(erreur.ligne);
    }
  }
  return lecture;
}

export async function lireParId<T>(base: BaseSql, table: Table<T>, id: string): Promise<T | null> {
  return (await lireLignes(base, table, 'WHERE id = ?', [id]))[0] ?? null;
}

/** Échoue si la ligne n'existe pas ; ne la décode pas, donc accepte une ligne illisible. */
export async function exigerExistence<T>(base: BaseSql, table: Table<T>, id: string): Promise<void> {
  const trouvees = await base.lire(`SELECT 1 FROM ${table.nom} WHERE id = ?`, [id]);
  if (trouvees.length === 0) throw new Error(`Ligne introuvable : ${table.nom} ${id}`);
}

/** Comme `lireParId`, mais échoue si la ligne n'existe pas. */
export async function exigerParId<T>(base: BaseSql, table: Table<T>, id: string): Promise<T> {
  const ligne = await lireParId(base, table, id);
  if (ligne === null) throw new Error(`Ligne introuvable : ${table.nom} ${id}`);
  return ligne;
}
