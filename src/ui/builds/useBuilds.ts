import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ecouterBuilds, lireBuilds, type BuildAvecLignes } from './liste';

/**
 * Tous les builds, relus chaque fois que l'écran s'ouvre ou revient, et après un changement fini pendant qu'il est
 * affiché. `effacerVides` : seulement depuis la liste ; ailleurs, un build tout neuf peut être ouvert dessous.
 */
export function useBuilds({ effacerVides }: { effacerVides: boolean }) {
  const [builds, setBuilds] = useState<readonly BuildAvecLignes[] | 'chargement' | 'erreur'>('chargement');
  const derniere = useRef(0);
  const lire = useCallback(async (effacer: boolean) => {
    const numero = ++derniere.current;
    let lus: typeof builds;
    try {
      lus = await lireBuilds(effacer);
    } catch {
      lus = 'erreur';
    }
    if (numero === derniere.current) setBuilds(lus);
  }, []);
  const relire = useCallback(() => lire(effacerVides), [lire, effacerVides]);
  useFocusEffect(
    useCallback(() => {
      void relire();
      // Sans effacer les builds vides : il peut y en avoir un tout neuf, en train de s'ouvrir.
      return ecouterBuilds(() => void lire(false));
    }, [relire, lire]),
  );
  return { builds, relire };
}
