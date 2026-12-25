/**
 * Chargement du catalogue embarqué et recherche en mémoire (architecture §6, CAT-1).
 * Lecture seule, sans réseau.
 */
import batterie from './donnees/batterie.json';
import camera from './donnees/camera.json';
import chassis from './donnees/chassis.json';
import esc from './donnees/esc.json';
import fc from './donnees/fc.json';
import helice from './donnees/helice.json';
import moteur from './donnees/moteur.json';
import recepteur from './donnees/recepteur.json';
import vtx from './donnees/vtx.json';
import {
  type CategoriePiece,
  type ClasseQuad,
  type PieceCatalogue,
  type PieceCatalogueDe,
  schemaFichierCatalogue,
} from './schema';

/** Contenu brut des fichiers de `donnees/`, un par catégorie. */
export const FICHIERS_CATALOGUE: Readonly<Record<CategoriePiece, unknown>> = {
  chassis,
  moteur,
  helice,
  esc,
  fc,
  batterie,
  camera,
  vtx,
  recepteur,
};

export interface FiltreRecherche<C extends CategoriePiece = CategoriePiece> {
  categorie?: C;
  classe?: ClasseQuad;
}

export interface Catalogue {
  versionCatalogue: string;
  /** Toutes les pièces, y compris celles marquées `retiree`. */
  pieces: readonly PieceCatalogue[];
  /** Retrouve aussi une pièce retirée : un ancien build peut y renvoyer. */
  pieceParId(id: string): PieceCatalogue | undefined;
  /**
   * Pièces dont le nom ou la marque contient chaque mot du texte, sans tenir compte des accents
   * ni de la casse. Texte vide : toutes les pièces du filtre. Les pièces retirées sont exclues.
   */
  rechercher<C extends CategoriePiece = CategoriePiece>(
    texte: string,
    filtre?: FiltreRecherche<C>,
  ): PieceCatalogueDe<C>[];
}

/**
 * Forme commune du texte cherché et des noms : minuscules, sans accents, espaces réduits, apostrophes et
 * guillemets droits (le clavier d'un iPhone les courbe). Entre deux chiffres, une virgule vaut un point
 * (« 2306,5 ») ; ailleurs, elle sépare deux mots (« xing, 2306 »).
 */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/(\d),(?=\d)/g, '$1.')
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Construit un catalogue à partir de fichiers bruts ; lève une erreur si l'un d'eux est mal formé. */
export function creerCatalogue(fichiers: readonly unknown[]): Catalogue {
  const lus = fichiers.map((fichier) => schemaFichierCatalogue.parse(fichier));
  const pieces = lus.flatMap((fichier) => fichier.pieces);
  const parId = new Map(pieces.map((piece) => [piece.id, piece]));
  const index = pieces
    .filter((piece) => !piece.retiree)
    .map((piece) => ({ piece, texte: normaliser(`${piece.marque ?? ''} ${piece.nom}`) }));

  return {
    versionCatalogue: lus[0]?.versionCatalogue ?? '',
    pieces,
    pieceParId: (id) => parId.get(id),
    rechercher<C extends CategoriePiece>(texte: string, filtre: FiltreRecherche<C> = {}) {
      const mots = normaliser(texte).split(' ');
      return index
        .filter(
          ({ piece, texte: indexe }) =>
            (filtre.categorie === undefined || piece.categorie === filtre.categorie) &&
            (filtre.classe === undefined || piece.classes.includes(filtre.classe)) &&
            mots.every((mot) => indexe.includes(mot)),
        )
        .map(({ piece }) => piece as PieceCatalogueDe<C>);
    },
  };
}

let catalogueEmbarque: Catalogue | undefined;

/** Catalogue livré avec l'appli, lu et validé une seule fois, au premier appel. */
export function chargerCatalogue(): Catalogue {
  catalogueEmbarque ??= creerCatalogue(Object.values(FICHIERS_CATALOGUE));
  return catalogueEmbarque;
}
