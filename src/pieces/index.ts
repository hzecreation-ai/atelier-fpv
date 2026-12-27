/**
 * Pièces prêtes à l'emploi (ADR 0012) : catalogue, pièces ajoutées par le pilote et corrections.
 * Les écrans passent par ici et ne fusionnent jamais eux-mêmes.
 *
 * `chargerPieces` lit la base une fois ; listes, recherche, fiche et builds sont ensuite calculés en
 * mémoire. Relire après chaque écriture, et à l'ouverture d'un écran. Dans `enTransaction`, donner les
 * dépôts reçus en paramètre.
 */
import { type Catalogue, chargerCatalogue, normaliser, texteCherchable } from '@/catalogue/chargeur';
import { CATEGORIES, type CategoriePiece, type ClasseQuad, type PieceCatalogue } from '@/catalogue/schema';
import type { BuildResolu, LigneBuild as LigneResolue } from '@/domaine/modele/build';
import type { Piece } from '@/domaine/modele/piece';
import type { creerDepots, Depots } from '@/donnees/depots';
import type { LignePiecePersoBrute } from '@/donnees/depots/piecesPerso';
import type { LigneBuild, LigneBuildPiece, RefType, Role } from '@/donnees/types';

import {
  appliquerCorrection,
  caracteristiquesValables,
  estObjetSimple,
  estPoidsValable,
  estPrixValable,
  extraireCorrection,
  type ValeursPilote,
} from './correction';
import { empreintePoussee, estPousseeAVerifier } from './poussee';

export {
  ajouterPiece,
  ErreurPieceInvalide,
  modifierPieceAjoutee,
  remettrePieceAjoutee,
  retirerPieceAjoutee,
  type PieceAjoutee,
} from './ajout';
export { CHAMPS_LIES, type ValeursPilote } from './correction';

export type PieceDeCategorie<C extends CategoriePiece> = Extract<Piece, { categorie: C }>;

export interface PiecePrete<C extends CategoriePiece = CategoriePiece> {
  /** Valeurs à afficher et à calculer, correction comprise. `retiree` : plus proposée au choix. */
  piece: PieceDeCategorie<C>;
  /** Mention d'origine : `perso` = ajoutée par le pilote. */
  origine: 'catalogue' | 'corrigee' | 'perso';
  /** Référence à enregistrer dans un build : celle du catalogue, même pour une pièce corrigée. */
  reference: { ref_type: RefType; ref_id: string };
  /** Pièce d'origine, avec sa source et ses réserves ; absente pour une pièce ajoutée. */
  catalogue?: PieceCatalogue;
  /** Champs dont la valeur vient du pilote : `poids_g`, `prix_centimes`, caractéristiques. */
  champsCorriges: readonly string[];
  /** Correction en partie abîmée : ses caractéristiques sont ignorées, celles du catalogue sont montrées. */
  caracteristiquesRefusees: boolean;
}

export interface FiltrePieces<C extends CategoriePiece = CategoriePiece> {
  categorie?: C;
  /** Ne masque jamais une pièce ajoutée : elle n'a pas de taille connue. */
  classe?: ClasseQuad;
}

export interface BuildPret {
  /** Pour le moteur. Une pièce introuvable ou illisible y garde sa ligne, avec `piece` vide. */
  build: BuildResolu;
  /** Mêmes lignes, dans le même ordre, pour l'écran ; `prete` absente : divers, ou pièce introuvable. */
  lignes: readonly { ligne: LigneBuildPiece; prete?: PiecePrete }[];
  /** Rôles dont la pièce est introuvable ou illisible. */
  introuvables: readonly Role[];
  /** Poussée saisie pour un autre moteur, une autre hélice ou un autre S. Simple avis : elle sert toujours aux calculs. */
  pousseeAVerifier: boolean;
}

