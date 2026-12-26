import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { lireDelaiRappel, type DelaiRappel } from '@/domaine/batteries/rappels';
import { ouvrirDonnees } from '@/donnees/ouverture';

export const chargerDelai = async (): Promise<DelaiRappel> =>
  lireDelaiRappel(await (await ouvrirDonnees()).reglages.lire('jours_rappel_stockage'));

/** Relu chaque fois que l'écran s'ouvre ou revient. `undefined` : première lecture. */
export function useDelaiRappel() {
  const [delai, setDelai] = useState<DelaiRappel | 'erreur'>();
  const recharger = useCallback(async () => setDelai(await chargerDelai().catch(() => 'erreur' as const)), []);
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  return { delai, setDelai, recharger };
}
