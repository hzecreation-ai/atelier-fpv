import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, FILET, HAUTEURS, MARGE_RANG, POLICE_AGRANDIE, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

interface Props {
  /** Ce que lit le lecteur d'écran : le rang se lit d'un bloc. */
  lecture: string;
  gauche: ReactNode;
  /** Passe sous la partie gauche quand la police est agrandie. */
  droite?: ReactNode;
  /** Filet au-dessus : sur tous les rangs d'une liste sauf le premier. */
  filet?: boolean;
  /** Rang de plusieurs lignes : plus aéré, et la partie droite reste en haut. */
  haut?: boolean;
  onPress?: () => void;
  /** Rang dont l'appui montre la suite dessous : dit au lecteur d'écran si elle est affichée. */
  ouvert?: boolean;
}

/** Rang d'une longue liste, posé sur le fond de l'écran, sans carte ni chevron. */
export function Rang({ lecture, gauche, droite, filet, haut, onPress, ouvert }: Props) {
  const styles = useStyles(STYLES);
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const style = [styles.rang, haut && styles.haut, empile && styles.empile, filet && styles.filet];
  const contenu = (
    <>
      <View style={!empile && styles.gauche}>{gauche}</View>
      {droite !== undefined && <View style={!empile && styles.droite}>{droite}</View>}
    </>
  );
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={lecture} style={style}>
        {contenu}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lecture}
      accessibilityState={ouvert === undefined ? undefined : { expanded: ouvert }}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && styles.appui]}
    >
      {contenu}
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    rang: {
      minHeight: HAUTEURS.commande,
      paddingVertical: MARGE_RANG,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: ESPACES.esp4,
    },
    haut: { alignItems: 'flex-start', paddingVertical: ESPACES.esp4 },
    empile: { flexDirection: 'column', alignItems: 'stretch', justifyContent: 'center', gap: ESPACES.esp1 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
    gauche: { flex: 1 },
    droite: { flexShrink: 1, maxWidth: '66%', alignItems: 'flex-end' },
  }),
);
