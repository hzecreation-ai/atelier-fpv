import type { ComponentRef, Ref } from 'react';
import { Text, type TextProps } from 'react-native';

import { AGRANDISSEMENT_MAX, TYPOGRAPHIE, useThemeAtelier, type Couleur, type VarianteTexte } from '@/ui/theme';
import { POLICE_SEMIBOLD } from '@/ui/theme/noms-polices';

export interface PropsTexte extends TextProps {
  /** Pour y placer le lecteur d'écran. */
  ref?: Ref<ComponentRef<typeof Text>>;
  variante?: VarianteTexte;
  couleur?: Couleur;
  /** SemiBold au lieu de la graisse de la variante : sujet, état ou bouton. */
  fort?: boolean;
}

/** Tout texte de l'appli : police, taille, couleur du thème et chiffres à largeur fixe. */
export function Texte({ variante = 'corps', couleur = 'texte', fort = false, style, ...props }: PropsTexte) {
  const { couleurs } = useThemeAtelier();
  return (
    <Text
      maxFontSizeMultiplier={AGRANDISSEMENT_MAX[variante]}
      {...props}
      style={[
        TYPOGRAPHIE[variante],
        { color: couleurs[couleur], fontVariant: ['tabular-nums'] },
        fort && { fontFamily: POLICE_SEMIBOLD },
        style,
      ]}
    />
  );
}
