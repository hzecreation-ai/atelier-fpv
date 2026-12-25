import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';

interface Props {
  /** Faux : la liste est vide sans que rien ne soit cherché. */
  cherche: boolean;
  onAjouter: () => void;
  /** Seulement si un filtre de taille est actif. */
  onToutesTailles?: () => void;
}

/** Liste sans résultat : élargir, ou ajouter la pièce en un appui (D17). */
export function AucunePiece({ cherche, onAjouter, onToutesTailles }: Props) {
  const { t } = useTranslation();
  const titre = t('cat.vide.titre');
  const texte = t(!onToutesTailles ? 'cat.vide.texte' : cherche ? 'cat.vide.texte_filtre' : 'cat.vide.texte_taille');
  return (
    <View style={styles.bloc}>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${titre}. ${texte}`} style={styles.message}>
        <Icone nom="magnify" taille="bloc" couleur="texte2" />
        <View style={styles.textes}>
          <Texte variante="titreSection" style={styles.texte}>
            {titre}
          </Texte>
          <Texte couleur="texte2" style={styles.texte}>
            {texte}
          </Texte>
        </View>
      </View>
      <View style={styles.boutons}>
        <Bouton texte={t('cat.vide.ajouter')} onPress={onAjouter} />
        {onToutesTailles && (
          <Bouton variante="secondaire" texte={t('cat.vide.toutes_tailles')} onPress={onToutesTailles} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp6, paddingTop: ESPACES.esp8 },
  message: { alignItems: 'center', gap: ESPACES.esp5 },
  textes: { gap: ESPACES.esp2 },
  texte: { textAlign: 'center' },
  boutons: { gap: ESPACES.esp3 },
});
