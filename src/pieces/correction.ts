/**
 * Corrections du pilote (CAT-3, ADR 0012) : fonctions pures.
 *
 * Une correction ne contient que les valeurs changées ; une donnée absente (ou `null`) veut dire
 * « non corrigée ». Elle est appliquée à la lecture, donc à tous les builds.
 */
import { type CategoriePiece, type PieceCatalogue, schemasCaracteristiques } from '@/catalogue/schema';
import type { Piece } from '@/domaine/modele/piece';

/** Valeurs du pilote pour une pièce du catalogue ; `caracteristiques` peut être abîmé en base. */
export interface ValeursPilote {
  poids_g?: number | null;
  prix_centimes?: number | null;
  caracteristiques?: unknown;
}

/** Seulement ce qui diffère du catalogue. */
export interface Correction {
  poids_g: number | null;
  prix_centimes: number | null;
  caracteristiques: Record<string, unknown>;
}

export interface PieceFusionnee {
  piece: Piece;
  /** Champs dont la valeur vient du pilote ; des champs liés y sont tous, même celui qui n'a pas changé. */
  champsCorriges: readonly string[];
  /** Vrai si les caractéristiques corrigées sont illisibles ou refusées par le schéma : celles du catalogue sont gardées. */
  caracteristiquesRefusees: boolean;
}

/** Champs corrigés et rétablis ensemble : séparés, une mise à jour du catalogue pourrait inverser une plage. */
export const CHAMPS_LIES: readonly (readonly string[])[] = [
  ['s_min', 's_max'],
  ['tension_min_v', 'tension_max_v'],
  ['entraxe_moteur_mm', 'autres_entraxes_moteur_mm'],
  ['entraxe_mm', 'autres_entraxes_mm'],
];

/** `c_max` (065), `courant_annonce_a` (066) : le pilote corrige `c` ou `courant_continu_a`, qui passe avant. */
const NON_CORRIGEABLES: readonly string[] = ['roles_integres', 'poussee', 'c_max', 'courant_annonce_a'];

/** Seule case à cocher corrigeable : vraie ou absente dans une pièce, `false` dans une correction qui la décoche. */
const CASE = 'profil_3d';

const groupeDe = (champ: string) => CHAMPS_LIES.find((groupe) => groupe.includes(champ)) ?? [champ];

/**
 * Objet simple. Une clé `__proto__` le fait refuser : selon le compilateur, `{ ...valeur }` la copie ou
 * change le prototype, et le schéma ne la verrait plus.
 */
export const estObjetSimple = (valeur: unknown): valeur is Record<string, unknown> =>
  Object.prototype.toString.call(valeur) === '[object Object]' && !Object.hasOwn(valeur as object, '__proto__');

/** Nombres, textes et listes de nombres ou de textes : leur écriture JSON suffit à les comparer. */
const egales = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const estPoidsValable = (valeur: unknown): valeur is number =>
  typeof valeur === 'number' && Number.isFinite(valeur) && valeur > 0;
/** Un prix de 0 est valable : pile achetée en lot, notée sur une seule carte (ADR 0011). */
export const estPrixValable = (valeur: unknown): valeur is number => Number.isSafeInteger(valeur) && (valeur as number) >= 0;

export function caracteristiquesValables(categorie: CategoriePiece, caracteristiques: unknown): boolean {
  return schemasCaracteristiques[categorie].safeParse(caracteristiques).success;
}

/** Caractéristiques du pilote qui diffèrent du catalogue, groupes liés entiers. */
function caracteristiquesChangees(origine: PieceCatalogue, saisies: Record<string, unknown>) {
  const catalogue: Record<string, unknown> = origine.caracteristiques;
  const remplies = Object.fromEntries(
    Object.entries(saisies).filter(
      ([champ, valeur]) =>
        valeur !== null &&
        valeur !== undefined &&
        !NON_CORRIGEABLES.includes(champ) &&
        !(champ === CASE && valeur === false && catalogue[CASE] === undefined),
    ),
  );
  const champs = [...new Set(Object.keys(remplies).flatMap(groupeDe))].filter((champ) =>
    groupeDe(champ).some((lie) => !egales(catalogue[lie], remplies[lie])),
  );
  const valeurs = Object.fromEntries(Object.entries(remplies).filter(([champ]) => champs.includes(champ)));
  return { champs, valeurs };
}

/** Ne garde de la saisie que ce qui diffère du catalogue : le reste continuera de suivre ses mises à jour. */
export function extraireCorrection(origine: PieceCatalogue, saisie: ValeursPilote): Correction {
  const { poids_g = null, prix_centimes = null, caracteristiques } = saisie;
  return {
    poids_g: poids_g === origine.poids_g ? null : poids_g,
    prix_centimes,
    caracteristiques: caracteristiquesChangees(origine, estObjetSimple(caracteristiques) ? caracteristiques : {}).valeurs,
  };
}

/** Pièce du catalogue avec les valeurs du pilote. Un poids ou un prix qui n'en est pas un est ignoré. */
export function appliquerCorrection(origine: PieceCatalogue, correction: ValeursPilote): PieceFusionnee {
  const champsCorriges: string[] = [];
  // Le catalogue est assignable à `Piece` (vérifié par `catalogue-assignable.test.ts`).
  let piece: Piece = origine;

  if (estPoidsValable(correction.poids_g) && correction.poids_g !== origine.poids_g) {
    piece = { ...piece, poids_g: correction.poids_g };
    champsCorriges.push('poids_g');
  }
  if (estPrixValable(correction.prix_centimes)) {
    piece = { ...piece, prix_centimes: correction.prix_centimes };
    champsCorriges.push('prix_centimes');
  }

  const { caracteristiques } = correction;
  if (!estObjetSimple(caracteristiques)) {
    return { piece, champsCorriges, caracteristiquesRefusees: caracteristiques !== undefined };
  }
  const { champs, valeurs } = caracteristiquesChangees(origine, caracteristiques);
  if (champs.length === 0) {
    return { piece, champsCorriges, caracteristiquesRefusees: false };
  }
  const gardees = Object.entries(origine.caracteristiques).filter(([champ]) => !champs.includes(champ));
  const fusion: Record<string, unknown> = { ...Object.fromEntries(gardees), ...valeurs };
  if (fusion[CASE] === false) delete fusion[CASE];
  if (!caracteristiquesValables(origine.categorie, fusion)) {
    return { piece, champsCorriges, caracteristiquesRefusees: true };
  }
  return {
    // Le schéma de la catégorie vient d'accepter ces caractéristiques.
    piece: { ...piece, caracteristiques: fusion } as Piece,
    champsCorriges: [...champsCorriges, ...champs],
    caracteristiquesRefusees: false,
  };
}
