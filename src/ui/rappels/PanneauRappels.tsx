import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Fenetre } from '../composants/Dialogue';
import { Texte } from '../composants/Texte';

interface Props {
  /** Délai avant le rappel. */
  jours: number;
  onAutoriser: () => void;
  onPlusTard: () => void;
}

/** Explique le rappel avant la question du téléphone, après la première charge, déjà enregistrée. */
export function PanneauRappels({ jours, onAutoriser, onPlusTard }: Props) {
  const { t } = useTranslation();
  return (
    <Fenetre onFermer={onPlusTard}>
      <Texte variante="titreSection" accessibilityRole="header">
        {t('bat.rappel.demande.titre')}
      </Texte>
      <Texte>{t('bat.rappel.demande.texte', { count: jours, jours })}</Texte>
      <View style={styles.boutons}>
        <Bouton texte={t('bat.rappel.demande.oui')} onPress={onAutoriser} />
        <Bouton variante="secondaire" texte={t('bat.rappel.demande.non')} onPress={onPlusTard} />
      </View>
    </Fenetre>
  );
}

const styles = StyleSheet.create({ boutons: { gap: ESPACES.esp3 } });
