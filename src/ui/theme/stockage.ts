/**
 * Choix nuit / terrain gardé sur le téléphone (ticket 012). Il appartient au téléphone, pas aux
 * données de l'atelier : il n'est pas dans la sauvegarde.
 */
import { creerPreference } from '../preferences';
import { APPARENCES, type Apparence } from './jetons';

export const CLE_APPARENCE = 'apparence';
/** Ne suit jamais le réglage du téléphone. */
export const APPARENCE_PAR_DEFAUT: Apparence = 'nuit';

export const { lire: lireApparence, enregistrer: enregistrerApparence } = creerPreference(
  CLE_APPARENCE,
  APPARENCES,
  APPARENCE_PAR_DEFAUT,
);
