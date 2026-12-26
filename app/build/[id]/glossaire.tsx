import { useTranslation } from 'react-i18next';

import { useFermer } from '@/ui/builds/useFermer';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Glossaire } from '@/ui/Glossaire';

/** Glossaire ouvert par-dessus un build, qui reste tel quel dessous. */
export default function GlossaireDuBuild() {
  const { t } = useTranslation();
  return <Glossaire sansOnglets retour={<BoutonNavigation icone="chevron-left" texte={t('cal.nav.pieces')} onPress={useFermer()} />} />;
}
