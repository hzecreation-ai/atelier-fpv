import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { EtatVide } from '../composants/EtatVide';

/** Catalogue illisible : le dire, et proposer de recommencer. */
export function ErreurCatalogue({ onReessayer }: { onReessayer: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.bloc}>
      <EtatVide icone="alert-circle-outline" texte={t('cat.erreur')} />
      <Bouton texte={t('commun.reessayer')} onPress={onReessayer} />
    </View>
  );
}

const styles = StyleSheet.create({ bloc: { flexGrow: 1, gap: ESPACES.esp6 } });
