import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS } from '@/ui/theme';

import { Texte } from './Texte';

/** Lien seul sur sa ligne ou au bout d'une ligne. */
export function Lien({ texte, onPress }: { texte: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={texte} onPress={onPress} style={styles.zone}>
      {({ pressed }) => (
        <Texte fort couleur={pressed ? 'accentAppui' : 'accent'}>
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
