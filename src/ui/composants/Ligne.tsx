import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  CASE,
  ESPACES,
  FILET,
  HAUTEURS,
  ICONES,
  POLICE_AGRANDIE,
  RAYONS,
  stylesParApparence,
  useStyles,
  type Couleur,
} from '@/ui/theme';

import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface PropsCommunes {
  libelle: string;
  /** Filet au-dessus : sur toutes les lignes d'une liste sauf la première. */
  filet?: boolean;
}

interface PropsLigne extends PropsCommunes {
  valeur?: string;
  /** Ce que lit le lecteur d'écran à la place de la valeur, si une unité s'y lit mal (« mΩ »). */
  lectureValeur?: string;
  /** Toute la ligne devient tactile. */
  onPress?: () => void;
}

/** Libellé à gauche, valeur à droite ; la valeur passe dessous quand la police est agrandie. */
export function Ligne({ libelle, valeur, lectureValeur = valeur, filet, onPress }: PropsLigne) {
  const styles = useStyles(STYLES);
  const empilee = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const contenu: ReactNode = (
    <>
      <View style={[styles.textes, empilee && styles.textesEmpiles]}>
        <Texte style={styles.libelle}>{libelle}</Texte>
        {valeur !== undefined && (
          <Texte fort style={[styles.valeur, empilee && styles.valeurEmpilee]}>
            {valeur}
          </Texte>
        )}
      </View>
      {onPress && <Icone nom="chevron-right" taille="barre" couleur="texte2" />}
    </>
  );
  if (!onPress) return <View style={[styles.ligne, filet && styles.filet]}>{contenu}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lectureValeur === undefined ? libelle : `${libelle}, ${lectureValeur}`}
      onPress={onPress}
      style={({ pressed }) => [styles.ligne, empilee && styles.ligneAgrandie, filet && styles.filet, pressed && styles.appui]}
    >
      {contenu}
    </Pressable>
  );
}

interface PropsLigneChoix extends PropsCommunes {
  choisie: boolean;
  /** Icône devant le mot, et leur couleur commune (état d'une batterie). */
  mention?: { icone: NomIcone; couleur: Couleur };
  onPress: () => void;
}

/** Un choix parmi plusieurs, en pleine largeur. Le choix actif porte une coche, pas seulement une couleur. */
export function LigneChoix({ libelle, filet, choisie, mention, onPress }: PropsLigneChoix) {
  const styles = useStyles(STYLES);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={libelle}
      accessibilityState={{ checked: choisie }}
      onPress={onPress}
      style={({ pressed }) => [styles.ligne, filet && styles.filet, pressed && styles.appui]}
    >
      {mention ? (
        <View style={styles.mention}>
          <Icone nom={mention.icone} couleur={mention.couleur} />
          <Texte fort couleur={mention.couleur} style={styles.libelle}>
            {libelle}
          </Texte>
        </View>
      ) : (
        <Texte fort={choisie} style={styles.libelle}>
          {libelle}
        </Texte>
      )}
      <View style={styles.coche}>{choisie && <Icone nom="check" taille="barre" />}</View>
    </Pressable>
  );
}

interface PropsLigneCase extends PropsCommunes {
  /** Seconde ligne, plus discrète. La case passe à gauche : elle se repère mieux dans une longue liste. */
  detail?: string;
  /** Sous le détail : l'état d'une batterie. */
  mention?: ReactNode;
  /** Ce que lit le lecteur d'écran, si le libellé seul ne suffit pas. */
  lecture?: string;
  cochee: boolean;
  onChange: (cochee: boolean) => void;
}

/** Case à cocher en pleine largeur : plusieurs choix possibles. */
export function LigneCase({ libelle, detail, mention, lecture = libelle, filet, cochee, onChange }: PropsLigneCase) {
  const styles = useStyles(STYLES);
  const laCase = <View style={[styles.case, cochee && styles.caseCochee]}>{cochee && <Icone nom="check" couleur="surAccent" />}</View>;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={lecture}
      accessibilityState={{ checked: cochee }}
      onPress={() => onChange(!cochee)}
      style={({ pressed }) => [styles.ligne, filet && styles.filet, pressed && styles.appui]}
    >
      {detail === undefined ? (
        <>
          <Texte style={styles.libelle}>{libelle}</Texte>
          {laCase}
        </>
      ) : (
        <>
          {laCase}
          <View style={styles.libelleEtDetail}>
            <Texte fort>{libelle}</Texte>
            <Texte variante="petit" couleur="texte2">
              {detail}
            </Texte>
            {mention}
          </View>
        </>
      )}
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    ligne: {
      minHeight: HAUTEURS.commande,
      paddingVertical: ESPACES.esp2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: ESPACES.esp3,
    },
    // Le chevron a déjà du vide autour de lui : à 320 et police × 2, « Caractéristiques » tient sur une ligne (BUG-027).
    ligneAgrandie: { gap: 0 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
    textes: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: ESPACES.esp3,
    },
    textesEmpiles: { flexDirection: 'column', alignItems: 'stretch', gap: ESPACES.esp1 },
    libelle: { flexShrink: 1 },
    libelleEtDetail: { flex: 1 },
    mention: { flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
    valeur: { flexShrink: 1, textAlign: 'right' },
    valeurEmpilee: { textAlign: 'left' },
    // Place réservée : le texte ne bouge pas quand la coche change de ligne.
    coche: { width: ICONES.barre },
    case: {
      width: CASE.cote,
      height: CASE.cote,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: CASE.contour,
      borderColor: couleurs.bordure,
      borderRadius: CASE.rayon,
    },
    caseCochee: { backgroundColor: couleurs.accent, borderColor: couleurs.accent },
  }),
);
