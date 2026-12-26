import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';

import { type Autorisation, demanderAutorisation, lireAutorisation } from '@/rappels/autorisation';

import { useSignaler } from '../Confirmation';
import { suivreRappels } from './suivre';

/** Affiche la question du téléphone, puis remet les rappels à jour. `null` : la question n'a pas pu être posée. */
export function useDemanderRappels() {
  const { t } = useTranslation();
  const signaler = useSignaler();
  return async (): Promise<Autorisation | null> => {
    try {
      const obtenue = await demanderAutorisation();
      suivreRappels();
      return obtenue;
    } catch {
      signaler(t('bat.rappel.erreur'));
      return null;
    }
  };
}

/**
 * Autorisation des notifications, relue au retour sur l'écran et dans l'appli : elle se change aussi dans les
 * réglages du téléphone. `null` : pas encore lue, ou illisible.
 */
export function useAutorisation() {
  const demanderRappels = useDemanderRappels();
  const [autorisation, setAutorisation] = useState<Autorisation | null>(null);
  const derniere = useRef(0);

  const suivre = useCallback(async (lecture: Promise<Autorisation | null>) => {
    const numero = ++derniere.current;
    const lue = await lecture;
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (lue !== null && numero === derniere.current) setAutorisation(lue);
  }, []);
  const lire = useCallback(() => void suivre(lireAutorisation()).catch(() => {}), [suivre]);
  useFocusEffect(lire);
  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') lire();
    });
    return () => ecoute.remove();
  }, [lire]);

  // En cas d'échec, le bouton reste : le pilote peut réessayer.
  return { autorisation, demander: () => suivre(demanderRappels()) };
}
