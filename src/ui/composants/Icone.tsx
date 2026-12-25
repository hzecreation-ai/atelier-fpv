import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';

import { ICONES, useThemeAtelier, type Couleur } from '@/ui/theme';

export type NomIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface Props {
  nom: NomIcone;
  taille?: keyof typeof ICONES;
  couleur?: Couleur;
}

/** Icône toujours décorative : elle accompagne un mot, et le lecteur d'écran l'ignore. */
export function Icone({ nom, taille = 'texte', couleur = 'texte' }: Props) {
  const { couleurs } = useThemeAtelier();
  return (
    <MaterialCommunityIcons
      name={nom}
      size={ICONES[taille]}
      color={couleurs[couleur]}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
