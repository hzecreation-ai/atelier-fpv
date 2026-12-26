import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { rappelsAJour, suivreMisesAJour } from '@/rappels';

import { useRetirerSignal, useSignaler } from '../Confirmation';
import { surEchecRappels } from './suivre';

/** Dit un échec des rappels, où que soit le pilote : le téléphone peut mettre 30 s à répondre. À placer une seule fois. */
export function EchecRappels() {
  const { t } = useTranslation();
  const signaler = useSignaler();
  const retirer = useRetirerSignal();
  useEffect(() => {
    surEchecRappels(() => signaler(t('bat.rappel.erreur')));
    return () => surEchecRappels(undefined);
  }, [signaler, t]);
  // Mis à jour depuis : le message n'est plus vrai.
  useEffect(
    () =>
      suivreMisesAJour(() => {
        if (rappelsAJour()) retirer(t('bat.rappel.erreur'));
      }),
    [retirer, t],
  );
  return null;
}
