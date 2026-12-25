import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Page provisoire « Atelier FPV » (ticket 001), volontairement sans design :
 * ni couleur ni police tant que l'identité visuelle (D1) n'est pas validée.
 */
export default function Accueil() {
  const { t } = useTranslation();
  return (
    <SafeAreaView>
      <Text accessibilityRole="header">{t('accueil.titre')}</Text>
      <Text>{t('accueil.provisoire')}</Text>
    </SafeAreaView>
  );
}
