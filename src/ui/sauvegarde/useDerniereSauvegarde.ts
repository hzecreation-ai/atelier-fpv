import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { ouvrirDonnees } from '@/donnees/ouverture';

export interface EtatSauvegarde {
  /** Date ISO de la dernière sauvegarde confirmée ; `null` si aucune n'est notée ou si elle est illisible. */
  derniere: string | null;
  /** L'heure du téléphone a changé depuis : cette date n'est peut-être pas la bonne. */
  future: boolean;
  /** Ni batterie, ni quad, ni build, ni pièce. */
  vide: boolean;
}

async function lire(): Promise<EtatSauvegarde | 'erreur'> {
  try {
    const { reglages, sauvegarde } = await ouvrirDonnees();
    const [derniere, vide] = await Promise.all([reglages.lire('derniere_sauvegarde'), sauvegarde.estVide()]);
    const instant_ms = Date.parse(derniere ?? '');
    return { derniere: Number.isNaN(instant_ms) ? null : derniere, future: instant_ms > Date.now(), vide };
  } catch {
    return 'erreur';
  }
}

/** Relu chaque fois que l'écran s'ouvre ou revient. `undefined` : première lecture. */
export function useDerniereSauvegarde() {
  const [etat, setEtat] = useState<EtatSauvegarde | 'erreur'>();
  const recharger = useCallback(async () => setEtat(await lire()), []);
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  return { etat, recharger };
}
