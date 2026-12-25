import { useTranslation } from 'react-i18next';

import { BoutonMode } from '@/ui/composants/BoutonMode';
import { Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { ICONE_ONGLET } from '@/ui/onglets';

export default function Batteries() {
  const { t } = useTranslation();
  return (
    <Ecran titre={t('bat.liste.titre')} action={<BoutonMode />}>
      <EtatVide icone={ICONE_ONGLET.batteries} texte={t('bat.liste.vide')} pasEncoreDisponible />
    </Ecran>
  );
}
