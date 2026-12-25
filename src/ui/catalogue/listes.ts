/** Listes du catalogue : ordre des catégories, tri par nom, comptes. */
import { normaliser, type Catalogue } from '@/catalogue/chargeur';
import type { CategoriePiece, PieceCatalogue } from '@/catalogue/schema';

import type { TailleQuad } from './taille';

/** Ordre de la maquette 013, le même que celui des rôles d'un build. */
export const ORDRE_CATEGORIES = [
  'chassis',
  'moteur',
  'helice',
  'esc',
  'fc',
  'batterie',
  'camera',
  'vtx',
  'recepteur',
] as const satisfies readonly CategoriePiece[];

export const estCategorie = (texte: unknown): texte is CategoriePiece =>
  (ORDRE_CATEGORIES as readonly unknown[]).includes(texte);

const cles = new WeakMap<PieceCatalogue, string>();

/**
 * Clé de tri : nom sans accents ni casse, nombres comparés comme des nombres (« 900 » avant « 1700 »),
 * puis marque. Gardée en mémoire : `Intl.Collator` est trop lent sur Android pour trier à chaque lettre.
 */
function cleDeTri(piece: PieceCatalogue): string {
  let cle = cles.get(piece);
  if (cle === undefined) {
    cle = normaliser(`${piece.nom} ${piece.marque ?? ''}`).replace(/\d+/g, (nombre) => nombre.padStart(6, '0'));
    cles.set(piece, cle);
  }
  return cle;
}

export function trierParNom<P extends PieceCatalogue>(pieces: readonly P[]): P[] {
  return [...pieces].sort((a, b) => {
    const [x, y] = [cleDeTri(a), cleDeTri(b)];
    return x < y ? -1 : x > y ? 1 : 0;
  });
}

export function piecesDeCategorie(
  catalogue: Catalogue,
  categorie: CategoriePiece,
  recherche: string,
  taille: TailleQuad,
): PieceCatalogue[] {
  const classe = taille === 'toutes' ? undefined : taille;
  return trierParNom<PieceCatalogue>(catalogue.rechercher(recherche, { categorie, classe }));
}

export interface GroupeResultats {
  categorie: CategoriePiece;
  data: PieceCatalogue[];
}

/** Recherche dans tout le catalogue, sans filtre de taille ; seules les catégories avec un résultat. */
export function resultatsParCategorie(catalogue: Catalogue, recherche: string): GroupeResultats[] {
  return ORDRE_CATEGORIES.map((categorie) => ({
    categorie,
    data: piecesDeCategorie(catalogue, categorie, recherche, 'toutes'),
  })).filter(({ data }) => data.length > 0);
}

/** Ce que montrerait la liste de chaque catégorie, sans filtre ni recherche. */
export const compterParCategorie = (catalogue: Catalogue) =>
  ORDRE_CATEGORIES.map((categorie) => ({ categorie, nombre: catalogue.rechercher('', { categorie }).length }));
