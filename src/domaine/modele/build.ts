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
 * `piece` vide : pièce choisie mais introuvable ou illisible. La ligne reste, sinon une carte qui
 * intègre ce rôle serait lue à sa place.
 */
export type LignePiece = {
  [C in CategoriePiece]: { role: C; quantite: number; piece: PieceDe<C> | undefined };
}[CategoriePiece];

/** Ligne « divers » à poids libre. */
export interface LigneDivers {
  role: 'divers';
  quantite: number;
  libelle_divers?: string;
  poids_divers_g?: number;
  /** Seulement dans une fiche quad (« Corriger ici ») : un build n'en enregistre pas. */
  prix_divers_centimes?: number;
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

const ROLES: Readonly<Record<RoleBuild, true>> = {
  chassis: true, moteur: true, helice: true, esc: true, fc: true, batterie: true, camera: true, vtx: true, recepteur: true, divers: true,
};

/**
 * Lignes lisibles d'un build. `illisible` : au moins une ligne n'a pas pu être lue (`null`, rôle
 * inconnu, liste abîmée). Le poids et le prix doivent le dire : ils ne seraient pas complets.
 */
export function lireLignes(build: BuildResolu): { lignes: readonly LigneBuild[]; illisible: boolean } {
  const brutes: unknown = build.lignes;
  if (!Array.isArray(brutes)) {
    return { lignes: [], illisible: true };
  }
  const lignes = brutes.filter(
    (l: unknown): l is LigneBuild => estObjet(l) && 'role' in l && typeof l.role === 'string' && Object.hasOwn(ROLES, l.role),
  );
  return { lignes, illisible: lignes.length < brutes.length };
}

/**
 * Pièce d'une ligne, sûre à lire (BUG-003) : la base et l'import ne garantissent pas sa structure.
 * Pièce illisible : `undefined`. Caractéristiques illisibles : vides. Nom illisible : chaîne vide.
 */
export function pieceLisible<L extends LignePiece>(ligne: L): L['piece'] | undefined {
  const piece: L['piece'] = ligne.piece;
  if (!estObjet(piece)) {
    return undefined;
  }
  const { nom, caracteristiques }: { nom: unknown; caracteristiques: unknown } = piece;
  return estObjet(caracteristiques) && typeof nom === 'string'
    ? piece
    : { ...piece, nom: typeof nom === 'string' ? nom : '', caracteristiques: estObjet(caracteristiques) ? caracteristiques : {} };
}

/** Pièce choisie pour un rôle, ou `undefined` si le pilote n'a encore rien choisi ou si elle est illisible. */
export function pieceDuRole<C extends CategoriePiece>(build: BuildResolu, role: C): PieceDe<C> | undefined {
  const ligne = lireLignes(build).lignes.find((l) => l.role === role);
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

/**
 * Rôles assurés dans le build, par leur propre pièce ou par une pièce qui les intègre. Une pièce posée
 * à part mais illisible laisse son rôle non assuré, même si une autre l'intègre : c'est elle qui compte.
 */
export function rolesCouverts(build: BuildResolu): ReadonlySet<CategoriePiece> {
  const { lignes } = lireLignes(build);
  const illisibles = lignes.flatMap((l) => (l.role !== 'divers' && !pieceLisible(l) ? [l.role] : []));
  const assures = lignes.flatMap((l) => (l.role === 'divers' ? [] : [l.role, ...rolesIntegres(l)]));
  return new Set(assures.filter((role) => !illisibles.includes(role)));
}

/**
 * Pièce qui assure un rôle : celle posée dans ce rôle, sinon la pièce hôte qui l'intègre.
 * La pièce posée à part l'emporte (ex. récepteur externe préféré à celui de la carte), même illisible :
 * lire l'hôte à sa place donnerait un avis sur une pièce qui n'est pas celle utilisée.
 */
export function pieceQuiAssure<C extends CategoriePiece>(build: BuildResolu, role: C): PieceAssurant<C> | undefined {
  const { lignes } = lireLignes(build);
  if (lignes.some((l) => l.role === role)) {
    return pieceDuRole(build, role);
  }
  const hote = lignes.find((l) => rolesIntegres(l).includes(role));
  // ROLES_INTEGRABLES garantit que l'hôte est un FC ou un VTX selon le rôle ; TypeScript ne le déduit pas.
  return hote && hote.role !== 'divers' ? (pieceLisible(hote) as PieceAssurant<C> | undefined) : undefined;
}
