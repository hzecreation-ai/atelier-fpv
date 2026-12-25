/**
 * Préférences du téléphone (ADR 0013) : choix d'affichage gardés après la fermeture.
 *
 * Elles sont dans le stockage clé-valeur d'expo-sqlite (un fichier à part), jamais dans la
 * table `reglage`, qui est exportée en entier. La lecture est synchrone : le premier rendu
 * connaît déjà le choix.
 */
import Storage from 'expo-sqlite/kv-store';

/** Préférence à valeurs fermées ; `defaut` si elle est absente, inconnue ou illisible. */
export function creerPreference<V extends string>(cle: string, valeurs: readonly V[], defaut: V) {
  return {
    lire(): V {
      try {
        const choix = Storage.getItemSync(cle);
        return valeurs.find((valeur) => valeur === choix) ?? defaut;
      } catch {
        return defaut;
      }
    },
    /** Un échec est sans message : le choix reste valable jusqu'à la fermeture. */
    enregistrer(valeur: V): void {
      try {
        Storage.setItemSync(cle, valeur);
      } catch {
        // Voulu : voir le ticket 012, « Choix du thème ».
      }
    },
  };
}
