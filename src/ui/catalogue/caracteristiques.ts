/**
 * Description des caractéristiques d'une pièce, par catégorie (docs/catalogue.md) : champ, libellé,
 * nature de la valeur, exceptions. La fiche s'en sert pour afficher ; l'ajout et la correction
 * (ticket 014) réutilisent la même description.
 */
import type { ParseKeys, TFunction } from 'i18next';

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

export interface Caracteristique {
  libelle: `cat.champ.${string}` & ParseKeys;
  lire: Lecture;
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
const lireEntraxe: Lecture = (c, t) => tousEntraxes(t, c.entraxe_mm, c.autres_entraxes_mm);
const lireFormat: Lecture = (c, t) => formats(t, c.format ? [c.format] : []);
const lireCourantContinu: Lecture = (c) => siConnu(c.courant_continu_a, (a) => formaterUnite(a, 'A'));

const absent = (...champs: (keyof Champs)[]) => (c: Champs) => champs.every((champ) => c[champ] === undefined);
const present = (...champs: (keyof Champs)[]) => (c: Champs) => !absent(...champs)(c);
const toujours = () => true;

const PLAGE_S: Caracteristique = { libelle: 'cat.champ.plage_s', lire: lirePlageS };
const ENTRAXE: Caracteristique = { libelle: 'cat.champ.entraxe_mm', lire: lireEntraxe };

export const CARACTERISTIQUES: Readonly<Record<CategoriePiece, readonly Caracteristique[]>> = {
  chassis: [
    // Une seule des deux tailles suffit ; si les deux manquent, une seule ligne le dit.
    { libelle: 'cat.champ.helice_max_po', lire: (c, t) => pouces(t, c.helice_max_po), omiseSiAbsente: toujours },
    {
      libelle: 'cat.champ.helice_conseillee_po',
      lire: (c, t) => pouces(t, c.helice_conseillee_po),
      omiseSiAbsente: present('helice_max_po'),
    },
    {
      libelle: 'cat.champ.entraxe_moteur_mm',
      lire: (c, t) => tousEntraxes(t, c.entraxe_moteur_mm, c.autres_entraxes_moteur_mm),
    },
    { libelle: 'cat.champ.entraxes_pile_mm', lire: (c, t) => entraxes(t, c.entraxes_pile_mm ?? []) },
    { libelle: 'cat.champ.formats_camera', lire: (c, t) => formats(t, c.formats_camera ?? []) },
  ],
  moteur: [
    { libelle: 'cat.champ.taille', lire: (c) => c.taille },
    { libelle: 'cat.champ.kv', lire: (c) => siConnu(c.kv, formaterNombre) },
    { libelle: 'cat.champ.entraxe_moteur_mm', lire: lireEntraxe },
    { libelle: 'cat.champ.courant_max_a', lire: (c) => siConnu(c.courant_max_a, (a) => formaterUnite(a, 'A')) },
    PLAGE_S,
  ],
  helice: [
    { libelle: 'cat.champ.diametre_po', lire: (c, t) => pouces(t, c.diametre_po) },
    { libelle: 'cat.champ.pas_po', lire: (c, t) => pouces(t, c.pas_po) },
    { libelle: 'cat.champ.pales', lire: (c) => siConnu(c.pales, formaterNombre) },
  ],
  esc: [{ libelle: 'cat.champ.courant_continu_a', lire: lireCourantContinu }, PLAGE_S, ENTRAXE],
  fc: [
    PLAGE_S,
    ENTRAXE,
    {
      libelle: 'cat.champ.courant_continu_a',
      lire: lireCourantContinu,
      omiseSiAbsente: (c) => !c.roles_integres?.includes('esc'),
    },
  ],
  batterie: [
    { libelle: 'cat.champ.s', lire: (c) => siConnu(c.s, (s) => `${s}S`) },
    { libelle: 'cat.champ.capacite_mah', lire: (c) => siConnu(c.capacite_mah, (mah) => formaterUnite(mah, 'mAh')) },
    { libelle: 'cat.champ.c', lire: (c) => siConnu(c.c, (taux) => `${formaterNombre(taux)}C`) },
  ],
  camera: [
    { libelle: 'cat.champ.format', lire: lireFormat },
    // Aucun contrôle ne se sert de l'alimentation d'une caméra : son absence n'est pas un manque.
    { ...PLAGE_S, omiseSiAbsente: toujours },
    { libelle: 'cat.champ.tension', lire: lireTension, omiseSiAbsente: toujours },
  ],
  vtx: [
    // Une seule des deux plages suffit ; si les deux manquent, une seule ligne le dit.
    { ...PLAGE_S, omiseSiAbsente: toujours },
    { libelle: 'cat.champ.tension', lire: lireTension, omiseSiAbsente: present('s_min', 's_max') },
    ENTRAXE,
    { libelle: 'cat.champ.format', lire: lireFormat, omiseSiAbsente: absent('roles_integres') },
  ],
  recepteur: [],
};

export interface LigneFiche {
  libelle: string;
  /** Absente : la fiche dit « Donnée manquante ». */
  valeur?: string;
}

const champsDe = (piece: Piece): Champs => piece.caracteristiques;

/** Lignes de la fiche d'une pièce, dans l'ordre d'affichage. */
export function lignesFiche(piece: Piece, t: TFunction): LigneFiche[] {
  const c = champsDe(piece);
  return CARACTERISTIQUES[piece.categorie].flatMap(({ libelle, lire, omiseSiAbsente }) => {
    const valeur = lire(c, t);
    return valeur === undefined && omiseSiAbsente?.(c) ? [] : [{ libelle: t(libelle), valeur }];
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
