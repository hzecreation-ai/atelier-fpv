import { useEffect, type ComponentRef, type ReactNode, type Ref } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { ECART_SECTIONS, ESPACES, HAUTEURS, MARGE_ECRAN, stylesParApparence, useStyles } from '@/ui/theme';

import { useDeclarerPied } from '../Confirmation';
import { Texte } from './Texte';

interface Props {
  titre?: string;
  /** À gauche de la barre du haut, à la place du titre (« Fermer »). */
  retour?: ReactNode;
  /** À droite de la barre du haut (bouton de mode). */
  action?: ReactNode;
  /** Écran plein, sans la barre d'onglets : il garde lui-même la place de la zone système du bas. */
  sansOnglets?: boolean;
  /** Le contenu est une liste qui défile elle-même (`CONTENU_ECRAN` donne ses marges). */
  liste?: boolean;
  /** Fixe en bas, sous le contenu qui défile. */
  pied?: ReactNode;
  /** Rang de l'enfant qui reste en haut pendant le défilement ; il lui faut un fond opaque. */
  fixe?: number;
  /** Pour faire défiler l'écran jusqu'à un champ. */
  refDefilement?: Ref<ComponentRef<typeof ScrollView>>;
  children: ReactNode;
}

const BORDS: Edge[] = ['top', 'left', 'right'];

/** Cadre de tous les écrans : barre du haut fixe, contenu qui défile. */
export function Ecran({ titre, retour, action, sansOnglets = false, liste = false, pied, fixe, refDefilement, children }: Props) {
  const styles = useStyles(STYLES);
  return (
    <SafeAreaView edges={sansOnglets ? [...BORDS, 'bottom'] : BORDS} style={styles.ecran}>
      <View style={styles.barre}>
        {retour}
        {titre !== undefined && (
          <Texte variante="titre" accessibilityRole="header" style={styles.titre}>
            {titre}
          </Texte>
        )}
        {action}
      </View>
      <KeyboardAvoidingView behavior="padding" style={styles.defilement}>
        {liste ? (
          children
        ) : (
          // Un bouton répond au premier appui même quand le clavier est ouvert.
          <ScrollView
            ref={refDefilement}
            stickyHeaderIndices={fixe === undefined ? undefined : [fixe]}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[CONTENU_ECRAN, styles.contenu]}
          >
            {children}
          </ScrollView>
        )}
        {pied !== undefined && <Pied>{pied}</Pied>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Pied({ children }: { children: ReactNode }) {
  const styles = useStyles(STYLES);
  const declarer = useDeclarerPied();
  useEffect(() => () => declarer(0), [declarer]);
  return (
    <View style={styles.pied} onLayout={({ nativeEvent }) => declarer(nativeEvent.layout.height)}>
      {children}
    </View>
  );
}

/** Marges du contenu, communes aux écrans et à leurs listes. */
export const CONTENU_ECRAN = {
  flexGrow: 1,
  paddingTop: ESPACES.esp2,
  paddingBottom: ESPACES.esp6,
  paddingHorizontal: MARGE_ECRAN,
} as const;

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    ecran: { flex: 1, backgroundColor: couleurs.fond },
    barre: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      // Avec `flexWrap`, `alignItems` ne centre pas dans la hauteur minimale : le titre sauterait d'un onglet à l'autre.
      alignContent: 'center',
      justifyContent: 'space-between',
      gap: ESPACES.esp2,
      minHeight: HAUTEURS.zoneTactile + ESPACES.esp3 + ESPACES.esp1,
      paddingTop: ESPACES.esp3,
      paddingBottom: ESPACES.esp1,
      paddingHorizontal: MARGE_ECRAN,
    },
    titre: { flexShrink: 1 },
    defilement: { flex: 1 },
    contenu: { gap: ECART_SECTIONS },
    pied: { paddingTop: ESPACES.esp3, paddingBottom: ESPACES.esp4, paddingHorizontal: MARGE_ECRAN },
  }),
);
