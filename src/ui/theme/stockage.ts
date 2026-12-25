/**
 * Choix nuit / terrain gardé sur le téléphone (ticket 012).
 *
 * Il appartient au téléphone, pas aux données de l'atelier : il est dans le stockage
 * clé-valeur d'expo-sqlite (un fichier à part), jamais dans la table `reglage`, qui est
 * exportée en entier. La lecture est synchrone : le premier rendu connaît déjà le choix.
 */
import Storage from 'expo-sqlite/kv-store';

import { APPARENCES, type Apparence } from './jetons';

export const CLE_APPARENCE = 'apparence';
export const APPARENCE_PAR_DEFAUT: Apparence = 'nuit';

/** Choix enregistré ; nuit s'il est absent, inconnu ou illisible. Ne suit jamais le téléphone. */
export function lireApparence(): Apparence {
  try {
    const choix = Storage.getItemSync(CLE_APPARENCE);
    return APPARENCES.find((apparence) => apparence === choix) ?? APPARENCE_PAR_DEFAUT;
  } catch {
    return APPARENCE_PAR_DEFAUT;
  }
}

/** Enregistre le choix. Un échec est sans message : le thème reste changé jusqu'à la fermeture. */
export function enregistrerApparence(apparence: Apparence): void {
  try {
    Storage.setItemSync(CLE_APPARENCE, apparence);
  } catch {
    // Voulu : voir le ticket 012, « Choix du thème ».
  }
}
