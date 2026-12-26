/** Ce que la liste et la fiche montrent d'un quad (ticket 020). Les totaux viennent de `src/domaine`. */
import type { TFunction } from 'i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import { estPositif } from '@/domaine/calcul/nombres';
import { poidsTotal } from '@/domaine/calcul/poids';
import { prixTotal } from '@/domaine/calcul/prix';
import { pieceQuiAssure } from '@/domaine/modele/build';
import type { Lecture } from '@/donnees/tables';
import { estCopieLisible } from '@/donnees/depots/quads';
import type { LigneQuad, LigneQuadPiece, Role } from '@/donnees/types';
import type { PiecePrete } from '@/pieces';
import { caracteristiquesValables, estPoidsValable, estPrixValable } from '@/pieces/correction';
import { quadResolu } from '@/quads';

import { nombreDe, ORDRE_ROLES } from '../builds/roles';
import { formaterDateAbregee } from '../nombres';

export type RangPiece = { cle: string } & (
  | {
      etat: 'posee';
      role: Role;
      nom?: string;
      /** D'une seule pièce ; pour un divers, de l'ensemble. */
      poids_g?: number;
      nombre: number;
      /** Nom d'une autre pièce qui assure déjà ce rôle : les deux sont à bord. */
      hote?: string;
    }
  /** `hote` : nom de la pièce qui assure ce rôle. */
  | { etat: 'integre'; role: CategoriePiece; hote: string }
  | { etat: 'vide'; role: CategoriePiece }
  /** Sans rôle, si même lui ne se lit plus. */
  | { etat: 'illisible'; role?: Role }
);

/** Un objet vide est ce que la sauvegarde laisse d'une copie abîmée (BUG-013). */
const estLisible = ({ role, instantane }: LigneQuadPiece) => estCopieLisible(role, instantane) && Object.keys(instantane).length > 0;

const textePlein = (valeur: unknown) => (typeof valeur === 'string' && valeur !== '' ? valeur : undefined);

function preparerPiece(ligne: LigneQuadPiece): RangPiece {
  const { id: cle, role, instantane } = ligne;
  if (!estLisible(ligne)) return { cle, etat: 'illisible', role };
  const { nom, poids_g } = instantane;
  const nombre = nombreDe(ligne);
  const poids = typeof poids_g === 'number' && estPositif(poids_g) ? poids_g : undefined;
  return {
    cle,
    etat: 'posee',
    role,
    nom: textePlein(nom),
    // « Le poids de l'ensemble », arrondi au milligramme, comme dans un build.
    ...(role === 'divers'
      ? { nombre: 1, poids_g: poids === undefined ? undefined : Math.round(poids * nombre * 1000) / 1000 }
      : { nombre, poids_g: poids }),
  };
}

/** Une pièce de la fiche, telle que sa copie la donne ; toute valeur inutilisable est absente. */
export interface PieceMontee {
  id: string;
  role: Role;
  /** Aucune valeur à montrer : à remplacer ou à retirer. */
  illisible: boolean;
  /** Une copie abîmée ne se corrige pas ; un divers à la copie vidée par une sauvegarde, si. */
  corrigeable: boolean;
  nom?: string;
  marque?: string;
  /** D'une seule pièce ; pour un divers, de l'ensemble. */
  poids_g?: number;
  prix_centimes?: number;
  caracteristiques: object;
  reference?: PiecePrete['reference'];
}

/** `undefined` : plus sur la fiche. */
export function trouverMontee({ lignes, illisibles }: Lecture<LigneQuadPiece>, id: string): PieceMontee | undefined {
  const ligne = lignes.find((l) => l.id === id);
  if (!ligne) {
    const role = illisibles.find((l) => l.id === id)?.role;
    return role && { id, role, illisible: true, corrigeable: false, caracteristiques: {} };
  }
  const { role, quantite, instantane, ref_type, ref_id } = ligne;
  const reference = ref_type !== null && ref_id !== null ? { ref_type, ref_id } : undefined;
  if (!estLisible(ligne)) return { id, role, illisible: true, corrigeable: role === 'divers', caracteristiques: {}, reference };
  const { nom, marque, poids_g, prix_centimes, caracteristiques } = instantane;
  const ensemble = role === 'divers' ? quantite : 1;
  return {
    id,
    role,
    illisible: false,
    corrigeable: true,
    nom: textePlein(nom),
    marque: textePlein(marque),
    poids_g: estPoidsValable(poids_g) ? Math.round(poids_g * ensemble * 1000) / 1000 : undefined,
    prix_centimes: estPrixValable(prix_centimes) ? prix_centimes * ensemble : undefined,
    // Abîmées, elles seraient lues de travers : chacune se dit alors manquante.
    caracteristiques: role !== 'divers' && caracteristiquesValables(role, caracteristiques) ? (caracteristiques as object) : {},
    reference,
  };
}

/** Ordre du build, puis les divers ; la batterie en dernier, pour ne pas la confondre avec les batteries réelles. */
const ORDRE: readonly Role[] = [...ORDRE_ROLES.filter((role) => role !== 'batterie'), 'divers', 'batterie'];

/** Avec une seule pièce illisible, ni poids ni prix : un total partiel passerait pour celui du quad. */
export function preparerFiche(quad: LigneQuad, lecture: Lecture<LigneQuadPiece>) {
  const resolu = quadResolu(quad, lecture);
  const lues = lecture.lignes.map(preparerPiece);
  const rangs: RangPiece[] = [
    ...lues,
    ...lecture.illisibles.map(({ id, role }): RangPiece => ({ cle: id, etat: 'illisible', role })),
  ];
  const pieces = ORDRE.flatMap((role): RangPiece[] => {
    const montees = rangs.filter((rang) => rang.role === role);
    if (role === 'divers') return montees;
    // Sans les lignes du rôle, seule une pièce hôte peut encore l'assurer.
    const autres = resolu.lignes.filter((ligne) => ligne?.role !== role);
    const hote = pieceQuiAssure({ ...resolu, lignes: autres }, role)?.nom;
    if (montees.length > 0) return montees.map((rang) => (rang.etat === 'posee' ? { ...rang, hote } : rang));
    return [hote === undefined ? { cle: role, etat: 'vide', role } : { cle: role, etat: 'integre', role, hote }];
  });
  const illisibles = rangs.filter(({ etat }) => etat === 'illisible').length;
  return {
    pieces: [...pieces, ...rangs.filter(({ role }) => role === undefined)],
    illisibles,
    /** Absents dès qu'une pièce est illisible. */
    totaux: illisibles > 0 ? undefined : { poids: poidsTotal(resolu), prix: prixTotal(resolu) },
  };
}
export type Fiche = ReturnType<typeof preparerFiche>;

/** « Construit le 25 déc. 2026 », ou « Date non renseignée ». */
export function texteConstruit(t: TFunction, { date_construction }: Pick<LigneQuad, 'date_construction'>): string {
  const date = date_construction === null ? undefined : formaterDateAbregee(date_construction);
  return date === undefined ? t('quad.date_inconnue') : t('quad.construit_le', { date });
}

const comparable = (nom: string) => nom.trim().toLocaleLowerCase();

/** Nom du build, puis « (2) », « (3) »… s'il est déjà celui d'un quad. */
export function nomLibre(t: TFunction, nom: string, quads: readonly Pick<LigneQuad, 'nom'>[]): string {
  const pris = new Set(quads.map((quad) => comparable(quad.nom)));
  let libre = nom;
  for (let n = 2; pris.has(comparable(libre)); n += 1) libre = t('quad.nom_n', { nom, n });
  return libre;
}
