/** Poussée saisie par le pilote : pour quelles pièces elle vaut, et quand elle est à vérifier (ticket 046). */
import { estPositif } from '@/domaine/calcul/nombres';
import type { LigneBuild } from '@/donnees/types';

import type { BuildPret, PiecePrete } from './index';

const ABSENT = '-';
/** Forme écrite par `empreintePoussee` ; tout autre texte ne dit rien des pièces. */
const FORME = /^(-|(catalogue|perso):[^|]*)\|(-|(catalogue|perso):[^|]*)\|(-|[\d.]+)$/;

/** Le séparateur ne peut pas venir d'un identifiant, même dans un fichier modifié à la main. */
const reference = (prete: PiecePrete | undefined) =>
  prete ? `${prete.reference.ref_type}:${prete.reference.ref_id.replace(/[%|]/g, encodeURIComponent)}` : ABSENT;

/** Moteur, hélice et S d'un build : `<réf. moteur>|<réf. hélice>|<S>`, `-` pour ce qui n'est pas connu. */
export function empreintePoussee(lignes: BuildPret['lignes']): string {
  const pieceDe = (role: 'moteur' | 'helice' | 'batterie') => lignes.find(({ ligne }) => ligne.role === role)?.prete;
  const batterie = pieceDe('batterie')?.piece;
  const s = batterie?.categorie === 'batterie' ? batterie.caracteristiques.s : undefined;
  return [reference(pieceDe('moteur')), reference(pieceDe('helice')), estPositif(s) ? s : ABSENT].join('|');
}

/**
 * La poussée saisie ne vaut peut-être plus : moteur, hélice ou S différent. Ce qui manque aujourd'hui dans le
 * build est déjà signalé ailleurs et ne compte pas. Empreinte absente ou illisible : à vérifier, on ne devine pas.
 */
export function estPousseeAVerifier(
  { poussee_saisie_g, poussee_saisie_pour }: Pick<LigneBuild, 'poussee_saisie_g' | 'poussee_saisie_pour'>,
  empreinte: string,
): boolean {
  if (poussee_saisie_g === null) return false;
  if (poussee_saisie_pour === null || !FORME.test(poussee_saisie_pour)) return true;
  const saisie = poussee_saisie_pour.split('|');
  return empreinte.split('|').some((actuelle, i) => actuelle !== ABSENT && actuelle !== saisie[i]);
}
