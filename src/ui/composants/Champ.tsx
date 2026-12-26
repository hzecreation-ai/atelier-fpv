import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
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

import { MessageChamp } from './MessageChamp';
import { Texte } from './Texte';

export interface PropsChamp {
  libelle: string;
  /** Ce que lit le lecteur d'écran, si le libellé seul ne suffit pas (« Minimum »). */
  lecture?: string;
  unite?: string;
  /** Unité lue par le lecteur d'écran, si son symbole se lit mal (« mΩ »). */
  lectureUnite?: string;
  /** Clavier à chiffres, avec virgule. */
  numerique?: boolean;
  /** Texte tel que saisi ; un nombre a sa virgule ou son point, à lire avec `lireNombre`. */
  valeur: string;
  onChangeValeur: (valeur: string) => void;
  /** Le pilote a validé au clavier ou quitté le champ. */
  onFinSaisie?: () => void;
  erreur?: string;
  /** Contour rouge sans message : il est écrit une seule fois pour un groupe de champs. */
  enErreur?: boolean;
  /** Sans bloquer. Attend la fin de la saisie : « 3 » n'est pas encore « 33 ». */
  avertissement?: string;
  aide?: string;
  /** Le curseur s'y place à l'ouverture. */
  actifAuDepart?: boolean;
  /** Juste sous la boîte, avant les messages. */
  children?: ReactNode;
}

/** Champ de saisie : libellé au-dessus, boîte tactile en entier, messages dessous. */
export function Champ({
  libelle,
  lecture = libelle,
  unite,
  lectureUnite = unite,
  numerique = false,
  valeur,
  onChangeValeur,
  onFinSaisie,
  erreur,
  enErreur = erreur !== undefined,
  avertissement,
  aide,
  actifAuDepart = false,
  children,
}: PropsChamp) {
  const styles = useStyles(STYLES);
  const { apparence, couleurs } = useThemeAtelier();
  const saisie = useRef<ComponentRef<typeof TextInput>>(null);
  const [actif, setActif] = useState(false);
  // Police agrandie : l'unité passe sous la boîte, pour laisser toute la largeur à la saisie.
  const uniteDessous = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  // Déjà lue avec le libellé du champ.
  const mentionUnite = unite !== undefined && (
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
        style={[styles.boite, actif && styles.actif, enErreur && styles.enErreur]}
      >
        <TextInput
          ref={saisie}
          autoFocus={actifAuDepart}
          accessibilityLabel={lectureUnite === undefined ? lecture : `${lecture}, ${lectureUnite}`}
          accessibilityHint={erreur}
          keyboardType={numerique ? 'decimal-pad' : 'default'}
          keyboardAppearance={apparence === 'nuit' ? 'dark' : 'light'}
          selectionColor={couleurs.accent}
          value={valeur}
          onChangeText={onChangeValeur}
          onFocus={() => setActif(true)}
          onBlur={() => {
            setActif(false);
            onFinSaisie?.();
          }}
          style={[styles.saisie, numerique && styles.nombre]}
        />
        {!uniteDessous && mentionUnite}
      </Pressable>
      {uniteDessous && mentionUnite}
      {children}
      {aide !== undefined && (
        <Texte variante="petit" couleur="texte2">
          {aide}
        </Texte>
      )}
      {erreur !== undefined ? (
        <MessageChamp texte={erreur} />
      ) : (
        !actif && avertissement !== undefined && <MessageChamp avertissement texte={avertissement} />
      )}
    </View>
  );
}

const { corps, valeur: chiffres } = TYPOGRAPHIE;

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
      fontFamily: corps.fontFamily,
      fontSize: corps.fontSize,
      color: couleurs.texte,
    },
    nombre: { fontFamily: chiffres.fontFamily, fontSize: chiffres.fontSize, fontVariant: ['tabular-nums'] },
    unite: { flexShrink: 1 },
  });
});