export interface Pieces {
  /** Pièces ajoutées abîmées en base, hors pièces retirées : à signaler, elles ne sont dans aucune liste. */
  illisibles: number;
  /** Pièces proposées au choix, par nom ; chaque mot est cherché dans le nom, la marque ou le taux maximal, sans accents ni casse. */
  rechercher<C extends CategoriePiece = CategoriePiece>(texte: string, filtre?: FiltrePieces<C>): PiecePrete<C>[];
  /** Pièces ajoutées et pièces corrigées, par nom. */
  mesPieces(): PiecePrete[];
  /** Rend aussi une pièce retirée : un build peut encore y renvoyer. */
  lire(refType: RefType, refId: string): PiecePrete | undefined;
  /** Associe un build à ses pièces, lues par `depots.builds`. */
  resoudre(build: LigneBuild, lignes: readonly LigneBuildPiece[]): BuildPret;
}

const estCategorie = (valeur: string): valeur is CategoriePiece => (CATEGORIES as readonly string[]).includes(valeur);

/** Copie sans les champs `null` : le moteur attend une donnée absente. */
type SansNul<T> = { [K in keyof T as null extends T[K] ? never : K]: T[K] } & {
  [K in keyof T as null extends T[K] ? K : never]?: NonNullable<T[K]>;
};
const sansNul = <T extends object>(objet: T) =>
  Object.fromEntries(Object.entries(objet).filter(([, valeur]) => valeur !== null)) as SansNul<T>;

function preparerCatalogue(origine: PieceCatalogue, correction: LignePiecePersoBrute | undefined): PiecePrete {
  const { piece, champsCorriges, caracteristiquesRefusees } = appliquerCorrection(origine, correction ?? {});
  return {
    piece,
    origine: champsCorriges.length > 0 || caracteristiquesRefusees ? 'corrigee' : 'catalogue',
    reference: { ref_type: 'catalogue', ref_id: origine.id },
    catalogue: origine,
    champsCorriges,
    caracteristiquesRefusees,
  };
}

/** `undefined` si la pièce est abîmée. */
function preparerAjoutee(ligne: LignePiecePersoBrute): PiecePrete | undefined {
  const { id, categorie, nom, marque, poids_g, prix_centimes, caracteristiques, archive } = ligne;
  if (!estCategorie(categorie) || !caracteristiquesValables(categorie, caracteristiques)) return undefined;
  return {
    piece: {
      ...sansNul({ id, categorie, nom, marque, poids_g, prix_centimes }),
      caracteristiques,
      ...(archive === 1 && { retiree: true }),
      // Le schéma de la catégorie vient d'accepter ces caractéristiques.
    } as Piece,
    origine: 'perso',
    reference: { ref_type: 'perso', ref_id: id },
    champsCorriges: [],
    caracteristiquesRefusees: false,
  };
}

interface Entree {
  prete: PiecePrete;
  nom: string;
  /** Nom, marque et taux maximal normalisés, pour la recherche. */
  texte: string;
}

/** Trie par nom et prépare la recherche. */
function indexer(pretes: readonly PiecePrete[]): Entree[] {
  return pretes
    .map((prete) => ({
      prete,
      nom: normaliser(prete.piece.nom),
      texte: texteCherchable(prete.piece),
    }))
    .sort((a, b) => (a.nom === b.nom ? 0 : a.nom < b.nom ? -1 : 1));
}

