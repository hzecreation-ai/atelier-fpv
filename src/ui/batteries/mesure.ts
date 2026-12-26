/** Formulaire d'une mesure de résistance (BAT-6), sans affichage : les textes tapés sont lus et contrôlés ici. */
import type { MesureSaisie } from '@/batteries/resistances';
import { MS_PAR_JOUR } from '@/domaine/batteries/fuseau';
import { sommeElements } from '@/domaine/batteries/resistances';

import { ecrireJour } from '../nombres';
import { lireMesure, vide } from '../pieces/saisie';

export interface Saisie {
  mode: 'total' | 'par_element';
  total: string;
  /** Un texte par élément : passer d'un mode à l'autre ne perd rien. */
  elements: readonly string[];
  /** AAAA-MM-JJ */
  jour: string;
}

export const saisieDeDepart = (s: number, maintenant: Date): Saisie => ({
  mode: 'total',
  total: '',
  elements: Array.from({ length: s }, () => ''),
  jour: ecrireJour(maintenant),
});

/** `date` ne compte pas : la changer seule ne fait rien perdre. */
export const estCommencee = ({ total, elements }: Saisie) => !vide(total) || elements.some((texte) => !vide(texte));

type CleErreur = 'perso.valeur.invalide' | 'perso.valeur.hors_limites' | 'bat.ri.date_future';

export interface Controle {
  /** Une par champ affiché, dans l'ordre ; `undefined` : valeur acceptée. */
  erreurs: readonly (CleErreur | undefined)[];
  erreurJour?: CleErreur;
  /** Somme des éléments ; absente tant que l'un d'eux manque : une somme partielle passerait pour le total. */
  somme?: number;
  /** Absente s'il y a une erreur. */
  mesure?: MesureSaisie;
}

function lireValeur(texte: string): { valeur?: number; erreur?: CleErreur } {
  const { valeur, erreur } = lireMesure(texte, 'perso.valeur.invalide');
  if (valeur !== undefined) return { valeur };
  return { erreur: erreur === 'perso.valeur.hors_limites' ? erreur : 'perso.valeur.invalide' };
}

export function controler({ mode, total, elements, jour }: Saisie, maintenant: Date): Controle {
  const lues = (mode === 'total' ? [total] : elements).map(lireValeur);
  const valeurs = lues.flatMap(({ valeur }) => valeur ?? []);
  let erreurs = lues.map(({ erreur }) => erreur);
  let somme: number | undefined;
  if (mode === 'par_element' && valeurs.length === lues.length) {
    somme = sommeElements(valeurs);
    // Des éléments presque nuls : leur total arrondi serait « 0 », qui n'est pas une mesure.
    if (somme === 0) {
      somme = undefined;
      erreurs = lues.map(() => 'perso.valeur.hors_limites');
    }
  }
  // Même forme AAAA-MM-JJ : l'ordre du texte est celui du calendrier.
  const erreurJour = jour > ecrireJour(maintenant) ? 'bat.ri.date_future' : undefined;
  if (erreurJour || erreurs.some(Boolean)) return { erreurs, erreurJour, somme };
  return {
    erreurs,
    somme,
    mesure: {
      jour: Date.parse(jour) / MS_PAR_JOUR,
      total_mohm: somme ?? valeurs[0],
      elements_mohm: mode === 'par_element' ? valeurs : null,
    },
  };
}
