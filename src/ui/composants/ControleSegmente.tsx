import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, HAUTEURS, POLICE_AGRANDIE, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Texte } from './Texte';

interface Props<V extends string> {
  choix: readonly { valeur: V; texte: string }[];
  /** Nom du groupe pour le lecteur d'écran, si rien à l'écran ne dit de quoi il s'agit. */
  libelle?: string;
  /** Absente : aucun choix encore fait. */
  valeur?: V;
  onChangeValeur: (valeur: V) => void;
}

/** Deux à quatre choix courts, côte à côte ; empilés quand la police est agrandie. */
export function ControleSegmente<V extends string>({ choix, libelle, valeur, onChangeValeur }: Props<V>) {
  const styles = useStyles(STYLES);
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={libelle}
      style={[styles.controle, empile && styles.empile]}
    >
      {choix.map((segment) => {
        const actif = segment.valeur === valeur;
        return (
          <Pressable
            key={segment.valeur}
            accessibilityRole="radio"
            accessibilityLabel={segment.texte}
            accessibilityState={{ checked: actif }}
            onPress={() => onChangeValeur(segment.valeur)}
            style={({ pressed }) => [
              styles.segment,
              !empile && styles.segmentCote,
              pressed && styles.appui,
              actif && styles.actif,
            ]}
          >
            <Texte variante="petit" fort couleur={actif ? 'fond' : 'texte'} style={styles.texte}>
              {segment.texte}
            </Texte>
          </Pressable>
        );
      })}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    controle: {
      flexDirection: 'row',
      padding: ESPACES.esp1,
      backgroundColor: couleurs.surface2,
      borderRadius: RAYONS.commande,
    },
    empile: { flexDirection: 'column' },
    segment: {
      minHeight: HAUTEURS.zoneTactile,
      paddingHorizontal: ESPACES.esp1,
      paddingVertical: ESPACES.esp1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: RAYONS.petit,
    },
    segmentCote: { flex: 1 },
    appui: { backgroundColor: couleurs.trait },
    actif: { backgroundColor: couleurs.texte },
    texte: { textAlign: 'center' },
  }),
);
