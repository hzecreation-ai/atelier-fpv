/** Dernier tri de la liste des batteries, gardé sur le téléphone (ADR 0013). */
import { TRIS_BATTERIES, type TriBatteries } from '@/domaine/batteries/liste';

import { creerPreference } from '../preferences';

export const CLE_TRI = 'batteries.tri';

export const { lire: lireTri, enregistrer: enregistrerTri } = creerPreference(CLE_TRI, TRIS_BATTERIES, 'etat');

let ecoute: (() => void) | undefined;
let demande = false;

/** Un rappel ouvre la liste : par état, les gonflées d'abord, sans changer le tri gardé. */
export function trierParEtat(): void {
  if (ecoute) ecoute();
  else demande = true; // la liste n'est pas encore ouverte
}

export function suivreTriParEtat(trier: () => void): () => void {
  ecoute = trier;
  return () => void (ecoute = undefined);
}

/** Tri à l'ouverture de la liste. */
export function triDepart(): TriBatteries {
  const parEtat = demande;
  demande = false;
  return parEtat ? 'etat' : lireTri();
}
