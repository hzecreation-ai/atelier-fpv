import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';

/** Titre d'un bloc, déclaré comme titre au lecteur d'écran. */
export function TitreBloc({ texte, avertissement = false }: { texte: string; avertissement?: boolean }) {
  return (
    <View style={styles.titre}>
      {avertissement && <Icone nom="alert" taille="barre" couleur="orange" />}
      <Texte variante="titreSection" accessibilityRole="header" style={styles.texte}>
        {texte}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  titre: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flexShrink: 1 },
});
