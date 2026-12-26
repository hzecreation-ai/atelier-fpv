/**
 * D'un build à un quad (CAL-7), puis d'un quad à ses totaux (QUAD-1) : fonctions pures.
 *
 * Un quad garde une copie de chaque pièce, corrections du pilote comprises. Ni une correction faite
 * ensuite (D18), ni une mise à jour du catalogue ne la change : la relecture ne consulte que la copie.
 */
import type { CategoriePiece } from '@/catalogue/schema';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import { estCopieLisible, type NouvellePieceQuad } from '@/donnees/depots/quads';
import type { Lecture, LigneIllisible } from '@/donnees/tables';
import type { LigneQuad, LigneQuadPiece, Role } from '@/donnees/types';
import type { BuildPret, PiecePrete } from '@/pieces';

/** Pièce du build introuvable ou illisible : à remplacer ou à retirer. */
export interface PieceARegler {
  /** Ligne du build, pour `builds.retirerPiece`. */
  ligneId: string;
  role: Role;
}

/** Tout ou rien : les pièces à donner à `quads.creer`, ou la liste complète de ce qui l'empêche. */
export type PiecesDuQuad =
  | { complet: true; pieces: NouvellePieceQuad[] }
  | { complet: false; aRegler: PieceARegler[] };

/** Copie complète d'une pièce, corrections du pilote comprises (D18), pour la monter sur un quad. */
export const copierPiece = (role: CategoriePiece, quantite: number, { piece, reference }: PiecePrete): NouvellePieceQuad => ({
  role,
  quantite,
  // Celle du catalogue pour une pièce corrigée ; le dépôt refuse une correction (ADR 0012).
  ...reference,
  instantane: { ...piece },
});

/**
 * Copie les pièces d'un build, dans le même ordre. Un rôle vide est accepté ; une pièce introuvable ne
 * l'est pas : il n'y a rien à copier, et l'enlever sans le dire fausserait le poids et le prix (PO, 2026-12-25).
 */
export function copierPieces({ lignes }: Pick<BuildPret, 'lignes'>): PiecesDuQuad {
  const pieces: NouvellePieceQuad[] = [];
  const aRegler: PieceARegler[] = [];
  for (const { ligne, prete } of lignes) {
    const { role, quantite, libelle_divers, poids_divers_g } = ligne;
    if (role === 'divers') {
      // Mêmes noms de champs que les autres pièces (architecte, 2026-12-25). Donnée absente : copiée absente.
      const instantane = {
        ...(libelle_divers !== null && { nom: libelle_divers }),
        ...(poids_divers_g !== null && { poids_g: poids_divers_g }),
      };
      pieces.push({ role, quantite, instantane });
    } else if (prete) {
      pieces.push(copierPiece(role, quantite, prete));
    } else {
      aRegler.push({ ligneId: ligne.id, role });
    }
  }
  return aRegler.length > 0 ? { complet: false, aRegler } : { complet: true, pieces };
}

/** Ligne que le moteur compte comme illisible : le poids et le prix se disent alors incomplets. */
const LIGNE_ILLISIBLE = null as unknown as LigneBuild;

function lireCopie({ role, quantite, instantane }: LigneQuadPiece): LigneBuild {
  const lisible = estCopieLisible(role, instantane);
  if (role === 'divers') {
    if (!lisible) return LIGNE_ILLISIBLE;
    const { nom, poids_g, prix_centimes } = instantane;
    // Copie vide : ce que la sauvegarde laisse d'une copie abîmée (BUG-013). Le divers avait peut-être un prix :
    // `null` le dit inconnu, `undefined` dirait qu'il n'en a pas.
    const sansPrix = Object.keys(instantane).length === 0 ? null : undefined;
    // Le moteur vérifie ces valeurs avant de s'en servir.
    return { role, quantite, libelle_divers: nom, poids_divers_g: poids_g, prix_divers_centimes: prix_centimes ?? sansPrix } as LigneBuild;
  }
  // Pièce illisible : la ligne reste, sans pièce. Sinon, une carte qui intègre ce rôle serait lue à sa place.
  return { role, quantite, piece: lisible ? { ...instantane, categorie: role } : undefined } as LigneBuild;
}

/** Le rôle suffit à dire ce qui manque : une batterie illisible laisse connu le poids sans batterie. */
const lireIllisible = ({ role }: LigneIllisible): LigneBuild =>
  role === undefined || role === 'divers' ? LIGNE_ILLISIBLE : { role, quantite: 1, piece: undefined };

/**
 * Quad sous la forme attendue par `poidsTotal` et `prixTotal`, avec leurs règles : moteurs et hélices × 4,
 * carte tout-en-un comptée une fois. `lecture` vient de `quads.listerPieces` : ses lignes illisibles sont
 * comptées comme telles. Un divers à qui le pilote a donné un prix sur la fiche est compté.
 */
export function quadResolu({ id, nom }: Pick<LigneQuad, 'id' | 'nom'>, lecture: Lecture<LigneQuadPiece>): BuildResolu {
  return { id, nom, lignes: [...lecture.lignes.map(lireCopie), ...lecture.illisibles.map(lireIllisible)] };
}
