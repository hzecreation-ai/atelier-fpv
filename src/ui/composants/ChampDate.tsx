import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { i18n } from '@/i18n';
import { ESPACES, useThemeAtelier } from '@/ui/theme';

import { ecrireJour, formaterDate, lireJour } from '../nombres';
import { MessageChamp } from './MessageChamp';
import { RangFerme } from './RangFerme';

interface Props {
  libelle: string;
  /** AAAA-MM-JJ, ou vide tant que rien n'est choisi. */
  jour: string;
  onChange: (jour: string) => void;
  filet?: boolean;
  erreur?: string;
}

/** Ligne facultative dont l'appui ouvre le calendrier du téléphone. L'annuler ne change rien. */
export function ChampDate({ libelle, jour, onChange, filet, erreur }: Props) {
  const { apparence } = useThemeAtelier();
  const [ouvert, setOuvert] = useState(false);
  const reglages = {
    mode: 'date' as const,
    // Rien n'est encore choisi : le calendrier s'ouvre sur aujourd'hui, sans l'enregistrer.
    value: jour === '' ? new Date() : lireJour(jour),
    onValueChange: (_: unknown, date: Date) => onChange(ecrireJour(date)),
  };
  // Android l'affiche par-dessus l'écran ; l'iPhone, sous la ligne.
  const ouvrir = () => (Platform.OS === 'android' ? DateTimePickerAndroid.open(reglages) : setOuvert(!ouvert));
  return (
    <View style={[styles.bloc, (ouvert || erreur !== undefined) && styles.suivi]}>
      <RangFerme filet={filet} libelle={libelle} valeur={jour === '' ? undefined : formaterDate(jour)} onPress={ouvrir} />
      {ouvert && <DateTimePicker {...reglages} display="inline" locale={i18n.language} themeVariant={apparence === 'nuit' ? 'dark' : 'light'} />}
      {erreur !== undefined && <MessageChamp texte={erreur} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp2 },
  /** Avant le trait de la ligne suivante. */
  suivi: { paddingBottom: ESPACES.esp3 },
});
