import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { CONTOUR_CHAMP_FORT, ESPACES, RAYONS, stylesParApparence, TYPOGRAPHIE, useStyles, useThemeAtelier } from '@/ui/theme';

interface Props {
  lecture: string;
  valeur: string;
  onChangeValeur: (valeur: string) => void;
}

/** Texte libre sur plusieurs lignes : prend toute la hauteur laissée, et défile lui-même. */
export function ChampNotes({ lecture, valeur, onChangeValeur }: Props) {
  const styles = useStyles(STYLES);
  const { apparence, couleurs } = useThemeAtelier();
  const [actif, setActif] = useState(false);
  return (
    <TextInput
      multiline
      autoFocus
      accessibilityLabel={lecture}
      keyboardAppearance={apparence === 'nuit' ? 'dark' : 'light'}
      selectionColor={couleurs.accent}
      value={valeur}
      onChangeText={onChangeValeur}
      onFocus={() => setActif(true)}
      onBlur={() => setActif(false)}
      style={[styles.champ, actif && styles.actif]}
    />
  );
}

const { corps } = TYPOGRAPHIE;

const STYLES = stylesParApparence(({ couleurs, contourChamp }) => {
  // La marge compense l'épaisseur du contour : rien ne bouge quand il change.
  const contour = (epaisseur: number) => ({ borderWidth: epaisseur, padding: ESPACES.esp4 - epaisseur });
  return StyleSheet.create({
    champ: {
      ...contour(contourChamp),
      flex: 1,
      textAlignVertical: 'top',
      fontFamily: corps.fontFamily,
      fontSize: corps.fontSize,
      color: couleurs.texte,
      backgroundColor: couleurs.surface,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    actif: { ...contour(CONTOUR_CHAMP_FORT), borderColor: couleurs.accent },
  });
});
