import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface Props {
  icone: NomIcone;
  texte: string;
  /** Écran dont la fonction n'existe pas encore ; retiré par le ticket qui la livre (015, 020, 024). */
  pasEncoreDisponible?: boolean;
}

/** Écran sans contenu : dit ce qu'on y trouvera. */
export function EtatVide({ icone, texte, pasEncoreDisponible = false }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.bloc}>
      <Icone nom={icone} taille="bloc" couleur="texte2" />
      <Texte style={styles.texte}>{texte}</Texte>
      {pasEncoreDisponible && (
        <Texte variante="petit" couleur="texte2" style={styles.texte}>
          {t('commun.pas_encore_disponible')}
        </Texte>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: ESPACES.esp4 },
  texte: { textAlign: 'center' },
});
