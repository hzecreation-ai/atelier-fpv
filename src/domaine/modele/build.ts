/**
 * Build « résolu » (architecture §2 et §4) : les pièces sont déjà chargées depuis le
 * catalogue ou la base, le moteur de calcul n'a plus rien à aller lire.
 * Un build peut être incomplet (CAL-1) : un rôle sans ligne n'a pas encore de pièce choisie.
 */
import type { StyleVol } from '../parametres';

import type { CategoriePiece, PieceDe, RoleIntegrableFc, RoleIntegrableVtx } from './piece';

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

const estObjet = (valeur: unknown): valeur is object => typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);

/**
 * Pièce d'une ligne, sûre à lire (BUG-003) : la base et l'import ne garantissent pas sa structure.
 * Pièce illisible : `undefined`, comme si elle n'était pas choisie. Caractéristiques illisibles : vides.
 */
export function pieceLisible<L extends LignePiece>(ligne: L): L['piece'] | undefined {
  const piece: L['piece'] = ligne.piece;
  if (!estObjet(piece)) {
    return undefined;
  }
  return estObjet(piece.caracteristiques) ? piece : { ...(piece as L['piece']), caracteristiques: {} };
}

/** Pièce choisie pour un rôle, ou `undefined` si le pilote n'a encore rien choisi ou si elle est illisible. */
export function pieceDuRole<C extends CategoriePiece>(build: BuildResolu, role: C): PieceDe<C> | undefined {
  const ligne = build.lignes.find((l) => l.role === role);
  // Le type LignePiece garantit que la pièce a la catégorie du rôle ; TypeScript ne le déduit pas ici.
  return ligne && ligne.role !== 'divers' ? (pieceLisible(ligne) as PieceDe<C> | undefined) : undefined;
}

/** Pièces hôtes et rôles qu'elles peuvent intégrer (ADR 0011) ; aucune autre catégorie n'en intègre. */
const ROLES_INTEGRABLES: { fc: readonly RoleIntegrableFc[]; vtx: readonly RoleIntegrableVtx[] } = {
  fc: ['esc', 'vtx', 'recepteur'],
  vtx: ['camera'],
};

/** Pièce qui peut assurer un rôle : celle du rôle, ou une pièce hôte qui l'intègre. */
export type PieceAssurant<C extends CategoriePiece> =
  | PieceDe<C>
  | (C extends RoleIntegrableFc ? PieceDe<'fc'> : never)
  | (C extends RoleIntegrableVtx ? PieceDe<'vtx'> : never);

/**
 * Rôles intégrés par la pièce d'une ligne. Une donnée abîmée (liste illisible, rôle inconnu ou
 * impossible pour cette pièce) est ignorée : le rôle reste alors signalé comme non assuré.
 */
function rolesIntegres(ligne: LigneBuild): readonly CategoriePiece[] {
  if (ligne.role !== 'fc' && ligne.role !== 'vtx') {
    return [];
  }
  const declares: unknown = pieceLisible(ligne)?.caracteristiques.roles_integres;
  const possibles: readonly CategoriePiece[] = ROLES_INTEGRABLES[ligne.role];
  return Array.isArray(declares) ? possibles.filter((role) => declares.includes(role)) : [];
}

/** Rôles assurés dans le build, par leur propre pièce ou par une pièce qui les intègre ; une pièce illisible n'assure rien. */
export function rolesCouverts(build: BuildResolu): ReadonlySet<CategoriePiece> {
  return new Set(build.lignes.flatMap((l) => (l.role === 'divers' || !pieceLisible(l) ? [] : [l.role, ...rolesIntegres(l)])));
}

/**
 * Pièce qui assure un rôle : celle posée dans ce rôle, sinon la pièce hôte qui l'intègre.
 * La pièce posée à part l'emporte (ex. récepteur externe préféré à celui de la carte).
 */
export function pieceQuiAssure<C extends CategoriePiece>(build: BuildResolu, role: C): PieceAssurant<C> | undefined {
  const hote = build.lignes.find((l) => rolesIntegres(l).includes(role));
  // ROLES_INTEGRABLES garantit que l'hôte est un FC ou un VTX selon le rôle ; TypeScript ne le déduit pas.
  return pieceDuRole(build, role) ?? (hote && hote.role !== 'divers' ? (pieceLisible(hote) as PieceAssurant<C> | undefined) : undefined);
}
