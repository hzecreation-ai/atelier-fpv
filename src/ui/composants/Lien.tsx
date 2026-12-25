import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS } from '@/ui/theme';

import { Texte } from './Texte';

interface Props {
  texte: string;
  onPress: () => void;
  /** Ce que lit le lecteur d'écran, si le texte seul ne dit pas de quoi il s'agit (« Rétablir »). */
  lecture?: string;
  /** Ouvre un écran ou change la page au lieu de mener ailleurs. */
  bouton?: boolean;
  petit?: boolean;
}

/** Lien seul sur sa ligne ou au bout d'une ligne. */
export function Lien({ texte, onPress, lecture = texte, bouton = false, petit = false }: Props) {
  return (
    <Pressable
      accessibilityRole={bouton ? 'button' : 'link'}
      accessibilityLabel={lecture}
      onPress={onPress}
      style={styles.zone}
    >
      {({ pressed }) => (
        <Texte variante={petit ? 'petit' : 'corps'} fort couleur={pressed ? 'accentAppui' : 'accent'}>
          {texte}
        </Texte>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  zone: {
    minHeight: HAUTEURS.zoneTactile,
    minWidth: HAUTEURS.zoneTactile,
    // Un nom de site plus large que l'écran se coupe au lieu de dépasser.
    maxWidth: '100%',
    paddingVertical: ESPACES.esp1,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
