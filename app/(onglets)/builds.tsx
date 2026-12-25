import { useTranslation } from 'react-i18next';

import { Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { ICONE_ONGLET } from '@/ui/onglets';

export default function Builds() {
  const { t } = useTranslation();
  return (
    <Ecran titre={t('cal.liste.titre')}>
      <EtatVide icone={ICONE_ONGLET.builds} texte={t('cal.liste.vide')} pasEncoreDisponible />
    </Ecran>
  );
}