function creerPieces(lignes: readonly LignePiecePersoBrute[], catalogue: Catalogue): Pieces {
  const corrections = new Map<string, LignePiecePersoBrute>();
  /** Pièce du catalogue visée par chaque ligne de correction, même ancienne. */
  const origines = new Map<string, string>();
  const ajoutees = new Map<string, PiecePrete>();
  let illisibles = 0;

  for (const ligne of lignes) {
    if (ligne.id_catalogue_origine !== null) {
      origines.set(ligne.id, ligne.id_catalogue_origine);
      // Lignes de la plus ancienne à la plus récente : la dernière l'emporte.
      if (ligne.archive === 0) corrections.set(ligne.id_catalogue_origine, ligne);
      continue;
    }
    const prete = preparerAjoutee(ligne);
    if (prete) ajoutees.set(ligne.id, prete);
    else if (ligne.archive === 0) illisibles += 1;
  }

  const duCatalogue = new Map(
    catalogue.pieces.map((piece) => [piece.id, preparerCatalogue(piece, corrections.get(piece.id))]),
  );
  const index = indexer([...duCatalogue.values(), ...ajoutees.values()]);
  const proposees = index.filter(({ prete }) => !prete.piece.retiree);

  const lire = (refType: RefType, refId: string) =>
    refType === 'catalogue' ? duCatalogue.get(refId) : (ajoutees.get(refId) ?? duCatalogue.get(origines.get(refId) ?? ''));

  return {
    illisibles,
    rechercher<C extends CategoriePiece>(texte: string, { categorie, classe }: FiltrePieces<C> = {}) {
      const mots = normaliser(texte).split(' ');
      return proposees
        .filter(
          ({ prete, texte: indexe }) =>
            (categorie === undefined || prete.piece.categorie === categorie) &&
            (classe === undefined || !prete.catalogue || prete.catalogue.classes.includes(classe)) &&
            mots.every((mot) => indexe.includes(mot)),
        )
        .map(({ prete }) => prete as unknown as PiecePrete<C>);
    },
    // Une pièce corrigée reste ici même si le catalogue l'a retirée du choix : sa correction sert encore.
    mesPieces: () =>
      index
        .map(({ prete }) => prete)
        .filter(({ origine, piece }) => origine === 'corrigee' || (origine === 'perso' && !piece.retiree)),
    lire,
    resoudre(build, lignesBuild) {
      const resolues = lignesBuild.map((ligne) => {
        const trouvee =
          ligne.role !== 'divers' && ligne.ref_type !== null && ligne.ref_id !== null
            ? lire(ligne.ref_type, ligne.ref_id)
            : undefined;
        // Pièce d'une autre catégorie que son rôle (fichier modifié à la main) : le moteur la lirait de travers.
        return { ligne, prete: trouvee?.piece.categorie === ligne.role ? trouvee : undefined };
      });
      const { id, nom, notes, style_vol, poussee_saisie_g } = build;
      return {
        build: {
          ...sansNul({ id, nom, notes, style_vol, poussee_saisie_g }),
          lignes: resolues.map(({ ligne, prete }): LigneResolue => {
            const { role, quantite, libelle_divers, poids_divers_g } = ligne;
            return role === 'divers'
              ? { role, ...sansNul({ quantite, libelle_divers, poids_divers_g }) }
              : // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
                ({ role, quantite, piece: prete?.piece } as LigneResolue);
          }),
        },
        lignes: resolues,
        introuvables: resolues.filter(({ ligne, prete }) => ligne.role !== 'divers' && !prete).map(({ ligne }) => ligne.role),
        pousseeAVerifier: estPousseeAVerifier(build, empreintePoussee(resolues)),
      };
    },
  };
}

export async function chargerPieces(
  depots: Pick<Depots, 'piecesPerso'>,
  catalogue: Catalogue = chargerCatalogue(),
): Promise<Pieces> {
  return creerPieces(await depots.piecesPerso.lireToutes(), catalogue);
}

/** Un build et ses pièces, corrections comprises ; `null` si le build n'existe pas. */
export async function lireBuildPret(
  depots: Pick<Depots, 'builds' | 'piecesPerso'>,
  buildId: string,
  catalogue?: Catalogue,
): Promise<BuildPret | null> {
  const build = await depots.builds.lire(buildId);
  if (build === null) return null;
  const lignes = await depots.builds.listerPieces(buildId);
  return (await chargerPieces(depots, catalogue)).resoudre(build, lignes);
}

/** Saisie refusée : rien n'a été enregistré. Le formulaire contrôle avant ; ceci est le dernier rempart. */
export class ErreurCorrectionInvalide extends Error {
  constructor(readonly champ: 'poids_g' | 'prix_centimes' | 'caracteristiques') {
    super(`Correction refusée : ${champ}`);
    this.name = 'ErreurCorrectionInvalide';
  }
}

/**
 * Enregistre toutes les valeurs voulues par le pilote pour une pièce du catalogue ; elles remplacent
 * sa correction précédente. Une valeur absente, `null` ou égale à celle du catalogue n'est pas corrigée.
 * S'il ne reste rien, la correction est effacée. `caracteristiques` : un objet, ou rien.
 */
