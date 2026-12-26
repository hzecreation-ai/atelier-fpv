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
  /** Posé sur un aplat de couleur : souligné, dans la couleur du texte de l'aplat. */
  surPlein?: boolean;
}

/** Lien seul sur sa ligne ou au bout d'une ligne. */
export function Lien({ texte, onPress, lecture = texte, bouton = false, petit = false, surPlein = false }: Props) {
  return (
    <Pressable
      accessibilityRole={bouton ? 'button' : 'link'}
      accessibilityLabel={lecture}
      onPress={onPress}
      style={styles.zone}
    >
      {({ pressed }) => (
        <Texte
          variante={petit ? 'petit' : 'corps'}
          fort
          couleur={surPlein ? 'surPlein' : pressed ? 'accentAppui' : 'accent'}
          style={surPlein && styles.souligne}
        >
          {texte}
        </Texte>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  souligne: { textDecorationLine: 'underline' },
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
