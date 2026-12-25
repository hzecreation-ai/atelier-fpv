import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';

/** Liste sans résultat. `onToutesTailles` : seulement si un filtre de taille est actif. */
export function AucunePiece({ onToutesTailles }: { onToutesTailles?: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.bloc}>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={t('cat.vide.titre')} style={styles.message}>
        <Icone nom="magnify" taille="bloc" couleur="texte2" />
        <Texte variante="titreSection" style={styles.titre}>
          {t('cat.vide.titre')}
        </Texte>
      </View>
      {onToutesTailles && (
        <Bouton variante="secondaire" texte={t('cat.vide.toutes_tailles')} onPress={onToutesTailles} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp7, paddingTop: ESPACES.esp8 },
  message: { alignItems: 'center', gap: ESPACES.esp5 },
  titre: { textAlign: 'center' },
});
