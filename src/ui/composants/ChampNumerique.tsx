import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import {
  CONTOUR_CHAMP_FORT,
  ESPACES,
  HAUTEURS,
  POLICE_AGRANDIE,
  RAYONS,
  stylesParApparence,
  TYPOGRAPHIE,
  useStyles,
  useThemeAtelier,
} from '@/ui/theme';

import { Icone } from './Icone';
import { Texte } from './Texte';

interface Props {
  libelle: string;
  unite: string;
  /** Texte tel que saisi, avec virgule ou point ; à lire avec `lireNombre`. */
  valeur: string;
  onChangeValeur: (valeur: string) => void;
  erreur?: string;
}

export function ChampNumerique({ libelle, unite, valeur, onChangeValeur, erreur }: Props) {
  const styles = useStyles(STYLES);
  const { apparence, couleurs } = useThemeAtelier();
  const saisie = useRef<ComponentRef<typeof TextInput>>(null);
  const [actif, setActif] = useState(false);
  // Police agrandie : l'unité passe sous la boîte, pour laisser toute la largeur à la saisie.
  const uniteDessous = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  // Déjà lue avec le libellé du champ.
  const mentionUnite = (
    <Texte couleur="texte2" style={styles.unite} accessible={false} importantForAccessibility="no">
      {unite}
    </Texte>
  );
  return (
    <View style={styles.bloc}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      {/* Toute la boîte ouvre le clavier. */}
      <Pressable
        accessible={false}
        onPress={() => saisie.current?.focus()}
        style={[styles.boite, actif && styles.actif, erreur !== undefined && styles.enErreur]}
      >
        <TextInput
          ref={saisie}
          accessibilityLabel={`${libelle}, ${unite}`}
          accessibilityHint={erreur}
          keyboardType="decimal-pad"
          keyboardAppearance={apparence === 'nuit' ? 'dark' : 'light'}
          selectionColor={couleurs.accent}
          value={valeur}
          onChangeText={onChangeValeur}
          onFocus={() => setActif(true)}
          onBlur={() => setActif(false)}
          style={styles.saisie}
        />
        {!uniteDessous && mentionUnite}
      </Pressable>
      {uniteDessous && mentionUnite}
      {erreur !== undefined && (
        <View style={styles.erreur}>
          <Icone nom="alert-circle" couleur="rouge" />
          <Texte variante="petit" accessibilityLiveRegion="polite" style={styles.messageErreur}>
            {erreur}
          </Texte>
        </View>
      )}
    </View>
  );
}

const { fontFamily, fontSize } = TYPOGRAPHIE.valeur;

const STYLES = stylesParApparence(({ couleurs, contourChamp }) => {
  // La marge compense l'épaisseur du contour : rien ne bouge quand il change.
  const contour = (epaisseur: number) => ({ borderWidth: epaisseur, paddingHorizontal: ESPACES.esp4 - epaisseur });
  return StyleSheet.create({
    bloc: { gap: ESPACES.esp2 },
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
    enErreur: { ...contour(CONTOUR_CHAMP_FORT), borderColor: couleurs.rouge },
    // Pas d'interligne sur un champ : iOS couperait les chiffres.
    saisie: {
      flex: 1,
      paddingVertical: ESPACES.esp2,
      fontFamily,
      fontSize,
      fontVariant: ['tabular-nums'],
      color: couleurs.texte,
    },
    unite: { flexShrink: 1 },
    erreur: { flexDirection: 'row', gap: ESPACES.esp2 },
    messageErreur: { flex: 1 },
  });
});
