import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from './Icone';
import { Texte } from './Texte';

interface Props {
  libelle: string;
  valeur: number;
  /** Valeur avec son unité ; sinon, le nombre seul. */
  affichage?: string;
  min: number;
  max: number;
  onChange: (valeur: number) => void;
  /** Ce que lit le lecteur d'écran sur chaque bouton. */
  lectureMoins: string;
  lecturePlus: string;
}

/** Petit nombre choisi avec « moins » et « plus », sans clavier ; il s'arrête à ses bornes. */
export function Compteur({ libelle, valeur, affichage = String(valeur), min, max, onChange, lectureMoins, lecturePlus }: Props) {
  const styles = useStyles(STYLES);
  const bouton = (icone: 'minus' | 'plus', lecture: string, suivante: number) => {
    const arret = suivante < min || suivante > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={lecture}
        accessibilityState={{ disabled: arret }}
        disabled={arret}
        onPress={() => onChange(suivante)}
        style={({ pressed }) => [styles.bouton, arret && styles.arret, pressed && styles.appui]}
      >
        <Icone nom={icone} taille="barre" couleur={arret ? 'texte2' : 'texte'} />
      </Pressable>
    );
  };
  return (
    <View style={styles.bloc}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      <View style={styles.rang}>
        {bouton('minus', lectureMoins, valeur - 1)}
        <Texte
          variante="titre"
          accessibilityLabel={`${libelle}, ${affichage}`}
          accessibilityLiveRegion="polite"
          style={styles.valeur}
        >
          {affichage}
        </Texte>
        {bouton('plus', lecturePlus, valeur + 1)}
      </View>
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs, fondCommande, contourCommande }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp2 },
    rang: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp3 },
    valeur: { flex: 1, textAlign: 'center' },
    bouton: {
      width: HAUTEURS.commande,
      height: HAUTEURS.commande,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: fondCommande,
      borderWidth: contourCommande,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    arret: { backgroundColor: couleurs.surface2, borderWidth: 0 },
    appui: { backgroundColor: couleurs.trait },
  }),
);
