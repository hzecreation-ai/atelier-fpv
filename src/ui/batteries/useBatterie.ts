import { useLocalSearchParams } from 'expo-router';

import { useBatteries } from './useBatteries';

/** La batterie de l'adresse, avec toutes les autres ; ni `batterie` ni `illisible` : elle n'existe plus. */
export function useBatterie() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { etat, recharger } = useBatteries();
  const lues = typeof etat === 'object' ? etat : undefined;
  return {
    id,
    lues,
    batterie: lues?.lignes.find((ligne) => ligne.id === id),
    illisible: lues?.illisibles.find((ligne) => ligne.id === id),
    enErreur: etat === 'erreur',
    recharger,
  };
}