export async function corrigerPiece(
  depots: Pick<Depots, 'piecesPerso'>,
  idCatalogue: string,
  saisie: ValeursPilote,
  catalogue: Catalogue = chargerCatalogue(),
): Promise<void> {
  const origine = catalogue.pieceParId(idCatalogue);
  if (!origine) throw new Error(`Pièce du catalogue introuvable : ${idCatalogue}`);
  // Avant l'extraction, qui lirait « rien » et effacerait la correction précédente.
  if (saisie.caracteristiques !== undefined && !estObjetSimple(saisie.caracteristiques)) {
    throw new ErreurCorrectionInvalide('caracteristiques');
  }
  const correction = extraireCorrection(origine, saisie);
  if (correction.poids_g !== null && !estPoidsValable(correction.poids_g)) throw new ErreurCorrectionInvalide('poids_g');
  if (correction.prix_centimes !== null && !estPrixValable(correction.prix_centimes)) {
    throw new ErreurCorrectionInvalide('prix_centimes');
  }
  if (appliquerCorrection(origine, correction).caracteristiquesRefusees) {
    throw new ErreurCorrectionInvalide('caracteristiques');
  }
  const { categorie, nom } = origine;
  await depots.piecesPerso.enregistrerCorrection({ ...correction, id_catalogue_origine: idCatalogue, categorie, nom });
}

/** « Tout rétablir » : la pièce reprend les valeurs du catalogue dans tous les builds. */
export const retablirPiece = (depots: Pick<Depots, 'piecesPerso'>, idCatalogue: string): Promise<void> =>
  depots.piecesPerso.effacerCorrection(idCatalogue);

/** Poussée refusée : rien n'a été enregistré. Le formulaire contrôle avant ; ceci est le dernier rempart. */
export class ErreurPousseeInvalide extends Error {
  constructor() {
    super('Poussée refusée');
    this.name = 'ErreurPousseeInvalide';
  }
}

type DepotsOuverts = Pick<ReturnType<typeof creerDepots>, 'enTransaction'>;

/** Pièces relues dans la transaction de l'écriture : l'empreinte est celle du build au même instant. */
async function exigerBuildPret(tx: Pick<Depots, 'builds' | 'piecesPerso'>, buildId: string, catalogue?: Catalogue) {
  const pret = await lireBuildPret(tx, buildId, catalogue);
  if (!pret) throw new Error(`Build introuvable : ${buildId}`);
  return pret;
}

/** Enregistre la poussée d'UN moteur, avec les pièces pour lesquelles elle est saisie. */
export async function saisirPoussee(
  depots: DepotsOuverts,
  buildId: string,
  poussee_saisie_g: number,
  catalogue?: Catalogue,
): Promise<void> {
  if (!Number.isFinite(poussee_saisie_g) || poussee_saisie_g <= 0) throw new ErreurPousseeInvalide();
  await depots.enTransaction(async (tx) => {
    const { lignes } = await exigerBuildPret(tx, buildId, catalogue);
    await tx.builds.modifier(buildId, { poussee_saisie_g, poussee_saisie_pour: empreintePoussee(lignes) });
  });
}

/** « La garder » : la valeur vaut aussi pour les pièces d'aujourd'hui. Sans poussée saisie, ne fait rien. */
export const garderPoussee = (
  depots: DepotsOuverts,
  buildId: string,
  catalogue?: Catalogue,
): Promise<void> =>
  depots.enTransaction(async (tx) => {
    const { build, lignes } = await exigerBuildPret(tx, buildId, catalogue);
    if (build.poussee_saisie_g === undefined) return;
    await tx.builds.modifier(buildId, { poussee_saisie_pour: empreintePoussee(lignes) });
  });

/** « Retirer ma valeur » : le calcul revient au tableau de poussée, s'il y en a un. */
export const retirerPoussee = (depots: Pick<Depots, 'builds'>, buildId: string): Promise<void> =>
  depots.builds.modifier(buildId, { poussee_saisie_g: null, poussee_saisie_pour: null });
