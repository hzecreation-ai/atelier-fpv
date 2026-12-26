import type { ComponentRef, Ref } from 'react';
import { Text, useWindowDimensions, type TextProps } from 'react-native';

import { agrandissementMax, TYPOGRAPHIE, useThemeAtelier, type Couleur, type VarianteTexte } from '@/ui/theme';
import { POLICE_SEMIBOLD } from '@/ui/theme/noms-polices';

import { sansLiant } from '../textes';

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
  const { fontScale } = useWindowDimensions();
  const { children } = props;
  return (
    <Text
      maxFontSizeMultiplier={agrandissementMax(variante, fontScale)}
      // Un numéro insécable est lu avec son trait d'union ordinaire.
      accessibilityLabel={typeof children === 'string' && sansLiant(children) !== children ? sansLiant(children) : undefined}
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
