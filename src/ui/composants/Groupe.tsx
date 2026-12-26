import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, FILET, LARGEUR_PETIT_ECRAN, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

/** Surface qui réunit des informations secondaires, sans contour. */
export function Groupe({ children }: { children: ReactNode }) {
  const styles = useStyles(STYLES);
  const { width } = useWindowDimensions();
  return <View style={[styles.groupe, width < LARGEUR_PETIT_ECRAN && styles.petitEcran]}>{children}</View>;
}

/** Bloc suivant du groupe, sous un filet. */
export function SuiteGroupe({ children }: { children: ReactNode }) {
  return <View style={useStyles(STYLES).suite}>{children}</View>;
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    groupe: { backgroundColor: couleurs.surface, borderRadius: RAYONS.groupe, padding: ESPACES.esp5 },
    petitEcran: { padding: ESPACES.esp4 },
    suite: { marginTop: ESPACES.esp4, paddingTop: ESPACES.esp4, borderTopWidth: FILET, borderTopColor: couleurs.trait },
  }),
);
