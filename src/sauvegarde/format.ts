/**
 * Format du fichier de sauvegarde (architecture §7, ADR 0006), validé par zod.
 *
 * - Objets stricts : un champ inconnu ou absent est un défaut, que `tri.ts` traite et note.
 * - Les règles reprennent les contraintes de la base, et ajoutent ce que SQLite ne voit pas
 *   (code de batterie, dates, caractéristiques par catégorie).
 * - **Toute modification de ce fichier, des tables ou de `schemasCaracteristiques` qui refuserait
 *   une ancienne sauvegarde demande une nouvelle `VERSION_FORMAT` et une étape dans `migrations.ts`.**
 *   `reference-v1.json` et `reference-v2.json` (tests/sauvegarde) le vérifient.
 *
 * Fichier pur : aucun import de React, React Native ou Expo.
 */
import { z } from 'zod';

import { CATEGORIES, schemasCaracteristiques } from '@/catalogue/schema';
import { estCodeBatterie } from '@/domaine/batteries/code';
import { CHIMIES_BATTERIE, ETATS_BATTERIE } from '@/domaine/modele/batterie';
import { FACTEURS_STYLE_VOL, type StyleVol } from '@/domaine/parametres';
import { type DonneesPilote, type LigneBrute, NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';

export const FORMAT = 'atelier-fpv-sauvegarde';
export const VERSION_FORMAT = 2;

/**
 * En caractères. Une photo réduite (1 200 px, ticket 021) en fait environ 300 000 : la place d'environ 160 quads avec
 * photo.
 */
export const TAILLE_MAX = 50_000_000;

/**
 * Caractères sûrs seulement : l'identifiant d'un quad sert aussi à nommer sa photo. `__proto__` est
 * refusé : c'est aussi une clé de `photos`, et l'import refuse un fichier qui la contient (BUG-004).
 */
const id = z.string().regex(/^(?!__proto__$)[A-Za-z0-9_-]{1,100}$/);
export const estId = (valeur: unknown): valeur is string => id.safeParse(valeur).success;

export const estObjet = (valeur: unknown): valeur is LigneBrute =>
  typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);

const texte = z.string();
const texteNonVide = texte.min(1);
/** Date et heure ISO 8601 en UTC, ex. « 2026-12-18T20:15:00.000Z ». */
const instant = z.iso.datetime();
/** Date saisie par le pilote : jour seul, ou date et heure. */
const jour = z.union([z.iso.date(), instant]);
const booleen = z.union([z.literal(0), z.literal(1)]);
// zod refuse NaN et Infinity dans tous les nombres.
const positif = z.number().positive();
const positifOuNul = z.number().nonnegative();
const entierPositif = z.int().positive();
const entierPositifOuNul = z.int().nonnegative();

const styleVol = z.enum(Object.keys(FACTEURS_STYLE_VOL) as StyleVol[]);
const role = z.enum([...CATEGORIES, 'divers']);
const reference = { ref_type: z.enum(['catalogue', 'perso']).nullable(), ref_id: id.nullable() };

/**
 * Copie figée d'une pièce : seuls les champs communs sont contrôlés. Ses caractéristiques peuvent
 * suivre un schéma plus ancien que celui d'aujourd'hui, et ne doivent pas bloquer une sauvegarde.
 */
const instantane = z.looseObject({
  nom: texte.nullish(),
  poids_g: positifOuNul.nullish(),
  prix_centimes: entierPositifOuNul.nullish(),
  caracteristiques: z.record(texte, z.unknown()).nullish(),
});

/**
 * Caractéristiques d'une correction (ADR 0012) : chaque champ est contrôlé, pas les règles entre champs.
 * Elle n'a que les champs corrigés, ex. `courant_continu_a` sans le `roles_integres` de la carte.
 * `profil_3d: false` y décoche la case d'une hélice que le catalogue classe en vol 3D (ticket 048).
 */
const SCHEMAS_CORRECTION = Object.fromEntries(
  CATEGORIES.map((categorie) => [
    categorie,
    z.strictObject({
      ...schemasCaracteristiques[categorie].shape,
      ...(categorie === 'helice' && { profil_3d: z.boolean().optional() }),
    }),
  ]),
);

type LigneAReference = { role: string; ref_type: string | null; ref_id: string | null };
const referenceComplete = (l: LigneAReference) => (l.ref_type === null) === (l.ref_id === null);
/** Seul un « divers » peut être saisi librement, sans pièce derrière. */
const referencePresente = (l: LigneAReference) => l.ref_id !== null || l.role === 'divers';

