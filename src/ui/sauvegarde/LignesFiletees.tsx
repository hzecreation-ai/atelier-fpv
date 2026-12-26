import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { ESPACES, FILET, stylesParApparence, useStyles } from '@/ui/theme';

/** Liste de textes, séparés par un filet. */
export function LignesFiletees({ children }: { children: ReactNode }) {
  const styles = useStyles(STYLES);
  return (
    <View>
      {Children.toArray(children).map((ligne, position) => (
        <View key={position} style={[styles.ligne, position > 0 && styles.filet]}>
          {ligne}
        </View>
      ))}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    ligne: { paddingVertical: ESPACES.esp3 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
  }),
);
