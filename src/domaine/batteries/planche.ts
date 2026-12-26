/** Planche de QR codes (BAT-2) : batteries à proposer, ordre, pages et place de chaque étiquette. */
import type { Batterie } from '../modele/batterie';
import { PLANCHE_QR } from '../parametres';

/** « B-9 » avant « B-10 ». */
export const parNumero = (a: Pick<Batterie, 'numero'>, b: Pick<Batterie, 'numero'>) =>
  a.numero.localeCompare(b.numero, 'fr', { numeric: true });

/**
 * Batteries à cocher, rangées par numéro (« B-9 » avant « B-10 »). `masquees` : gonflées et retirées,
 * écartées ; l'écran doit le dire.
 */
export function batteriesAProposer<T extends Pick<Batterie, 'etat' | 'numero'>>(
  batteries: readonly T[],
): { proposees: T[]; masquees: number } {
  const proposees = batteries
    .filter(({ etat }) => etat === 'bonne' || etat === 'a_surveiller')
    .sort(parNumero);
  return { proposees, masquees: batteries.length - proposees.length };
}

export const ETIQUETTES_PAR_PAGE = PLANCHE_QR.colonnes * PLANCHE_QR.rangees;

/** Une liste par page, dans l'ordre reçu. */
export function mettreEnPages<T>(etiquettes: readonly T[]): T[][] {
  const pages: T[][] = [];
  for (let debut = 0; debut < etiquettes.length; debut += ETIQUETTES_PAR_PAGE) {
    pages.push(etiquettes.slice(debut, debut + ETIQUETTES_PAR_PAGE));
  }
  return pages;
}

/** Coin en haut à gauche d'une étiquette sur sa page, bord de coupe compris. `rang` : 0 pour la première. */
export function placeEtiquette(rang: number): { x_mm: number; y_mm: number } {
  const { marge_gauche_mm, grille_haut_mm, colonnes, etiquette } = PLANCHE_QR;
  return {
    x_mm: marge_gauche_mm + (rang % colonnes) * etiquette.largeur_mm,
    y_mm: grille_haut_mm + Math.floor(rang / colonnes) * etiquette.hauteur_mm,
  };
}
