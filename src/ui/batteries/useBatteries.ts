import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import type { LectureBatteries } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';

const ecoutes = new Set<() => void>();
/** Fait relire les batteries affichées : elles ont changé sans que l'écran s'ouvre (« Annuler » d'un lot). */
export const prevenirBatteries = () => ecoutes.forEach((ecoute) => ecoute());

/** Rend la fonction qui arrête d'écouter. */
export function ecouterBatteries(ecoute: () => void): () => void {
  ecoutes.add(ecoute);
  return () => void ecoutes.delete(ecoute);
}

/** `chargement` : première lecture, trop brève pour un indicateur. */
export type EtatBatteries = 'chargement' | 'erreur' | (LectureBatteries & { lueLe: Date });

/**
 * Batteries du pilote, relues quand l'écran s'ouvre ou revient, et quand l'appli repasse au premier plan :
 * « Chargée aujourd'hui » ne doit pas rester affiché le lendemain.
 */
export function useBatteries(): { etat: EtatBatteries; recharger: () => Promise<void> } {
  const [etat, setEtat] = useState<EtatBatteries>('chargement');
  const derniere = useRef(0);
  const recharger = useCallback(async () => {
    const numero = ++derniere.current;
    const lu = await ouvrirDonnees()
      .then(({ batteries }) => batteries.lister())
      .then((lecture) => ({ ...lecture, lueLe: new Date() }))
      .catch(() => 'erreur' as const);
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero === derniere.current) setEtat(lu);
  }, []);
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  useEffect(() => ecouterBatteries(() => void recharger()), [recharger]);
  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (nouvel) => {
      if (nouvel === 'active') void recharger();
    });
    return () => ecoute.remove();
  }, [recharger]);
  return { etat, recharger };
}
