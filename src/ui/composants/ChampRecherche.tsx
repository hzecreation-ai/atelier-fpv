import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  CONTOUR_CHAMP_FORT,
  ESPACES,
  HAUTEURS,
  LARGEUR_PETIT_ECRAN,
  POLICE_AGRANDIE,
  RAYONS,
  stylesParApparence,
  TYPOGRAPHIE,
  useStyles,
  useThemeAtelier,
} from '@/ui/theme';

import { Icone } from './Icone';

interface Props {
  /** Sert aussi de texte d'invite. */
  libelle: string;
  valeur: string;
  onChangeValeur: (valeur: string) => void;
}

export function ChampRecherche({ libelle, valeur, onChangeValeur }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { apparence, couleurs } = useThemeAtelier();
  const { width, fontScale } = useWindowDimensions();
  // Décorative : elle laisse sa place au texte d'invite, qui serait coupé (BUG-035).
  const loupe = fontScale < POLICE_AGRANDIE || width >= LARGEUR_PETIT_ECRAN;
  const [actif, setActif] = useState(false);
  return (
    <View style={[styles.boite, actif && styles.actif]}>
      {loupe && <Icone nom="magnify" couleur="texte2" />}
      <TextInput
        accessibilityLabel={libelle}
        placeholder={libelle}
        placeholderTextColor={couleurs.texte2}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        keyboardAppearance={apparence === 'nuit' ? 'dark' : 'light'}
        selectionColor={couleurs.accent}
        value={valeur}
        onChangeText={onChangeValeur}
        onFocus={() => setActif(true)}
        onBlur={() => setActif(false)}
        style={styles.saisie}
      />
      {valeur !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('cat.recherche.effacer.a11y')}
          onPress={() => onChangeValeur('')}
          style={({ pressed }) => [styles.effacer, pressed && styles.appui]}
        >
          <Icone nom="close" couleur="texte2" />
        </Pressable>
      )}
    </View>
  );
}

const { fontFamily, fontSize } = TYPOGRAPHIE.corps;

const STYLES = stylesParApparence(({ couleurs, contourChamp }) => {
  // La marge compense l'épaisseur du contour : rien ne bouge quand il change.
  const contour = (epaisseur: number) => ({
    borderWidth: epaisseur,
    paddingLeft: ESPACES.esp4 - epaisseur,
    paddingRight: ESPACES.esp1 - epaisseur,
  });
  return StyleSheet.create({
    boite: {
      ...contour(contourChamp),
      minHeight: HAUTEURS.commande,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      backgroundColor: couleurs.surface,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    actif: { ...contour(CONTOUR_CHAMP_FORT), borderColor: couleurs.accent },
    saisie: {
      flex: 1,
      minHeight: HAUTEURS.zoneTactile,
      paddingVertical: ESPACES.esp2,
      fontFamily,
      fontSize,
      color: couleurs.texte,
    },
    effacer: {
      width: HAUTEURS.zoneTactile,
      minHeight: HAUTEURS.zoneTactile,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RAYONS.petit,
    },
    appui: { backgroundColor: couleurs.surface2 },
  });
});
