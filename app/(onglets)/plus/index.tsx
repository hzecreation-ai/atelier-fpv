import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { estVisible } from '@/fonctions';
import { Ecran } from '@/ui/composants/Ecran';
import { Groupe } from '@/ui/composants/Groupe';
import { Ligne, LigneChoix } from '@/ui/composants/Ligne';
import { Texte } from '@/ui/composants/Texte';
import { APPARENCES, ESPACES, useThemeAtelier } from '@/ui/theme';

export default function Plus() {
  const { t } = useTranslation();
  const router = useRouter();
  const { apparence, changerApparence } = useThemeAtelier();
  return (
    <Ecran titre={t('plus.titre')}>
      {estVisible('calculateur') && (
        <Groupe>
          <Ligne libelle={t('cat.titre')} onPress={() => router.push('/plus/catalogue')} />
        </Groupe>
      )}
      <View style={styles.section}>
        <Texte variante="titreSection" accessibilityRole="header">
          {t('reglages.titre')}
        </Texte>
        <Groupe>
          <Texte variante="petit" couleur="texte2">
            {t('reglages.apparence.titre')}
          </Texte>
          <View accessibilityRole="radiogroup">
            {APPARENCES.map((choix, index) => (
              <LigneChoix
                key={choix}
                libelle={t(`reglages.apparence.${choix}`)}
                filet={index > 0}
                choisie={choix === apparence}
                onPress={() => changerApparence(choix)}
              />
            ))}
          </View>
        </Groupe>
      </View>
      {__DEV__ && (
        <Groupe>
          <Ligne libelle={t('plus.demo')} onPress={() => router.push('/demonstration')} />
        </Groupe>
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({ section: { gap: ESPACES.esp3 } });
