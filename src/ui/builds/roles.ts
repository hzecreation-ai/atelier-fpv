/** Ce que l'écran d'un build montre pour chaque rôle, d'après le build résolu par `src/pieces`. */
import type { CategoriePiece } from '@/catalogue/schema';
import { pieceQuiAssure, rolesCouverts } from '@/domaine/modele/build';
import { NOMBRE_MOTEURS } from '@/domaine/parametres';
import type { LigneBuildPiece } from '@/donnees/types';
import type { BuildPret, PiecePrete } from '@/pieces';

/** Ordre de la maquette 015 : la carte qui peut intégrer l'ESC vient avant lui. */
export const ORDRE_ROLES = [
  'chassis',
  'moteur',
  'helice',
  'fc',
  'esc',
  'batterie',
  'camera',
  'vtx',
  'recepteur',
] as const satisfies readonly CategoriePiece[];

/** Rôles qu'une pièce d'un autre rôle peut intégrer (ADR 0011). */
export type RoleIntegrable = 'esc' | 'vtx' | 'recepteur' | 'camera';

export const estIntegrable = (role: CategoriePiece): role is RoleIntegrable =>
  role === 'esc' || role === 'vtx' || role === 'recepteur' || role === 'camera';

export type EtatRole = { role: CategoriePiece } & (
  | { etat: 'vide' }
  /** `hote` : nom de la pièce qui assure ce rôle. */
  | { etat: 'integre'; hote: string }
  /** La ligne reste : seul le pilote la remplace ou la retire. */
  | { etat: 'introuvable'; ligne: LigneBuildPiece }
  /** `hote` présent : une autre pièce assure déjà ce rôle, les deux sont à bord. */
  | { etat: 'posee'; ligne: LigneBuildPiece; prete: PiecePrete; hote?: string }
);

export function rolesDuBuild({ build, lignes }: BuildPret): EtatRole[] {
  return ORDRE_ROLES.map((role): EtatRole => {
    // Sans la ligne du rôle, seule une pièce hôte peut encore l'assurer.
    const hote = pieceQuiAssure({ ...build, lignes: build.lignes.filter((l) => l.role !== role) }, role)?.nom;
    const posee = lignes.find(({ ligne }) => ligne.role === role);
    if (!posee) return hote === undefined ? { role, etat: 'vide' } : { role, etat: 'integre', hote };
    const { ligne, prete } = posee;
    return prete ? { role, etat: 'posee', ligne, prete, hote } : { role, etat: 'introuvable', ligne };
  });
}

/** Rôles sans pièce, ni posée ni intégrée ; une pièce introuvable en fait partie. */
export function rolesAChoisir({ build }: BuildPret): CategoriePiece[] {
  const couverts = rolesCouverts(build);
  return ORDRE_ROLES.filter((role) => !couverts.has(role));
}

/** Quantité écrite avec une pièce : quatre moteurs et quatre hélices, une seule de toutes les autres. */
export const quantiteDe = (role: CategoriePiece) => (role === 'moteur' || role === 'helice' ? NOMBRE_MOTEURS : 1);

/**
 * Nombre de pièces à bord. Un fichier modifié à la main peut contenir deux batteries : l'écran le montre.
 * Pour les moteurs et les hélices, la quantité enregistrée est ignorée, comme dans les calculs.
 */
export const nombreDe = ({ role, quantite }: Pick<LigneBuildPiece, 'role' | 'quantite'>) =>
  role === 'moteur' || role === 'helice' ? NOMBRE_MOTEURS : quantite;

/** Poids d'un divers, quantité comprise : c'est « le poids de l'ensemble ». Arrondi au milligramme. */
export const poidsDivers = ({ poids_divers_g, quantite }: LigneBuildPiece) =>
  poids_divers_g === null ? undefined : Math.round(poids_divers_g * quantite * 1000) / 1000;
