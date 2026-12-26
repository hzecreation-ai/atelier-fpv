import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { sansLiant } from '../textes';
import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface Props {
  icone: NomIcone;
  texte: string;
  onPress: () => void;
  /** Police agrandie : l'icône seule, pour que la barre tienne sur une ligne. */
  iconeSeule?: boolean;
}

/** Icône et mot, à gauche de la barre du haut : fermer, ou revenir à l'écran nommé. */
export function BoutonNavigation({ icone, texte, onPress, iconeSeule = false }: Props) {
  const styles = useStyles(STYLES);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sansLiant(texte)}
      onPress={onPress}
      style={({ pressed }) => [styles.bouton, icone === 'chevron-left' && styles.retour, pressed && styles.appui]}
    >
      <Icone nom={icone} taille="barre" />
      {!iconeSeule && <Texte style={styles.texte}>{texte}</Texte>}
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bouton: {
      minHeight: HAUTEURS.zoneTactile,
      minWidth: HAUTEURS.zoneTactile,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      paddingRight: ESPACES.esp3,
      borderRadius: RAYONS.petit,
    },
    // Le chevron a du vide autour de lui dans son cadre : il s'aligne ainsi sur le titre.
    retour: { marginLeft: -ESPACES.esp2 },
    appui: { backgroundColor: couleurs.surface2 },
    texte: { flexShrink: 1 },
  }),
);
