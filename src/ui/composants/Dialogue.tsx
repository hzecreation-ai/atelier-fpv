import { Modal, StyleSheet, View } from 'react-native';

import { ESPACES, MARGE_ECRAN, RAYONS, stylesParApparence, useStyles, VOILE } from '@/ui/theme';

import { Bouton } from './Bouton';
import { Texte } from './Texte';

interface Props {
  question: string;
  /** Garde tout en l'état ; aussi le bouton retour du téléphone. */
  renoncer: { texte: string; onPress: () => void };
  confirmer: { texte: string; onPress: () => void };
}

/** Question posée par-dessus l'écran, avant une perte. Le bouton principal est celui qui ne perd rien. */
export function Dialogue({ question, renoncer, confirmer }: Props) {
  const styles = useStyles(STYLES);
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={renoncer.onPress}>
      <View style={styles.voile}>
        <View accessibilityViewIsModal style={styles.boite}>
          <Texte variante="titreSection" accessibilityRole="header">
            {question}
          </Texte>
          <View style={styles.boutons}>
            <Bouton {...renoncer} />
            <Bouton variante="secondaire" {...confirmer} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    voile: { flex: 1, justifyContent: 'center', padding: MARGE_ECRAN, backgroundColor: VOILE },
    boite: { gap: ESPACES.esp5, padding: ESPACES.esp5, backgroundColor: couleurs.surface, borderRadius: RAYONS.groupe },
    boutons: { gap: ESPACES.esp3 },
  }),
);
