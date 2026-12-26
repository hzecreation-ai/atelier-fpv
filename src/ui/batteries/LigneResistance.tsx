import { useTranslation } from 'react-i18next';

import { Ligne } from '../composants/Ligne';
import { formaterNombre, formaterUnite } from '../nombres';
import { useResistances } from './useResistances';

/** Ligne « Résistance interne » de la fiche, avec la dernière valeur mesurée, sans avis sur elle. */
export function LigneResistance({ batterieId, onPress }: { batterieId: string; onPress: () => void }) {
  const { t } = useTranslation();
  const { etat } = useResistances(batterieId);
  const derniere = typeof etat === 'object' ? etat.lignes[0] : undefined;
  return (
    <Ligne
      filet
      libelle={t('bat.ri.titre')}
      lectureValeur={derniere && t('bat.ri.milliohms.a11y', { valeur: formaterNombre(derniere.valeur_totale_mohm) })}
      valeur={derniere && formaterUnite(derniere.valeur_totale_mohm, 'mΩ')}
      onPress={onPress}
    />
  );
}
