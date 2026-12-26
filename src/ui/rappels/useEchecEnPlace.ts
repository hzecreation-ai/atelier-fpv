import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { estProposable } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { rappelsAJour, suivreMisesAJour } from '@/rappels';

import { useRetirerSignal } from '../Confirmation';
import { direDansLaPage, direEchecRappels } from './suivre';

/**
 * `true` : l'écran doit dire que les rappels ne sont pas à jour, car il montre une gonflée ou une retirée ; un ancien
 * rappel de stockage peut encore sonner et dire le contraire de la consigne. Il remplace alors le bandeau, mais
 * seulement au premier plan : la liste et la fiche restent montées sous les autres écrans.
 *
 * `etats` : ceux que l'écran montre, `null` s'il est illisible. Dans une page, la consigne de sécurité s'affiche :
 * tout message sans « Annuler » lui laisse la place. Dans la liste, seul l'échec des rappels est retiré.
 */
export function useEchecEnPlace(ou: 'page' | 'liste', etats: readonly (EtatBatterie | null)[] = []): boolean {
  const { t } = useTranslation();
  const aJour = useSyncExternalStore(suivreMisesAJour, rappelsAJour);
  const retirer = useRetirerSignal();
  const ecartee = etats.find((etat) => etat !== null && !estProposable(etat));
  const dit = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (ecartee) {
        dit.current = true;
        retirer(ou === 'liste' ? t('bat.rappel.erreur') : undefined);
        return direDansLaPage(ou);
      }
      // L'écran relu n'en a plus (supprimée, redevenue bonne) : le bandeau retiré à l'arrivée redevient utile.
      if (dit.current && !rappelsAJour()) direEchecRappels();
      dit.current = false;
    }, [ou, ecartee, retirer, t]),
  );
  return ecartee !== undefined && !aJour;
}
