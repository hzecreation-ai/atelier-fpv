import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Icone } from './Icone';
import { Texte } from './Texte';

interface Props {
  texte: string;
  /** À vérifier, sans bloquer ; sinon, une erreur. */
  avertissement?: boolean;
}

/** Icône et message, sous un champ ou un formulaire. */
export function MessageChamp({ texte, avertissement = false }: Props) {
  return (
    <View style={styles.message}>
      <Icone nom={avertissement ? 'alert' : 'alert-circle'} couleur={avertissement ? 'orange' : 'rouge'} />
      <Texte variante="petit" accessibilityLiveRegion="polite" style={styles.texte}>
        {texte}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { flexDirection: 'row', gap: ESPACES.esp2 },
  texte: { flex: 1 },
});
