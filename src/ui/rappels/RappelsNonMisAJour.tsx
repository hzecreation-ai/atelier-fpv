import { useEffect, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { rappelsAJour, suivreMisesAJour } from '@/rappels';

import { Texte } from '../composants/Texte';
import { useRetirerSignal } from '../Confirmation';
import { direDansLaPage } from './suivre';

/**
 * Gonflée ou retirée : un ancien rappel de stockage peut encore sonner et dire le contraire de la consigne. À placer
 * juste après elle, et toujours : le bandeau du même échec est retiré, il la cacherait.
 */
export function RappelsNonMisAJour() {
  const { t } = useTranslation();
  const aJour = useSyncExternalStore(suivreMisesAJour, rappelsAJour);
  const retirer = useRetirerSignal();
  useEffect(() => {
    // Un échec plus ancien, dit ou encore en attente derrière une confirmation.
    retirer(t('bat.rappel.erreur'));
    return direDansLaPage();
  }, [retirer, t]);
  return aJour ? null : <Texte>{t('bat.rappel.erreur_ecartee')}</Texte>;
}
