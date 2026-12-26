import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';

import { type Autorisation, demanderAutorisation, lireAutorisation, type SorteRappel } from '@/rappels/autorisation';
import { replanifierRappelSauvegarde } from '@/rappels/sauvegarde';

import { useSignaler } from '../Confirmation';
import { suivreRappels, suivreRappelSauvegarde } from './suivre';

/** `inconnue` : le téléphone n'a pas pu le dire. */
export type AutorisationLue = Autorisation | 'inconnue';

async function lireOuInconnue(sorte?: SorteRappel): Promise<AutorisationLue> {
  try {
    return await lireAutorisation(sorte);
  } catch {
    return 'inconnue';
  }
}

/** Affiche la question du téléphone, puis remet les rappels à jour. `null` : la question n'a pas pu être posée. */
export function useDemanderRappels(sorte?: SorteRappel) {
  const { t } = useTranslation();
  const signaler = useSignaler();
  return async (): Promise<AutorisationLue | null> => {
    try {
      await demanderAutorisation();
    } catch {
      signaler(t(sorte === 'sauvegarde' ? 'sauvegarde.rappel.demande_erreur' : 'bat.rappel.demande.erreur'));
      return null;
    }
    suivreRappels();
    // Ailleurs que sur son écran, un échec du rappel de sauvegarde n'est pas dit : les avis parlent des batteries.
    if (sorte === 'sauvegarde') suivreRappelSauvegarde();
    else void replanifierRappelSauvegarde().catch(() => {});
    return lireOuInconnue(sorte);
  };
}

/**
 * Autorisation des notifications, relue au retour sur l'écran et dans l'appli : elle se change aussi dans les
 * réglages du téléphone. `null` : pas encore lue.
 */
export function useAutorisation(sorte?: SorteRappel) {
  const demanderRappels = useDemanderRappels(sorte);
  const [autorisation, setAutorisation] = useState<AutorisationLue | null>(null);
  const derniere = useRef(0);

  const suivre = useCallback(async (lecture: Promise<AutorisationLue | null>) => {
    const numero = ++derniere.current;
    const lue = await lecture;
    // Une lecture plus récente est partie entre-temps : elle seule compte.
    if (lue !== null && numero === derniere.current) setAutorisation(lue);
  }, []);
  const lire = useCallback(() => void suivre(lireOuInconnue(sorte)), [suivre, sorte]);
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
