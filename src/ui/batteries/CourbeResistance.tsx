import { StyleSheet, View } from 'react-native';
import { Circle, Path, Svg } from 'react-native-svg';

import type { LigneResistanceInterne } from '@/donnees/types';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { pointsDeCourbe } from '@/domaine/batteries/resistances';
import { COURBE, useThemeAtelier } from '@/ui/theme';

const { largeur, hauteur, axe, haut, marge, point } = COURBE;
const AXE = `M${axe.marge} ${axe.y}H${largeur - axe.marge}`;

/**
 * Courbe des mesures, depuis zéro pour ne pas grossir un petit écart. Une seule encre, quelle que soit la valeur.
 * Rien s'il n'y a pas assez de mesures.
 * Le lecteur d'écran l'ignore : tout est dans la liste.
 */
export function CourbeResistance({ mesures }: { mesures: readonly LigneResistanceInterne[] }) {
  const { couleurs } = useThemeAtelier();
  const points = pointsDeCourbe(mesures, fuseauDuTelephone).map(({ x, y }) => ({
    x: marge + x * (largeur - 2 * marge),
    y: axe.y - y * (axe.y - haut),
  }));
  if (points.length === 0) return null;
  const rayon = points.length > point.nombreMax ? point.petit : point.rayon;
  return (
    <View
      testID="courbe"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.courbe}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${largeur} ${hauteur}`}>
        <Path d={AXE} stroke={couleurs.bordure} strokeWidth={axe.trait} />
        <Path
          testID="courbe-trace"
          d={`M${points.map(({ x, y }) => `${x} ${y}`).join('L')}`}
          fill="none"
          stroke={couleurs.texte}
          strokeWidth={COURBE.trait}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map(({ x, y }, rang) => (
          <Circle key={rang} cx={x} cy={y} r={rayon} fill={couleurs.texte} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ courbe: { width: '100%', aspectRatio: largeur / hauteur } });
