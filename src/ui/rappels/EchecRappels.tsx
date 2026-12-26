import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useSignaler } from '../Confirmation';
import { surEchecRappels } from './suivre';

/** Dit un échec des rappels, où que soit le pilote : le téléphone peut mettre 30 s à répondre. À placer une seule fois. */
export function EchecRappels() {
  const { t } = useTranslation();
  const signaler = useSignaler();
  useEffect(() => {
    surEchecRappels(() => signaler(t('bat.rappel.erreur')));
    return () => surEchecRappels(undefined);
  }, [signaler, t]);
  return null;
}
