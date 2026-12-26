import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { ecouterBatteries } from '../batteries/useBatteries';
import { ecouterQuads } from './quads';

/**
 * Relit quand l'écran s'ouvre ou revient, quand l'appli repasse au premier plan (« Chargée aujourd'hui »), et après un
 * changement fini pendant qu'il est affiché, « Annuler » d'un lot de batteries compris. `lire` doit être stable.
 * `chargement` : première lecture, trop brève pour un indicateur. `perime` : la dernière relecture a échoué ; ce qui
 * était lu reste, une saisie peut être en cours (BUG-030), et l'écran le dit.
 */
export function useLecture<T>(lire: () => Promise<T>) {
  const [etat, setEtat] = useState<{ lu: T } | 'chargement' | 'erreur'>('chargement');
  const [perime, setPerime] = useState(false);
  /** Lecture qui a donné ce qui est montré : celle d'un autre quad ne vaut rien ici. */
  const montree = useRef<() => Promise<T>>(undefined);
  const derniere = useRef(0);
  const relire = useCallback(async () => {
    const numero = ++derniere.current;
    const lu = await lire().then(
      (valeur) => ({ lu: valeur }),
      () => 'erreur' as const,
    );
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero !== derniere.current) return;
    const garder = lu === 'erreur' && montree.current === lire;
    setPerime(garder);
    if (garder) return;
    montree.current = lu === 'erreur' ? undefined : lire;
    setEtat(lu);
  }, [lire]);
  useFocusEffect(
    useCallback(() => {
      void relire();
      const oublis = [ecouterQuads, ecouterBatteries].map((ecouter) => ecouter(() => void relire()));
      const ecoute = AppState.addEventListener('change', (etat) => {
        if (etat === 'active') void relire();
      });
      return () => {
        oublis.forEach((oublier) => oublier());
        ecoute.remove();
      };
    }, [relire]),
  );
  return { etat, perime, relire };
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