/** Une ligne de chaque table ; le compilateur vérifie l'accord avec les types de la base. */
export const SCHEMAS_LIGNES = {
  piecesPerso: z
    .strictObject({
      id,
      categorie: z.enum(CATEGORIES),
      nom: texteNonVide,
      marque: texte.nullable(),
      poids_g: positifOuNul.nullable(),
      prix_centimes: entierPositifOuNul.nullable(),
      caracteristiques: z.record(texte, z.unknown()),
      source_texte: texte.nullable(),
      id_catalogue_origine: id.nullable(),
      cree_le: instant,
      modifie_le: instant,
      archive: booleen,
    })
    .refine(
      (p) => {
        const schemas = p.id_catalogue_origine === null ? schemasCaracteristiques : SCHEMAS_CORRECTION;
        return schemas[p.categorie].safeParse(p.caracteristiques).success;
      },
      { path: ['caracteristiques'] },
    )
    .refine((p) => p.poids_g !== null || p.id_catalogue_origine !== null, { path: ['poids_g'] }),
  builds: z.strictObject({
    id,
    nom: texte,
    notes: texte.nullable(),
    style_vol: styleVol.nullable(),
    poussee_saisie_g: positif.nullable(),
    poussee_saisie_pour: texte.nullable(),
    cree_le: instant,
    modifie_le: instant,
  }),
  buildPieces: z
    .strictObject({
      id,
      build_id: id,
      role,
      ...reference,
      quantite: entierPositif,
      libelle_divers: texte.nullable(),
      poids_divers_g: positifOuNul.nullable(),
    })
    .refine(referenceComplete, { path: ['ref_id'] })
    .refine(referencePresente, { path: ['ref_id'] }),
  quads: z.strictObject({
    id,
    nom: texte,
    photo_chemin: texte.nullable(),
    build_origine_id: id.nullable(),
    date_construction: jour.nullable(),
    poids_pese_g: positif.nullable(),
    poids_pese_le: instant.nullable(),
    notes: texte.nullable(),
    style_vol: styleVol.nullable(),
    cree_le: instant,
    modifie_le: instant,
    archive: booleen,
  }),
  quadPieces: z
    .strictObject({ id, quad_id: id, role, ...reference, quantite: entierPositif, instantane })
    .refine(referenceComplete, { path: ['ref_id'] })
    .refine(referencePresente, { path: ['ref_id'] }),
  quadHistorique: z
    .strictObject({
      id,
      quad_id: id,
      date: instant,
      role,
      piece_retiree: instantane.nullable(),
      piece_posee: instantane.nullable(),
      note: texte.nullable(),
    })
    .refine((h) => h.piece_retiree !== null || h.piece_posee !== null, { path: ['piece_posee'] }),
  batteries: z.strictObject({
    id,
    code: texte.refine(estCodeBatterie),
    numero: texteNonVide,
    nom: texte.nullable(),
    s: entierPositif,
    capacite_mah: entierPositif,
    c: positif.nullable(),
    chimie: z.enum(CHIMIES_BATTERIE).nullable(),
    marque: texte.nullable(),
    date_achat: jour.nullable(),
    prix_centimes: entierPositifOuNul.nullable(),
    poids_g: positifOuNul.nullable(),
    etat: z.enum(ETATS_BATTERIE),
    chargee_depuis: instant.nullable(),
    cree_le: instant,
    modifie_le: instant,
  }),
  cycles: z.strictObject({
    id,
    batterie_id: id,
    date: instant,
    quad_id: id.nullable(),
    duree_vol_s: entierPositifOuNul.nullable(),
    tension_repos_mv_par_element: entierPositif.nullable(),
    annule: booleen,
  }),
  batteriesQuads: z.strictObject({ batterie_id: id, quad_id: id }),
  resistancesInternes: z.strictObject({
    id,
    batterie_id: id,
    date: instant,
    valeur_totale_mohm: positif,
    valeurs_par_element_mohm: z.array(z.number()).nullable(),
  }),
  evenementsBatteries: z
    .strictObject({
      id,
      batterie_id: id,
      date: instant,
      type: z.enum(['etat', 'chargee', 'stockage']),
      valeur: texte.nullable(),
    })
    .refine((e) => e.type !== 'etat' || e.valeur === null || z.enum(ETATS_BATTERIE).safeParse(e.valeur).success, {
      path: ['valeur'],
    }),
  // Valeurs libres : celui qui lit un réglage retombe sur sa valeur par défaut s'il n'est pas valable.
  reglages: z.strictObject({ cle: id, valeur: texte }),
} satisfies { [N in NomTable]: z.ZodType<DonneesPilote[N][number]> };

/** Lignes qui renvoient à une autre table ; `perso` : seulement si `ref_type` vaut « perso ». */
export const RENVOIS: Readonly<
  Partial<Record<NomTable, readonly { colonne: string; cible: NomTable; perso?: true }[]>>
