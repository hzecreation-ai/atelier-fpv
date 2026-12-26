/**
 * Change une pièce d'un quad (QUAD-3). La pièce et sa ligne d'historique s'écrivent ensemble ; la copie est faite dans la
 * même transaction, d'après ce qui est en base et non ce qu'un écran montrait.
 */
import type { CategoriePiece } from '@/catalogue/schema';
import { NOMBRE_MOTEURS } from '@/domaine/parametres';
import type { creerDepots, Depots } from '@/donnees/depots';
import type { AnnulationChangement, NouvellePieceQuad } from '@/donnees/depots/quads';
import type { Role } from '@/donnees/types';
import { ajouterPiece, chargerPieces, type PieceAjoutee, type PiecePrete } from '@/pieces';

import { copierPiece } from './index';

/** Ce qui vient d'être fait, pour le dire et pouvoir l'annuler. */
export interface Changement {
  role: Role;
  /** Une pièce était montée, une pièce l'est maintenant. */
  avant: boolean;
  apres: boolean;
  /** `null` : l'ancienne pièce était illisible, elle ne peut pas revenir. */
  annulation: AnnulationChangement | null;
}

type Base = Pick<ReturnType<typeof creerDepots>, 'enTransaction'>;
type Transaction = Pick<Depots, 'quads' | 'piecesPerso'>;

/** À la place de `monteeId`, ou en plus s'il est absent. */
async function monter({ quads }: Pick<Depots, 'quads'>, quadId: string, piece: NouvellePieceQuad, monteeId?: string): Promise<Changement> {
  const { annulation } =
    monteeId === undefined ? await quads.ajouterPiece(quadId, piece) : await quads.remplacerPiece(monteeId, piece);
  return { role: piece.role, avant: monteeId !== undefined, apres: true, annulation };
}

/** Un rôle n'a qu'une pièce : celle qui y est déjà, même illisible, est remplacée. */
async function monterDansSonRole(
  tx: Transaction,
  quadId: string,
  role: CategoriePiece,
  { ref_type, ref_id }: PiecePrete['reference'],
  monteeId?: string,
) {
  const prete = (await chargerPieces(tx)).lire(ref_type, ref_id);
  if (prete?.piece.categorie !== role) throw new Error(`Pièce introuvable : ${ref_id}`);
  const { lignes, illisibles } = await tx.quads.listerPieces(quadId);
  const enPlace = monteeId ?? [...lignes, ...illisibles].find((ligne) => ligne.role === role)?.id;
  const quantite = role === 'moteur' || role === 'helice' ? NOMBRE_MOTEURS : 1;
  return monter(tx, quadId, copierPiece(role, quantite, prete), enPlace);
}

/** `monteeId` : pièce à remplacer. */
export const monterPiece = (depots: Base, quadId: string, role: CategoriePiece, reference: PiecePrete['reference'], monteeId?: string) =>
  depots.enTransaction((tx) => monterDansSonRole(tx, quadId, role, reference, monteeId));

/** Ajoute une pièce à « Mes pièces » et la monte : après un échec, réessayer ne l'ajoute pas deux fois. */
export const monterNouvellePiece = (depots: Base, quadId: string, piece: PieceAjoutee) =>
  depots.enTransaction(async (tx) => {
    const ref_id = await ajouterPiece(tx, piece);
    return monterDansSonRole(tx, quadId, piece.categorie, { ref_type: 'perso', ref_id });
  });

/** Valeurs de l'ensemble : la quantité n'a plus à les multiplier. */
export interface ValeursDivers {
  nom: string;
  poids_g: number | null;
  prix_centimes: number | null;
}

/** Un nom vide n'est pas un nom : la donnée est alors absente. */
const nomOuNul = (nom: string) => nom.trim() || null;

/** `monteeId` : divers à remplacer. */
export const monterDivers = (depots: Pick<Depots, 'quads'>, quadId: string, { nom, ...valeurs }: ValeursDivers, monteeId?: string) => {
  const instantane = Object.fromEntries(Object.entries({ nom: nomOuNul(nom), ...valeurs }).filter(([, valeur]) => valeur !== null));
  return monter(depots, quadId, { role: 'divers', quantite: 1, instantane }, monteeId);
};

/** « Corriger ici » pour un divers : ni ligne d'historique, ni autre fiche. */
export const corrigerDivers = ({ quads }: Pick<Depots, 'quads'>, monteeId: string, { nom, ...valeurs }: ValeursDivers) =>
  quads.corrigerPiece(monteeId, { nom: nomOuNul(nom), ...valeurs, quantite: 1 });

export const demonter = async ({ quads }: Pick<Depots, 'quads'>, monteeId: string, role: Role): Promise<Changement> => ({
  role,
  avant: true,
  apres: false,
  annulation: (await quads.retirerPiece(monteeId)).annulation,
});
