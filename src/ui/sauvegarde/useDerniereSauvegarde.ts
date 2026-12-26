import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { RappelSauvegarde } from '@/domaine/sauvegarde/rappel';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { lireRappelEnBase } from '@/rappels/sauvegarde';

export interface EtatSauvegarde {
  /** Date ISO de la dernière sauvegarde confirmée ; `null` si aucune n'est notée ou si elle est illisible. */
  derniere: string | null;
  /** L'heure du téléphone a changé depuis : cette date n'est peut-être pas la bonne. */
  future: boolean;
  /** Ni batterie, ni quad, ni build, ni pièce. */
  vide: boolean;
  rappel: RappelSauvegarde;
}

async function lire(): Promise<EtatSauvegarde | 'erreur'> {
  try {
    const depots = await ouvrirDonnees();
    const [derniere, vide, rappel] = await Promise.all([
      depots.reglages.lire('derniere_sauvegarde'),
      depots.sauvegarde.estVide(),
      lireRappelEnBase(depots),
    ]);
    const instant_ms = Date.parse(derniere ?? '');
    return { derniere: Number.isNaN(instant_ms) ? null : derniere, future: instant_ms > Date.now(), vide, rappel };
  } catch {
    return 'erreur';
  }
}

/** Relu chaque fois que l'écran s'ouvre ou revient, et au retour dans l'appli : l'échéance a pu passer. `undefined` : première lecture. */
export function useDerniereSauvegarde() {
  const [etat, setEtat] = useState<EtatSauvegarde | 'erreur'>();
  const recharger = useCallback(async () => setEtat(await lire()), []);
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (nouvel) => {
      if (nouvel === 'active') void recharger();
    });
    return () => ecoute.remove();
  }, [recharger]);
  return { etat, recharger };
}