> = {
  buildPieces: [
    { colonne: 'build_id', cible: 'builds' },
    { colonne: 'ref_id', cible: 'piecesPerso', perso: true },
  ],
  quads: [{ colonne: 'build_origine_id', cible: 'builds' }],
  // Pas de renvoi sur `ref_id` : la copie suffit au quad. Écartée avec sa pièce ajoutée, la ligne laisserait
  // un poids trop faible se dire complet (BUG-014). Un build n'a pas de copie, il a besoin de la pièce.
  quadPieces: [{ colonne: 'quad_id', cible: 'quads' }],
  quadHistorique: [{ colonne: 'quad_id', cible: 'quads' }],
  cycles: [
    { colonne: 'batterie_id', cible: 'batteries' },
    { colonne: 'quad_id', cible: 'quads' },
  ],
  batteriesQuads: [
    { colonne: 'batterie_id', cible: 'batteries' },
    { colonne: 'quad_id', cible: 'quads' },
  ],
  resistancesInternes: [{ colonne: 'batterie_id', cible: 'batteries' }],
  evenementsBatteries: [{ colonne: 'batterie_id', cible: 'batteries' }],
};

/** Colonnes dont l'ensemble doit être unique, en plus de `id`. Un build ou un quad peut avoir plusieurs « divers ». */
export const UNICITES: Readonly<Partial<Record<NomTable, readonly { colonnes: readonly string[]; saufDivers?: true }[]>>> = {
  buildPieces: [{ colonnes: ['build_id', 'role'], saufDivers: true }],
  quadPieces: [{ colonnes: ['quad_id', 'role'], saufDivers: true }],
  batteries: [{ colonnes: ['code'] }],
  batteriesQuads: [{ colonnes: ['batterie_id', 'quad_id'] }],
  reglages: [{ colonnes: ['cle'] }],
};

/** Image JPEG en base64 : les octets FF D8 FF donnent toujours « /9j/ ». */
export function estPhotoValide(photo: unknown): photo is string {
  return (
    typeof photo === 'string' &&
    photo.length % 4 === 0 &&
    photo.startsWith('/9j/') &&
    /^[A-Za-z0-9+/]*={0,2}$/.test(photo)
  );
}

/** Longueur maximale du nom repris dans un manque, en caractères. */
export const NOM_MAX = 100;

/** Donnée absente de la sauvegarde, notée dans le fichier (réponse 3 du PO, ticket 011). */
export interface Manque {
  /** `null` : entrée elle-même abîmée dans le fichier, un manque dont on ne sait rien. */
  table: NomTable | null;
  /** Identifiant de la ligne, clé du réglage ou `batterie/quad` pour une association ; `null` s'il est illisible. */
  id: string | null;
  /** Numéro ou nom à montrer au pilote (celui du parent pour une pièce, un cycle…) ; `null` s'il est illisible. */
  nom: string | null;
  /** Colonne fautive, « photo », ou « ? » pour un champ inconnu ou une ligne entière. */
  champ: string;
  /** `champ_vide` : la ligne est gardée sans ce champ ; `ligne_ecartee` : elle n'est pas dans la sauvegarde. */
  effet: 'champ_vide' | 'ligne_ecartee';
}

export const MANQUE_ANONYME: Manque = { table: null, id: null, nom: null, champ: '?', effet: 'champ_vide' };

/** Un identifiant, ou deux séparés par « / ». */
const idManque = z.string().refine((valeur) => {
  const parties = valeur.split('/', 3);
  return parties.length <= 2 && parties.every(estId);
});
export const estIdManque = (valeur: unknown): valeur is string => idManque.safeParse(valeur).success;

export const schemaManque = z.strictObject({
  table: z.enum(NOMS_TABLES),
  id: idManque.nullable(),
  nom: texteNonVide.refine((nom) => Array.from(nom).length <= NOM_MAX).nullable(),
  champ: z.string().regex(/^([a-z_]{1,50}|\?)$/),
  effet: z.enum(['champ_vide', 'ligne_ecartee']),
}) satisfies z.ZodType<Manque>;

/** Enveloppe du fichier : seul un défaut ici le fait refuser. Lignes, photos et manques sont triés ensuite. */
export const schemaEnveloppe = z.strictObject({
  format: z.literal(FORMAT),
  versionFormat: entierPositif,
  versionAppli: texteNonVide.max(50),
  versionCatalogue: texteNonVide.max(50),
  exporteLe: instant,
  donnees: z.strictObject(
    Object.fromEntries(Object.keys(SCHEMAS_LIGNES).map((nom) => [nom, z.array(z.unknown())])) as Record<
      NomTable,
      z.ZodArray<z.ZodUnknown>
    >,
  ),
  /** Par identifiant de quad. */
  photos: z.record(z.string(), z.unknown()),
  manques: z.array(z.unknown()),
});

export interface Sauvegarde {
  format: typeof FORMAT;
  versionFormat: number;
  versionAppli: string;
  versionCatalogue: string;
  exporteLe: string;
  donnees: DonneesPilote;
  photos: Record<string, string>;
  /** Vide si la sauvegarde est complète. */
  manques: Manque[];
}
