/** Pièces ajoutées par le pilote (CAT-2) : enregistrement, modification, retrait. */
import type { CategoriePiece } from '@/catalogue/schema';
import type { Depots } from '@/donnees/depots';

import { caracteristiquesValables, estObjetSimple, estPoidsValable, estPrixValable } from './correction';

/** Pièce complète ; une donnée inconnue est `null`, ou absente des caractéristiques. */
export interface PieceAjoutee {
  categorie: CategoriePiece;
  nom: string;
  marque: string | null;
  poids_g: number;
  prix_centimes: number | null;
  caracteristiques: Record<string, unknown>;
}

/** Pièce refusée : rien n'a été enregistré. Le formulaire contrôle avant ; ceci est le dernier rempart. */
export class ErreurPieceInvalide extends Error {
  constructor(readonly champ: keyof PieceAjoutee) {
    super(`Pièce refusée : ${champ}`);
    this.name = 'ErreurPieceInvalide';
  }
}

type DepotPieces = Pick<Depots, 'piecesPerso'>;

function exigerValable({ categorie, nom, poids_g, prix_centimes, caracteristiques }: PieceAjoutee) {
  if (nom.trim() === '') throw new ErreurPieceInvalide('nom');
  if (!estPoidsValable(poids_g)) throw new ErreurPieceInvalide('poids_g');
  if (prix_centimes !== null && !estPrixValable(prix_centimes)) throw new ErreurPieceInvalide('prix_centimes');
  if (!estObjetSimple(caracteristiques) || !caracteristiquesValables(categorie, caracteristiques)) {
    throw new ErreurPieceInvalide('caracteristiques');
  }
}

/** Rend l'identifiant de la nouvelle pièce. */
export async function ajouterPiece(depots: DepotPieces, piece: PieceAjoutee): Promise<string> {
  exigerValable(piece);
  return (await depots.piecesPerso.creer(piece)).id;
}

/** Remplace toutes les valeurs de la pièce ; les builds qui l'utilisent suivent. */
export async function modifierPieceAjoutee(depots: DepotPieces, id: string, piece: PieceAjoutee): Promise<void> {
  exigerValable(piece);
  await depots.piecesPerso.modifier(id, piece);
}

/** La pièce n'est plus proposée. Elle n'est jamais supprimée : « Annuler » la remet telle quelle. */
export async function retirerPieceAjoutee(depots: DepotPieces, id: string): Promise<void> {
  await depots.piecesPerso.archiver(id);
}

export async function remettrePieceAjoutee(depots: DepotPieces, id: string): Promise<void> {
  await depots.piecesPerso.restaurer(id);
}
