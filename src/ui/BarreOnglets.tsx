import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from './composants/Icone';
import { Texte } from './composants/Texte';
import { ICONE_ONGLET, type NomOnglet } from './onglets';

/**
 * Barre d'onglets de l'identité visuelle. Celle du routeur a une hauteur fixe,
 * qui couperait les mots quand la police du téléphone est agrandie.
 */
export function BarreOnglets({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.barre, { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}
    >
      {state.routes.map((route, index) => {
        const nom = route.name as NomOnglet;
        const actif = index === state.index;
        const couleur = actif ? 'accent' : 'texte2';
        const ouvrir = () => {
          const evenement = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!actif && !evenement.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={t(`onglets.${nom}`)}
            accessibilityState={{ selected: actif }}
            onPress={ouvrir}
            style={styles.onglet}
          >
            <Icone nom={ICONE_ONGLET[nom]} taille="barre" couleur={couleur} />
            {/* Le mot grandit avec la police du téléphone, puis se limite à la largeur de l'onglet. */}
            <Texte variante="onglet" fort={actif} couleur={couleur} numberOfLines={1} adjustsFontSizeToFit>
              {t(`onglets.${nom}`)}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    barre: { flexDirection: 'row', backgroundColor: couleurs.surface },
    onglet: {
      flex: 1,
      minHeight: HAUTEURS.onglets,
      paddingHorizontal: ESPACES.esp1,
      paddingVertical: ESPACES.esp2,
      alignItems: 'center',
      justifyContent: 'center',
      gap: ESPACES.esp1,
    },
  }),
);
