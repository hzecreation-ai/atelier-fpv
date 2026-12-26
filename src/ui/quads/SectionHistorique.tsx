import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { formaterNombre } from '../nombres';
import { preparerHistorique } from './historique';
import { ChangementsIllisibles, LigneHistorique } from './LigneHistorique';
import { lienHistorique } from './navigation';
import { CHANGEMENTS_DE_LA_FICHE, type HistoriqueLu } from './quads';

/** Derniers changements de pièces, dans la fiche ; rien tant qu'il n'y en a pas. */
export function SectionHistorique({ id, historique: { lecture, nombre } }: { id: string; historique: HistoriqueLu }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { lignes, illisibles } = useMemo(() => preparerHistorique(t, lecture), [t, lecture]);
  if (nombre === 0) return null;
  return (
    <View>
      <Texte variante="titreSection" accessibilityRole="header">
        {t('quad.historique.titre')}
      </Texte>
      {lignes.map((ligne, index) => (
        <LigneHistorique key={ligne.id} ligne={ligne} filet={index > 0} />
      ))}
      <ChangementsIllisibles nombre={illisibles} />
      {nombre > CHANGEMENTS_DE_LA_FICHE && (
        <Lien bouton texte={t('quad.historique.tout', { n: formaterNombre(nombre) })} onPress={() => router.navigate(lienHistorique(id))} />
      )}
    </View>
  );
}
