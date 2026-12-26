/**
 * Description des caractéristiques d'une pièce, par catégorie (docs/catalogue.md) : champ, libellé,
 * nature de la valeur, exceptions. La fiche s'en sert pour afficher, le formulaire d'ajout et de
 * correction (ticket 014) pour saisir.
 */
import type { ParseKeys, TFunction } from 'i18next';

import { formatCamera } from '@/catalogue/schema';
import type {
  CaracteristiquesBatterie,
  CaracteristiquesCamera,
  CaracteristiquesChassis,
  CaracteristiquesEsc,
  CaracteristiquesHelice,
  CaracteristiquesMoteur,
  CategoriePiece,
  Entraxe_mm,
  FormatCamera,
  Piece,
  RoleIntegrableFc,
  RoleIntegrableVtx,
} from '@/domaine/modele/piece';

import { formaterNombre, formaterUnite, insecable } from '../nombres';

/** Tous les champs, toutes catégories réunies : un même nom a le même sens partout. */
type Champs = Partial<
  CaracteristiquesChassis &
    CaracteristiquesMoteur &
    CaracteristiquesHelice &
    CaracteristiquesEsc &
    CaracteristiquesBatterie &
    CaracteristiquesCamera
> & { roles_integres?: readonly (RoleIntegrableFc | RoleIntegrableVtx)[] };

/** Rend le texte d'une valeur, ou `undefined` si la donnée manque. */
type Lecture = (c: Champs, t: TFunction) => string | undefined;

type Champ = keyof Champs & string;

/** Comment une ligne se saisit, et dans quels champs elle s'enregistre. */
export type ModeSaisie =
  | { type: 'nombre'; champ: Champ; unite?: Unite; entier?: true }
  | { type: 'texte'; champ: Champ }
  /** Vraie ou absente : la fiche n'en parle que cochée, ou changée par le pilote. */
  | { type: 'case'; champ: Champ }
  /** Type de batterie : la ligne se déplie et se replie seule, et dit « Je ne sais pas » si le champ est absent. */
  | { type: 'chimie'; champ: 'chimie' }
  | { type: 'plage'; min: Champ; max: Champ; unite: Unite; entier?: true }
  /** Premier entraxe dans `premier`, les suivants dans `liste` ; sans `liste`, un seul entraxe se saisit. */
  | { type: 'entraxes'; premier?: Champ; liste?: Champ }
  | { type: 'choix'; champ: Champ; plusieurs?: true; options: readonly { valeur: string; libelle: ParseKeys }[] };

export type Unite = 'g' | '€' | 'A' | 'V' | 'S' | 'mAh' | 'C' | 'mm' | 'po';

export interface Caracteristique {
  libelle: `cat.champ.${string}` & ParseKeys;
  lire: Lecture;
  saisie: ModeSaisie;
  /** La ligne n'existe que si la carte intègre ce rôle : elle parle de lui. */
  siIntegre?: RoleIntegrableFc | RoleIntegrableVtx;
  /** Affichée sous le champ de saisie. */
  aide?: ParseKeys;
  /** Vrai : la ligne n'a pas lieu d'être quand la donnée manque. */
  omiseSiAbsente?: (c: Champs) => boolean;
}

const siConnu = <V,>(valeur: V | undefined, ecrire: (valeur: V) => string) =>
  valeur === undefined ? undefined : ecrire(valeur);

const pouces = (t: TFunction, valeur?: number) => siConnu(valeur, (taille) => insecable(t('cal.taille_helice.po', { taille })));

/** La ligne ne se coupe qu'entre deux valeurs, jamais avant une unité. */
const enumerer = (valeurs: readonly string[]) => valeurs.map(insecable).join(', ') || undefined;

const entraxes = (t: TFunction, liste: readonly Entraxe_mm[]) =>
  enumerer(liste.map(([largeur_mm, longueur_mm]) => t('cal.entraxe', { largeur_mm, longueur_mm })));

/** Le premier entraxe annoncé, puis les autres, sur une seule ligne. */
const tousEntraxes = (t: TFunction, premier?: Entraxe_mm, autres: readonly Entraxe_mm[] = []) =>
  entraxes(t, [...(premier ? [premier] : []), ...autres]);

const formats = (t: TFunction, liste: readonly FormatCamera[]) =>
  enumerer(liste.map((format) => t(`cal.format_camera.${format}`)));

function plage(t: TFunction, unite: 's' | 'v', min?: number, max?: number): string | undefined {
  if (min !== undefined && max !== undefined) {
    return min === max ? t(`cal.plage.${unite}_seule`, { valeur: min }) : t(`cal.plage.${unite}`, { min, max });
  }
  if (min !== undefined) return t(`cal.plage.${unite}_min`, { min });
  return siConnu(max, (borne) => t(`cal.plage.${unite}_max`, { max: borne }));
}

