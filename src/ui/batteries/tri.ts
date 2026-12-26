/** Dernier tri de la liste des batteries, gardé sur le téléphone (ADR 0013). */
import { TRIS_BATTERIES } from '@/domaine/batteries/liste';

import { creerPreference } from '../preferences';

export const CLE_TRI = 'batteries.tri';

export const { lire: lireTri, enregistrer: enregistrerTri } = creerPreference(CLE_TRI, TRIS_BATTERIES, 'etat');
