import { useTranslation } from 'react-i18next';

import { Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { ICONE_ONGLET } from '@/ui/onglets';

export default function Atelier() {
  const { t } = useTranslation();
  return (
    <Ecran titre={t('atelier.liste.titre')}>
      <EtatVide icone={ICONE_ONGLET.atelier} texte={t('atelier.liste.vide')} pasEncoreDisponible />
    </Ecran>
  );
}
