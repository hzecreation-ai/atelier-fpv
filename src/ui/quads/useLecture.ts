import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { ecouterQuads } from './quads';

/**
 * Relit quand l'écran s'ouvre ou revient, quand l'appli repasse au premier plan (« Chargée aujourd'hui »), et après un changement fini pendant qu'il est affiché. `lire` doit être
 * stable. `chargement` : première lecture, trop brève pour un indicateur.
 */
export function useLecture<T>(lire: () => Promise<T>) {
  const [etat, setEtat] = useState<{ lu: T } | 'chargement' | 'erreur'>('chargement');
  const derniere = useRef(0);
  const relire = useCallback(async () => {
    const numero = ++derniere.current;
    const lu = await lire().then(
      (valeur) => ({ lu: valeur }),
      () => 'erreur' as const,
    );
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero === derniere.current) setEtat(lu);
  }, [lire]);
  useFocusEffect(
    useCallback(() => {
      void relire();
      const oublier = ecouterQuads(() => void relire());
      const ecoute = AppState.addEventListener('change', (etat) => {
        if (etat === 'active') void relire();
      });
      return () => {
        oublier();
        ecoute.remove();
      };
    }, [relire]),
  );
  return { etat, relire };
}

/**
 * La première valeur lue, gardée tant que l'écran est ouvert : point de départ d'une saisie, qu'une relecture ou une
 * erreur suivante ne doit pas remplacer.
 */
export function useDepart<T>(lire: () => Promise<T>) {
  const { etat, relire } = useLecture(lire);
  const [depart, setDepart] = useState<{ lu: T }>();
  if (depart === undefined && typeof etat === 'object') setDepart(etat);
  return { depart, enErreur: depart === undefined && etat === 'erreur', relire };
}
