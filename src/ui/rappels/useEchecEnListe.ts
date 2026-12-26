import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { estProposable } from '@/domaine/batteries/etats';
import { rappelsAJour, suivreMisesAJour } from '@/rappels';

import { useRetirerSignal } from '../Confirmation';
import { direDansLaPage, direEchecRappels } from './suivre';

/**
 * `true` : la liste doit dire que les rappels ne sont pas à jour, car elle contient une gonflée ou une retirée. Elle
 * remplace alors le bandeau, mais seulement au premier plan : elle reste montée sous les autres écrans.
 */
export function useEchecEnListe(batteries: readonly BatterieAvecCycles[] = []): boolean {
  const { t } = useTranslation();
  const aJour = useSyncExternalStore(suivreMisesAJour, rappelsAJour);
  const retirer = useRetirerSignal();
  const ecartees = batteries.some(({ etat }) => !estProposable(etat));
  const dit = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (ecartees) {
        dit.current = true;
        retirer(t('bat.rappel.erreur'));
        return direDansLaPage('liste');
      }
      // La liste relue n'en a plus (supprimée, redevenue bonne) : le bandeau retiré à l'arrivée redevient utile.
      if (dit.current && !rappelsAJour()) direEchecRappels();
      dit.current = false;
    }, [ecartees, retirer, t]),
  );
  return ecartees && !aJour;
}
