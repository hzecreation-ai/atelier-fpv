import { StyleSheet, View } from 'react-native';
import { Path, Rect, Svg } from 'react-native-svg';

import { mettreEnPages, placeEtiquette } from '@/domaine/batteries/planche';
import { PLANCHE_QR } from '@/domaine/parametres';
import { APERCU_PLANCHE, ESPACES, useThemeAtelier } from '@/ui/theme';

const { page, code, trait_controle_mm, marge_gauche_mm } = PLANCHE_QR;
const CADRE = `0 0 ${page.largeur_mm} ${page.hauteur_mm}`;
/** Trait de contrôle, en haut à droite, comme sur la page imprimée. */
const TRAIT = `M${page.largeur_mm - marge_gauche_mm - trait_controle_mm} 12h${trait_controle_mm}`;
const HAUTEUR = (APERCU_PLANCHE.largeur * page.hauteur_mm) / page.largeur_mm;

/** Un carré noir à la vraie place de chaque code. */
const carres = (nombre: number) =>
  Array.from({ length: nombre }, (_, rang) => {
    const { x_mm, y_mm } = placeEtiquette(rang);
    return `M${x_mm + code.marge_mm} ${y_mm + code.marge_mm}h${code.cote_mm}v${code.cote_mm}h-${code.cote_mm}z`;
  }).join('');

/** Aperçu des pages, décoratif : le titre de l'écran dit combien de codes et de pages. */
export function ApercuPlanche({ nombre }: { nombre: number }) {
  const { couleurs } = useThemeAtelier();
  const { papier, encre } = APERCU_PLANCHE;
  return (
    <View testID="apercu" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.pages}>
      {mettreEnPages(Array.from({ length: nombre })).map((etiquettes, rang) => (
        <Svg key={rang} width={APERCU_PLANCHE.largeur} height={HAUTEUR} viewBox={CADRE}>
          <Rect width={page.largeur_mm} height={page.hauteur_mm} fill={papier} stroke={couleurs.bordure} strokeWidth={3} />
          <Path d={TRAIT} stroke={encre} strokeWidth={1.5} />
          <Path d={carres(etiquettes.length)} fill={encre} />
        </Svg>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pages: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: ESPACES.esp4 },
});
