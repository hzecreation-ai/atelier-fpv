import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ouvrirDonnees } from '@/donnees/ouverture';
import type { Lecture } from '@/donnees/tables';
import type { LigneResistanceInterne } from '@/donnees/types';

export type EtatResistances = 'chargement' | 'erreur' | Lecture<LigneResistanceInterne>;

const abonnes = new Set<() => void>();
/** « Annuler » peut répondre sur un autre écran que celui de la suppression : chacun se relit. */
const prevenir = () => abonnes.forEach((relire) => relire());

export async function supprimerMesure(id: string): Promise<void> {
  await (await ouvrirDonnees()).resistancesInternes.supprimer(id);
  prevenir();
}

export async function remettreMesure(mesure: LigneResistanceInterne): Promise<void> {
  await (await ouvrirDonnees()).resistancesInternes.remettre(mesure);
  prevenir();
}

/** Mesures d'une batterie, la plus récente d'abord, relues quand l'écran s'ouvre ou revient. */
export function useResistances(batterieId: string): { etat: EtatResistances; recharger: () => Promise<void> } {
  const [etat, setEtat] = useState<EtatResistances>('chargement');
  const derniere = useRef(0);
  const recharger = useCallback(async () => {
    const numero = ++derniere.current;
    const lu = await ouvrirDonnees()
      .then(({ resistancesInternes }) => resistancesInternes.lister(batterieId))
      .catch(() => 'erreur' as const);
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (numero === derniere.current) setEtat(lu);
  }, [batterieId]);
  useFocusEffect(
    useCallback(() => {
      void recharger();
    }, [recharger]),
  );
  useEffect(() => {
    const relire = () => void recharger();
    abonnes.add(relire);
    return () => void abonnes.delete(relire);
  }, [recharger]);
  return { etat, recharger };
}
