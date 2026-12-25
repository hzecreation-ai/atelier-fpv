import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles, useThemeAtelier } from '@/ui/theme';

import { Icone } from './Icone';
import { Texte } from './Texte';

/** Bascule nuit / terrain en un appui (identite.md §2.4). Le bouton annonce le thème où il mène. */
export function BoutonMode() {
  const { t } = useTranslation();
  const { apparence, changerApparence } = useThemeAtelier();
  const styles = useStyles(STYLES);
  const cible = apparence === 'nuit' ? 'terrain' : 'nuit';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(`apparence.${cible}.a11y`)}
      onPress={() => changerApparence(cible)}
      style={({ pressed }) => [styles.bouton, pressed && styles.appui]}
    >
      <Icone nom={cible === 'terrain' ? 'white-balance-sunny' : 'moon-waning-crescent'} />
      <Texte variante="petit" fort>
        {t(`apparence.${cible}`)}
      </Texte>
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs, fondCommande, contourCommande }) =>
  StyleSheet.create({
    bouton: {
      minHeight: HAUTEURS.zoneTactile,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      paddingHorizontal: ESPACES.esp4,
      paddingVertical: ESPACES.esp1,
      backgroundColor: fondCommande,
      borderWidth: contourCommande,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    appui: { backgroundColor: couleurs.trait },
  }),
);
