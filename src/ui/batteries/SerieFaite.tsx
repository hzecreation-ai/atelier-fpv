import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Ecran } from '../composants/Ecran';
import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { lienPlanche } from './navigation';

/** Après l'enregistrement d'une série : la suite logique, ses QR codes, est à un appui. */
export function SerieFaite({ ids, onPlusTard }: { ids: readonly string[]; onPlusTard: () => void }) {
  const { t } = useTranslation();
  const router = useRouter();
  const faite = t('bat.ajout.serie_faite', { n: ids.length });
  useEffect(() => AccessibilityInfo.announceForAccessibility(faite), [faite]);
  return (
    <Ecran sansOnglets>
      <View style={styles.bloc}>
        <Texte variante="titre" accessibilityRole="header">
          {faite}
        </Texte>
        <Texte>{t('bat.ajout.serie_suite')}</Texte>
        <View style={styles.boutons}>
          {/* À la place de cet écran : le retour de la planche mène à la liste. */}
          <Bouton texte={t('bat.ajout.creer_planche')} onPress={() => router.replace(lienPlanche(ids))} />
          <View style={styles.centre}>
            <Lien bouton texte={t('bat.ajout.plus_tard')} onPress={onPlusTard} />
          </View>
        </View>
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  boutons: { marginTop: ESPACES.esp4, gap: ESPACES.esp2 },
  centre: { flexDirection: 'row', justifyContent: 'center' },
});
