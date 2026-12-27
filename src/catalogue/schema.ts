/**
 * Format du catalogue embarqué (architecture §6, ADR 0005), validé par zod.
 *
 * - Une donnée inconnue est ABSENTE : tous les champs de `caracteristiques` sont facultatifs,
 *   le moteur affiche alors « donnée manquante » ou « non vérifié ».
 * - Les objets sont stricts : un champ mal orthographié est refusé, pas ignoré en silence.
 * - Ici, seulement la forme des données. Les bornes de plausibilité (unités) sont dans
 *   `verification.ts` : elles ne doivent pas bloquer une pièce saisie par le pilote.
 *
 * Fichier pur : aucun import de React, React Native ou Expo.
 */
import { z } from 'zod';

import { CHIMIES_BATTERIE } from '@/domaine/modele/batterie';

const nombrePositif = z.number().positive();
const texteNonVide = z.string().trim().min(1);

/** Écartement des trous de fixation, en mm : [largeur, longueur], ex. [30.5, 30.5]. */
const entraxe_mm = z.tuple([nombrePositif, nombrePositif]);

/** Trous de fixation d'un moteur ou d'une carte (contrôles 2 et 3) : le premier entraxe annoncé, puis les autres. */
const fixation = { entraxe_mm: entraxe_mm.optional(), autres_entraxes_mm: z.array(entraxe_mm).min(1).optional() };

/** Nombre d'éléments (S) d'une batterie. */
const nombreElements = z.number().int().positive();

/** Plage de S acceptée, bornes comprises (contrôle 5). */
const plageS = { s_min: nombreElements.optional(), s_max: nombreElements.optional() };

/** Plage de tension d'alimentation, quand le fabricant l'annonce en volts. */
const plageTension = { tension_min_v: nombrePositif.optional(), tension_max_v: nombrePositif.optional() };

function ordonne(min?: number, max?: number): boolean {
  return min === undefined || max === undefined || min <= max;
}

type Plages = { s_min?: number; s_max?: number; tension_min_v?: number; tension_max_v?: number };

function plagesOrdonnees(c: Plages): boolean {
  return ordonne(c.s_min, c.s_max) && ordonne(c.tension_min_v, c.tension_max_v);
}

const PLAGE_INVERSEE = 'plage inversée : le minimum dépasse le maximum';

/**
 * Formats de caméra (contrôle 7), du plus étroit au plus large ; largeur nominale entre les trous
 * de fixation : 14, 19, 20, 21 et 28 mm (besoins, CAL-5).
 */
export const formatCamera = z.enum(['nano', 'micro', '20mm', 'mini', 'standard']);

/** Rôles qu'une pièce assure en plus du sien (ADR 0011) : ne pas mettre le champ s'il n'y en a aucun. */
function rolesIntegres<const R extends readonly string[]>(roles: R) {
  return z
    .array(z.enum(roles))
    .min(1)
    .refine((liste) => new Set(liste).size === liste.length, { message: 'rôle intégré en double' });
}

/** Tailles de quad (décisions D10 et D21), dans l'ordre du filtre du catalogue. */
export const classeQuad = z.enum(['7po', '5po', '3.5po', '3po', '2.5po', '2po', '65mm', '75mm']);

/** Hélice de vol 3D : `true`, ou champ absent si elle est classique (ticket 048). Jamais déduit par l'appli. */
const profil_3d = z.literal(true).optional();

const pointPoussee = z.strictObject({
  gaz_pct: z.number().positive().max(100),
  /** Poussée d'UN moteur. */
  poussee_g: nombrePositif,
  /** Courant d'UN moteur. */
  courant_a: nombrePositif,
});

const tableauPoussee = z.strictObject({
  helice: z.strictObject({
    diametre_po: nombrePositif,
    pas_po: nombrePositif,
    pales: z.number().int().min(2),
    profil_3d,
  }),
  s: nombreElements,
  tension_v: nombrePositif.optional(),
  points: z
    .array(pointPoussee)
    .min(1)
    .refine((points) => points.every((p, i) => i === 0 || p.gaz_pct > points[i - 1].gaz_pct), {
      message: 'les points doivent être rangés par gaz_pct croissant, sans doublon',
    }),
});

