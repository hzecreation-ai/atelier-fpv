/** Filtre « taille du quad » du catalogue, gardé sur le téléphone comme le thème (ADR 0013). */
import type { ParseKeys } from 'i18next';

import { classeQuad, type ClasseQuad } from '@/catalogue/schema';

import { creerPreference } from '../preferences';

export type TailleQuad = 'toutes' | ClasseQuad;

export const TAILLES: readonly TailleQuad[] = ['toutes', ...classeQuad.options];

export const LIBELLE_TAILLE = {
  toutes: 'cat.taille.toutes',
  '5po': 'cat.taille.5po',
  '3.5po': 'cat.taille.3_5po', // un point couperait la clé
  '65mm': 'cat.taille.65mm',
  '75mm': 'cat.taille.75mm',
} as const satisfies Record<TailleQuad, ParseKeys>;

export const CLE_TAILLE = 'catalogue.taille';

export const { lire: lireTaille, enregistrer: enregistrerTaille } = creerPreference(CLE_TAILLE, TAILLES, 'toutes');
