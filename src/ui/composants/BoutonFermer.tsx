import { useTranslation } from 'react-i18next';

import { BoutonNavigation } from './BoutonNavigation';

/** Croix et mot « Fermer », à gauche de la barre du haut d'un écran plein. */
export function BoutonFermer({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return <BoutonNavigation icone="close" texte={t('commun.fermer')} onPress={onPress} />;
}
