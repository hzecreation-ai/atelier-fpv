import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Glossaire } from '@/ui/Glossaire';

/** Glossaire ouvert depuis Plus. */
export default function GlossaireDePlus() {
  const { t } = useTranslation();
  const router = useRouter();
  return <Glossaire retour={<BoutonNavigation icone="chevron-left" texte={t('plus.titre')} onPress={() => router.dismissTo('/plus')} />} />;
}
