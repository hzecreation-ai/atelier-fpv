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
import { quadResolu } from '@/quads';

import { nombreDe, ORDRE_ROLES } from '../builds/roles';
import { formaterDateAbregee } from '../nombres';

export type RangPiece = { cle: string } & (
  | { etat: 'posee'; role: Role; nom?: string; /** D'une seule pièce ; pour un divers, de l'ensemble. */ poids_g?: number; nombre: number }
  /** `hote` : nom de la pièce qui assure ce rôle. */
  | { etat: 'integre'; role: CategoriePiece; hote: string }
  | { etat: 'vide'; role: CategoriePiece }
  /** Sans rôle, si même lui ne se lit plus. */
  | { etat: 'illisible'; role?: Role }
);

/** Un objet vide est ce que la sauvegarde laisse d'une copie abîmée (BUG-013). */
const estLisible = ({ role, instantane }: LigneQuadPiece) => estCopieLisible(role, instantane) && Object.keys(instantane).length > 0;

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
    nom: typeof nom === 'string' && nom !== '' ? nom : undefined,
    // « Le poids de l'ensemble », arrondi au milligramme, comme dans un build.
    ...(role === 'divers'
      ? { nombre: 1, poids_g: poids === undefined ? undefined : Math.round(poids * nombre * 1000) / 1000 }
      : { nombre, poids_g: poids }),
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
    if (montees.length > 0 || role === 'divers') return montees;
    const hote = pieceQuiAssure(resolu, role)?.nom;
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
