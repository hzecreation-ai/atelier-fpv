import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';

import { ESPACES, MARGE_ECRAN, RAYONS, stylesParApparence, useStyles, VOILE } from '@/ui/theme';

import { Bouton } from './Bouton';
import { Texte } from './Texte';

interface PropsQuestion {
  question: string;
  /** Suite de la question, en plus petit. */
  detail?: string;
  /** Garde tout en l'état ; aussi le bouton retour du téléphone. */
  renoncer: { texte: string; onPress: () => void };
  confirmer: { texte: string; onPress: () => void };
}

/**
 * Boîte posée par-dessus l'écran assombri ; elle défile si elle est plus haute que lui. `onFermer` : bouton retour du téléphone.
 * Cachée tant qu'un autre écran, ouvert par une notification, est posé sur le sien : elle le couvrirait.
 */
export function Fenetre({ onFermer, children }: { onFermer: () => void; children: ReactNode }) {
  const styles = useStyles(STYLES);
  if (!useIsFocused()) return null;
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onFermer}>
      <ScrollView style={styles.voile} contentContainerStyle={styles.centre}>
        <View accessibilityViewIsModal style={styles.boite}>
          {children}
        </View>
      </ScrollView>
    </Modal>
  );
}

/** Contenu d'une question. Le bouton principal est celui qui ne perd rien. */
export function Question({ question, detail, renoncer, confirmer }: PropsQuestion) {
  const styles = useStyles(STYLES);
  return (
    <>
      <Texte variante="titreSection" accessibilityRole="header">
        {question}
      </Texte>
      {detail !== undefined && <Texte>{detail}</Texte>}
      <View style={styles.boutons}>
        <Bouton {...renoncer} />
        <Bouton variante="secondaire" {...confirmer} />
      </View>
    </>
  );
}

/** Question posée par-dessus l'écran, avant une perte. */
export function Dialogue(props: PropsQuestion) {
  return (
    <Fenetre onFermer={props.renoncer.onPress}>
      <Question {...props} />
    </Fenetre>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    voile: { flex: 1, backgroundColor: VOILE },
    centre: { flexGrow: 1, justifyContent: 'center', padding: MARGE_ECRAN },
    boite: { gap: ESPACES.esp5, padding: ESPACES.esp5, backgroundColor: couleurs.surface, borderRadius: RAYONS.groupe },
    boutons: { gap: ESPACES.esp3 },
  }),
);
