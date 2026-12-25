import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from './Icone';
import { Texte } from './Texte';

/** Croix et mot « Fermer », à gauche de la barre du haut d'un écran plein. */
export function BoutonFermer({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('commun.fermer')}
      onPress={onPress}
      style={({ pressed }) => [styles.bouton, pressed && styles.appui]}
    >
      <Icone nom="close" taille="barre" />
      <Texte>{t('commun.fermer')}</Texte>
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bouton: {
      minHeight: HAUTEURS.zoneTactile,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      paddingRight: ESPACES.esp3,
      borderRadius: RAYONS.petit,
    },
    appui: { backgroundColor: couleurs.surface2 },
  }),
);