const lirePlageS: Lecture = (c, t) => plage(t, 's', c.s_min, c.s_max);
const lireTension: Lecture = (c, t) => siConnu(plage(t, 'v', c.tension_min_v, c.tension_max_v), insecable);
/** Ligne d'entraxes : la fiche lit les champs que le formulaire remplit. */
function ligneEntraxes(libelle: Caracteristique['libelle'], premier?: Champ, liste?: Champ): Caracteristique {
  const lire: Lecture = (c, t) => {
    const valeur = (champ?: Champ) => (champ ? c[champ] : undefined);
    return tousEntraxes(t, valeur(premier) as Entraxe_mm | undefined, valeur(liste) as Entraxe_mm[] | undefined);
  };
  return { libelle, lire, saisie: { type: 'entraxes', premier, liste } };
}

/** Moteur, ESC, FC et VTX : la pièce se fixe sur un entraxe ou sur l'autre (ticket 045). */
const CHAMPS_ENTRAXE = ['entraxe_mm', 'autres_entraxes_mm'] as const;

const FORMATS = formatCamera.options.map((valeur) => ({ valeur, libelle: `cal.format_camera.${valeur}` as const }));

const lireFormat: Lecture = (c, t) => formats(t, c.format ? [c.format] : []);
const lireCourantContinu: Lecture = (c) => siConnu(c.courant_continu_a, (a) => formaterUnite(a, 'A'));

const absent = (...champs: (keyof Champs)[]) => (c: Champs) => champs.every((champ) => c[champ] === undefined);
const present = (...champs: (keyof Champs)[]) => (c: Champs) => !absent(...champs)(c);
const toujours = () => true;

const PLAGE_S: Caracteristique = {
  libelle: 'cat.champ.plage_s',
  lire: lirePlageS,
  saisie: { type: 'plage', min: 's_min', max: 's_max', unite: 'S', entier: true },
};
const TENSION: Caracteristique = {
  libelle: 'cat.champ.tension',
  lire: lireTension,
  saisie: { type: 'plage', min: 'tension_min_v', max: 'tension_max_v', unite: 'V' },
};
const ENTRAXE = ligneEntraxes('cat.champ.entraxe_mm', ...CHAMPS_ENTRAXE);
const COURANT_CONTINU: Caracteristique = {
  libelle: 'cat.champ.courant_continu_a',
  lire: lireCourantContinu,
  saisie: { type: 'nombre', champ: 'courant_continu_a', unite: 'A' },
  aide: 'perso.champ.continu.aide',
};
const FORMAT: Caracteristique = {
  libelle: 'cat.champ.format',
  lire: lireFormat,
  saisie: { type: 'choix', champ: 'format', options: FORMATS },
};

export const CARACTERISTIQUES: Readonly<Record<CategoriePiece, readonly Caracteristique[]>> = {
  chassis: [
    // Une seule des deux tailles suffit ; si les deux manquent, une seule ligne le dit.
    {
      libelle: 'cat.champ.helice_max_po',
      lire: (c, t) => pouces(t, c.helice_max_po),
      omiseSiAbsente: toujours,
      saisie: { type: 'nombre', champ: 'helice_max_po', unite: 'po' },
    },
    {
      libelle: 'cat.champ.helice_conseillee_po',
      lire: (c, t) => pouces(t, c.helice_conseillee_po),
      omiseSiAbsente: present('helice_max_po'),
      saisie: { type: 'nombre', champ: 'helice_conseillee_po', unite: 'po' },
    },
    ligneEntraxes('cat.champ.entraxe_moteur_mm', 'entraxe_moteur_mm', 'autres_entraxes_moteur_mm'),
    ligneEntraxes('cat.champ.entraxes_pile_mm', undefined, 'entraxes_pile_mm'),
    {
      libelle: 'cat.champ.formats_camera',
      lire: (c, t) => formats(t, c.formats_camera ?? []),
      saisie: { type: 'choix', champ: 'formats_camera', plusieurs: true, options: FORMATS },
    },
  ],
  moteur: [
    { libelle: 'cat.champ.taille', lire: (c) => c.taille, saisie: { type: 'texte', champ: 'taille' } },
    { libelle: 'cat.champ.kv', lire: (c) => siConnu(c.kv, formaterNombre), saisie: { type: 'nombre', champ: 'kv' } },
    ligneEntraxes('cat.champ.entraxe_moteur_mm', ...CHAMPS_ENTRAXE),
    {
      libelle: 'cat.champ.courant_max_a',
      lire: (c) => siConnu(c.courant_max_a, (a) => formaterUnite(a, 'A')),
      saisie: { type: 'nombre', champ: 'courant_max_a', unite: 'A' },
    },
    PLAGE_S,
  ],
  helice: [
    {
      libelle: 'cat.champ.diametre_po',
      lire: (c, t) => pouces(t, c.diametre_po),
      saisie: { type: 'nombre', champ: 'diametre_po', unite: 'po' },
    },
    {
      libelle: 'cat.champ.pas_po',
      lire: (c, t) => pouces(t, c.pas_po),
      saisie: { type: 'nombre', champ: 'pas_po', unite: 'po' },
    },
    {
      libelle: 'cat.champ.pales',
      lire: (c) => siConnu(c.pales, formaterNombre),
      saisie: { type: 'nombre', champ: 'pales', entier: true },
    },
    {
      libelle: 'cat.champ.profil_3d',
      lire: (c, t) => t(c.profil_3d ? 'commun.oui' : 'commun.non'),
      saisie: { type: 'case', champ: 'profil_3d' },
      aide: 'cat.champ.profil_3d.aide',
    },
  ],
  esc: [COURANT_CONTINU, PLAGE_S, ENTRAXE],
  fc: [
    PLAGE_S,
    ENTRAXE,
    { ...COURANT_CONTINU, siIntegre: 'esc', omiseSiAbsente: (c) => !c.roles_integres?.includes('esc') },
  ],
  batterie: [
    {
      libelle: 'cat.champ.s',
      lire: (c) => siConnu(c.s, (s) => `${s}S`),
      saisie: { type: 'nombre', champ: 's', unite: 'S', entier: true },
    },
    {
      libelle: 'cat.champ.capacite_mah',
      lire: (c) => siConnu(c.capacite_mah, (mah) => formaterUnite(mah, 'mAh')),
      saisie: { type: 'nombre', champ: 'capacite_mah', unite: 'mAh' },
    },
    {
      libelle: 'cat.champ.c',
      lire: (c) => siConnu(c.c, (taux) => `${formaterNombre(taux)}C`),
      saisie: { type: 'nombre', champ: 'c', unite: 'C' },
      aide: 'perso.champ.continu.aide',
    },
    {
      libelle: 'cat.champ.chimie',
      lire: (c, t) => siConnu(c.chimie, (chimie) => t(`bat.chimie.${chimie}`)),
      saisie: { type: 'chimie', champ: 'chimie' },
    },
  ],
  camera: [
    FORMAT,
    // Aucun contrôle ne se sert de l'alimentation d'une caméra : son absence n'est pas un manque.
    { ...PLAGE_S, omiseSiAbsente: toujours },
    { ...TENSION, omiseSiAbsente: toujours },
  ],
  vtx: [
    // Une seule des deux plages suffit ; si les deux manquent, une seule ligne le dit.
    { ...PLAGE_S, omiseSiAbsente: toujours },
    { ...TENSION, omiseSiAbsente: present('s_min', 's_max') },
    ENTRAXE,
    { ...FORMAT, siIntegre: 'camera', omiseSiAbsente: absent('roles_integres') },
  ],
  recepteur: [],
};

