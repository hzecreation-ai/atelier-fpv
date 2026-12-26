import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface Props {
  icone: NomIcone;
  titre?: string;
  texte: string;
}

/** Écran sans contenu : dit ce qu'on y trouvera. */
export function EtatVide({ icone, titre, texte }: Props) {
  return (
    <View style={styles.bloc}>
      <Icone nom={icone} taille="bloc" couleur="texte2" />
      {titre !== undefined && (
        <Texte variante="titreSection" style={styles.texte}>
          {titre}
        </Texte>
      )}
      <Texte couleur={titre === undefined ? 'texte' : 'texte2'} style={styles.texte}>
        {texte}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACES.esp4 },
  texte: { textAlign: 'center' },
});