/** Caractéristiques par catégorie ; réutilisables pour les pièces ajoutées par le pilote (CAT-2). */
export const schemasCaracteristiques = {
  chassis: z.strictObject({
    /** Diamètre MAXIMAL annoncé ; prioritaire sur la taille conseillée (contrôle 1). */
    helice_max_po: nombrePositif.optional(),
    /** Taille annoncée sans le mot maximum, ex. « propeller size: 5" » (contrôle 1). */
    helice_conseillee_po: nombrePositif.optional(),
    /** Entraxe de moteur percé dans les bras ; le premier annoncé s'il y en a plusieurs (contrôle 2). */
    entraxe_moteur_mm: entraxe_mm.optional(),
    /** Autres entraxes de moteur aussi acceptés, ex. 19 × 19 en plus de 16 × 16 (contrôle 2). */
    autres_entraxes_moteur_mm: z.array(entraxe_mm).min(1).optional(),
    /** Tous les entraxes acceptés pour la pile FC/ESC (contrôle 3). */
    entraxes_pile_mm: z.array(entraxe_mm).min(1).optional(),
    /** Formats de caméra acceptés (contrôle 7). */
    formats_camera: z.array(formatCamera).min(1).optional(),
  }),
  moteur: z
    .strictObject({
      /** Taille du stator : diamètre puis hauteur, ex. « 2207 » ou « 1303.5 ». */
      taille: z.string().regex(/^\d{4}(\.\d)?$/).optional(),
      kv: nombrePositif.optional(),
      ...fixation,
      /** Courant maximal annoncé sur la fiche (contrôles 4 et 8). */
      courant_max_a: nombrePositif.optional(),
      ...plageS,
      poussee: z.array(tableauPoussee).min(1).optional(),
    })
    .refine(plagesOrdonnees, { message: PLAGE_INVERSEE }),
  helice: z.strictObject({
    diametre_po: nombrePositif.optional(),
    pas_po: nombrePositif.optional(),
    pales: z.number().int().min(2).optional(),
    profil_3d,
  }),
  esc: z
    .strictObject({
      /** Courant continu PAR MOTEUR, jamais le courant de pointe (besoins §12, H3). */
      courant_continu_a: nombrePositif.optional(),
      /**
       * Courant annoncé le plus haut, hors pointe, quand le courant continu par moteur n'est pas prouvé (ticket 066) : sert
       * seulement à alerter. Aucune règle avec `courant_continu_a` ici : un pilote qui le corrige a les deux.
       */
      courant_annonce_a: nombrePositif.optional(),
      ...plageS,
      ...fixation,
    })
    .refine(plagesOrdonnees, { message: PLAGE_INVERSEE }),
  fc: z
    .strictObject({
      ...plageS,
      ...fixation,
      /** Carte tout-en-un : autres rôles assurés par cette carte. */
      roles_integres: rolesIntegres(['esc', 'vtx', 'recepteur']).optional(),
      /** Courant continu PAR MOTEUR de l'ESC intégré (contrôle 4). */
      courant_continu_a: nombrePositif.optional(),
      /** Même champ que pour un ESC seul (ticket 066) ; règles du catalogue : `verification.ts`. */
      courant_annonce_a: nombrePositif.optional(),
    })
    .refine(plagesOrdonnees, { message: PLAGE_INVERSEE })
    .refine((c) => c.courant_continu_a === undefined || c.roles_integres?.includes('esc'), {
      message: 'courant_continu_a demande « esc » dans roles_integres',
      path: ['courant_continu_a'],
    }),
  batterie: z.strictObject({
    s: nombreElements.optional(),
    capacite_mah: nombrePositif.optional(),
    /** Taux de décharge continu annoncé (contrôle 8). */
    c: nombrePositif.optional(),
    /**
     * Taux le plus haut publié, quand aucun taux continu sûr n'est connu (ticket 065) : sert seulement à alerter.
     * Aucune règle avec `c` ici : un pilote qui corrige `c` a les deux. Règle du catalogue : `verification.ts`.
     */
    c_max: nombrePositif.optional(),
    /** Type écrit par le fabricant ; absent s'il ne l'écrit pas, jamais déduit (ticket 041-14b). */
    chimie: z.enum(CHIMIES_BATTERIE).optional(),
  }),
  camera: z
    .strictObject({ format: formatCamera.optional(), ...plageS, ...plageTension })
    .refine(plagesOrdonnees, { message: PLAGE_INVERSEE }),
  vtx: z
    .strictObject({
      ...plageS,
      ...plageTension,
      ...fixation,
      /** Unité vidéo vendue avec sa caméra. */
      roles_integres: rolesIntegres(['camera']).optional(),
      /** Format de la caméra intégrée (contrôle 7). */
      format: formatCamera.optional(),
    })
    .refine(plagesOrdonnees, { message: PLAGE_INVERSEE })
    .refine((c) => c.format === undefined || c.roles_integres?.includes('camera'), {
      message: 'format demande « camera » dans roles_integres',
      path: ['format'],
    }),
  /** Aucun calcul ni contrôle n'utilise le récepteur, à part son poids. */
  recepteur: z.strictObject({}),
};

