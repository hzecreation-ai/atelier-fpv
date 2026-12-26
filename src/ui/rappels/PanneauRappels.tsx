import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Fenetre } from '../composants/Dialogue';
import { Texte } from '../composants/Texte';
import { usePremiereSeconde } from '../usePremiereSeconde';

interface Props {
  /** Délai avant le rappel. */
  jours: number;
  onAutoriser: () => void;
  onPlusTard: () => void;
}

/** Explique le rappel avant la question du téléphone, après la première charge, déjà enregistrée. */
export function PanneauRappels({ jours, onAutoriser, onPlusTard }: Props) {
  const { t } = useTranslation();
  // Il s'ouvre sous le doigt : un double appui sur « Marquer chargée » répondrait sans avoir lu, et il ne revient pas.
  const siLu = usePremiereSeconde();
  return (
    <Fenetre onFermer={onPlusTard}>
      <Texte variante="titreSection" accessibilityRole="header">
        {t('bat.rappel.demande.titre')}
      </Texte>
      <Texte>{t('bat.rappel.demande.texte', { count: jours, jours })}</Texte>
      <View style={styles.boutons}>
        <Bouton texte={t('bat.rappel.demande.oui')} onPress={siLu(onAutoriser)} />
        <Bouton variante="secondaire" texte={t('bat.rappel.demande.non')} onPress={siLu(onPlusTard)} />
      </View>
    </Fenetre>
  );
}

const styles = StyleSheet.create({ boutons: { gap: ESPACES.esp3 } });
