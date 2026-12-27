/** Filtre « taille du quad » du catalogue, gardé sur le téléphone comme le thème (ADR 0013). */
import type { ParseKeys } from 'i18next';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { classeQuad, type ClasseQuad } from '@/catalogue/schema';

import { creerPreference } from '../preferences';

export type TailleQuad = 'toutes' | ClasseQuad;

export const TAILLES: readonly TailleQuad[] = ['toutes', ...classeQuad.options];

export const LIBELLE_TAILLE = {
  toutes: 'cat.taille.toutes',
  '7po': 'cat.taille.7po',
  '5po': 'cat.taille.5po',
  '3.5po': 'cat.taille.3_5po', // un point couperait la clé
  '3po': 'cat.taille.3po',
  '2.5po': 'cat.taille.2_5po',
  '2po': 'cat.taille.2po',
  '65mm': 'cat.taille.65mm',
  '75mm': 'cat.taille.75mm',
} as const satisfies Record<TailleQuad, ParseKeys>;

/** Tailles à proposer : celles qui ont au moins une pièce au catalogue, toutes catégories, et le choix actuel. */
export function taillesProposees(actuelle: TailleQuad): TailleQuad[] {
  const connues = new Set<TailleQuad>(['toutes', actuelle]);
  for (const { classes, retiree } of chargerCatalogue().pieces) {
    if (!retiree) classes.forEach((classe) => connues.add(classe));
  }
  return TAILLES.filter((taille) => connues.has(taille));
}

export const CLE_TAILLE = 'catalogue.taille';

export const { lire: lireTaille, enregistrer: enregistrerTaille } = creerPreference(CLE_TAILLE, TAILLES, 'toutes');
