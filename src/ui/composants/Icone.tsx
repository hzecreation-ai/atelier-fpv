import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { Svg } from 'react-native-svg';

import { ICONES, useThemeAtelier, type Couleur } from '@/ui/theme';

import { DESSINS, type NomDessin } from './dessins';

export type NomIcone = ComponentProps<typeof MaterialCommunityIcons>['name'] | NomDessin;

interface Props {
  nom: NomIcone;
  taille?: keyof typeof ICONES;
  couleur?: Couleur;
}

const estDessin = (nom: NomIcone): nom is NomDessin => nom in DESSINS;

/** Icône toujours décorative : elle accompagne un mot, et le lecteur d'écran l'ignore. */
export function Icone({ nom, taille = 'texte', couleur = 'texte' }: Props) {
  const encre = useThemeAtelier().couleurs[couleur];
  const cote = ICONES[taille];
  return (
    <View
      testID="icone"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {estDessin(nom) ? (
        <Svg width={cote} height={cote} viewBox="0 0 24 24">
          {DESSINS[nom](encre)}
        </Svg>
      ) : (
        <MaterialCommunityIcons name={nom} size={cote} color={encre} />
      )}
    </View>
  );
}
