import { CameraView } from 'expo-camera';
import { StyleSheet, View } from 'react-native';
import { Path, Svg } from 'react-native-svg';

import { MARGE_ECRAN, VISEUR } from '@/ui/theme';

interface Props {
  lampe: boolean;
  /** Appelé plusieurs fois par seconde tant qu'un code est devant la caméra. */
  onLecture: (contenu: string) => void;
  onPanne: () => void;
}

/** Quatre coins, dans un cadre de 100 × 100. */
const COINS = 'M4 26V14A10 10 0 0 1 14 4H26 M74 4H86A10 10 0 0 1 96 14V26 M96 74V86A10 10 0 0 1 86 96H74 M26 96H14A10 10 0 0 1 4 86V74';

/** Image de la caméra, d'un bord à l'autre de l'écran, et cadre de visée. Aucun texte n'est posé dessus. */
export function Viseur({ lampe, onLecture, onPanne }: Props) {
  return (
    <View style={styles.image} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={lampe}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => onLecture(data)}
        onMountError={onPanne}
      />
      <View pointerEvents="none" style={styles.cadre}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" strokeLinecap="round">
          {/* Le contour sombre garde le cadre visible sur une image claire. */}
          <Path d={COINS} stroke={VISEUR.fond} strokeWidth={(VISEUR.contour * 100) / VISEUR.cote} />
          <Path d={COINS} stroke={VISEUR.encre} strokeWidth={(VISEUR.trait * 100) / VISEUR.cote} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    flexGrow: 1,
    flexBasis: VISEUR.coteMin + 2 * MARGE_ECRAN,
    marginHorizontal: -MARGE_ECRAN,
    padding: MARGE_ECRAN,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: VISEUR.fond,
  },
  cadre: { flexShrink: 1, height: VISEUR.cote, maxWidth: '100%', aspectRatio: 1 },
});