export type CategoriePiece = keyof typeof schemasCaracteristiques;

export const CATEGORIES = Object.keys(schemasCaracteristiques) as CategoriePiece[];

/**
 * Réserves montrées au pilote (ADR 0005), liste fermée. Texte : `cat.reserve.<code>` dans `fr.json`,
 * fixé par le PO (maquettes 013-015, §8). Pièces concernées : `verification.ts`.
 */
export const CODES_RESERVE = [
  's_max_deduit',
  's_contradictoire',
  's_max_ambigu',
  'helice_rapprochee',
  'kv_contradictoire',
  'courant_gamme',
  'courant_bref',
  'courant_autre_essai',
  'socle_a_verifier',
  'pile_30_deconseillee',
  'poids_a_20g',
  'poids_a_15g',
  'poids_a_10g',
  'pas_contradictoire',
  'format_ambigu',
  'support_19',
  'alimentation',
  'autre_entraxe',
  'entraxe_avec_support',
  'courant_esc_ambigu',
  'decharge_max',
  'decharge_non_confirmee',
  'vtx_walksnail',
  'montage_croix',
  'piece_arretee',
  'poids_sans_nacelle',
  'poids_approche',
  'poids_sans_antenne',
  'poids_avec_antenne',
  'poids_sans_cable',
  'poids_fil_court',
  'poids_recepteur_seul',
  'poids_avec_tpu',
  'poids_sans_tpu',
  'poids_avec_dissipateur',
] as const;

const urlHttps = z.url({ protocol: /^https$/ });

/** Origine des chiffres : obligatoire pour chaque pièce (D16, ADR 0005). */
export const source = z
  .strictObject({
    type: z.enum(['fabricant', 'mesure_porteur', 'boutique']),
    url: urlHttps.optional(),
    /** Autres pages lues pour cette pièce (ex. rapport d'essai du moteur). */
    urls_complementaires: z.array(urlHttps).min(1).optional(),
    /** Note d'équipe, JAMAIS affichée : valeur déduite, rapprochement entre deux pages… */
    remarque: texteNonVide.optional(),
    /** Réserves affichées au pilote ; pas de champ s'il n'y en a aucune. */
    reserves: z
      .array(z.enum(CODES_RESERVE))
      .min(1)
      .refine((codes) => new Set(codes).size === codes.length, { message: 'réserve en double' })
      .optional(),
    /** Date de vérification, AAAA-MM-JJ. */
    verifie_le: z.iso.date(),
  })
  .refine((s) => s.type === 'mesure_porteur' || s.url !== undefined, {
    message: 'url obligatoire, sauf pour une mesure du porteur',
    path: ['url'],
  });

function piece<C extends CategoriePiece>(categorie: C) {
  return z.strictObject({
    /** Identifiant stable à vie : les builds y renvoient. */
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    categorie: z.literal(categorie),
    nom: texteNonVide,
    marque: texteNonVide.optional(),
    /** Notre propre classement, pas une donnée du fabricant : toujours renseigné. */
    classes: z.array(classeQuad).min(1),
    /** Poids d'UNE unité (un moteur, une hélice). */
    poids_g: nombrePositif,
    caracteristiques: schemasCaracteristiques[categorie],
    source,
    /** Pièce retirée du choix, gardée car des builds peuvent y renvoyer. */
    retiree: z.literal(true).optional(),
  });
}

export const schemaPiece = z.discriminatedUnion('categorie', [
  piece('chassis'),
  piece('moteur'),
  piece('helice'),
  piece('esc'),
  piece('fc'),
  piece('batterie'),
  piece('camera'),
  piece('vtx'),
  piece('recepteur'),
]);

/** Un fichier de `donnees/` : une seule catégorie par fichier (contrôlé par `verification.ts`). */
export const schemaFichierCatalogue = z.strictObject({
  /** Année.mois.numéro, ex. « 2026.12.1 » ; identique dans tous les fichiers. */
  versionCatalogue: z.string().regex(/^\d{4}\.(1[0-2]|[1-9])\.[1-9]\d*$/),
  pieces: z.array(schemaPiece),
});

export type PieceCatalogue = z.infer<typeof schemaPiece>;
export type PieceCatalogueDe<C extends CategoriePiece> = Extract<PieceCatalogue, { categorie: C }>;
export type FichierCatalogue = z.infer<typeof schemaFichierCatalogue>;
export type ClasseQuad = z.infer<typeof classeQuad>;
export type FormatCamera = z.infer<typeof formatCamera>;
export type SourcePiece = z.infer<typeof source>;
export type CodeReserve = (typeof CODES_RESERVE)[number];