/** Champs enregistrés par une ligne. */
export function champsDeSaisie(saisie: ModeSaisie): string[] {
  switch (saisie.type) {
    case 'plage':
      return [saisie.min, saisie.max];
    case 'entraxes':
      return [saisie.premier, saisie.liste].filter((champ) => champ !== undefined);
    default:
      return [saisie.champ];
  }
}

export interface LigneFiche {
  libelle: string;
  champs: readonly string[];
  /** Absente : la fiche dit « Donnée manquante ». */
  valeur?: string;
}

const champsDe = (piece: Piece): Champs => piece.caracteristiques;

/** Valeur d'une ligne, telle que la fiche l'écrit ; `undefined` si elle manque. */
export const lireValeur = ({ lire }: Caracteristique, caracteristiques: object, t: TFunction) => lire(caracteristiques as Champs, t);

/** Lignes de la fiche d'une pièce, dans l'ordre d'affichage ; `corriges` : champs changés par le pilote. */
export function lignesFiche(piece: Piece, t: TFunction, corriges: readonly string[] = []): LigneFiche[] {
  const c = champsDe(piece);
  return CARACTERISTIQUES[piece.categorie].flatMap(({ libelle, lire, omiseSiAbsente, saisie }) => {
    if (saisie.type === 'case' && !c[saisie.champ] && !corriges.includes(saisie.champ)) return [];
    const valeur = lire(c, t);
    return valeur === undefined && omiseSiAbsente?.(c) ? [] : [{ libelle: t(libelle), champs: champsDeSaisie(saisie), valeur }];
  });
}

/** « Intègre aussi : ESC, VTX » pour une carte tout-en-un ou un ensemble VTX et caméra. */
export function texteIntegre(piece: Piece, t: TFunction): string | undefined {
  const roles = champsDe(piece).roles_integres;
  return roles?.length ? t('cat.fiche.integre', { roles: roles.map((role) => t(`cal.role.${role}`)).join(', ') }) : undefined;
}

/** La donnée la plus utile de la catégorie, sous le nom d'une pièce dans une liste ; rien si elle manque. */
export function donneeUtile(piece: Piece, t: TFunction): string | undefined {
  const c = champsDe(piece);
  switch (piece.categorie) {
    case 'chassis':
      return pouces(t, c.helice_max_po ?? c.helice_conseillee_po);
    case 'moteur':
      return lirePlageS(c, t);
    case 'esc':
      return lireCourantContinu(c, t);
    case 'batterie':
      return lignesFiche(piece, t).slice(0, 2).flatMap(({ valeur }) => valeur ?? []).join(' · ') || undefined;
    case 'camera':
      return lireFormat(c, t);
    case 'fc':
    case 'vtx':
      return texteIntegre(piece, t);
    default:
      return undefined;
  }
}
