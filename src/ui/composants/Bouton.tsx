import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Texte } from './Texte';

interface Props {
  texte: string;
  onPress: () => void;
  /** `cycle` : le très gros bouton « +1 cycle ». Un seul bouton `principal` ou `cycle` par écran. */
  variante?: 'principal' | 'secondaire' | 'cycle';
  /** Raison affichée sous le bouton. La donner désactive le bouton : jamais de désactivation sans explication. */
  raisonDesactive?: string;
  /** Action en cours, dite par le texte du bouton : il ne répond plus jusqu'à la fin. */
  enCours?: boolean;
}

export function Bouton({ texte, onPress, variante = 'principal', raisonDesactive, enCours = false }: Props) {
  const styles = useStyles(STYLES);
  const desactive = enCours || raisonDesactive !== undefined;
  const secondaire = variante === 'secondaire';
  const couleur = desactive ? 'texte2' : secondaire ? 'texte' : 'surAccent';
  return (
    <View style={styles.bloc}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={texte}
        accessibilityState={enCours ? { disabled: true, busy: true } : { disabled: desactive }}
        disabled={desactive}
        onPress={onPress}
        style={({ pressed }) => [
          styles.bouton,
          variante === 'cycle' && styles.cycle,
          desactive
            ? styles.desactive
            : secondaire
              ? [styles.secondaire, pressed && styles.secondaireAppui]
              : [styles.principal, pressed && styles.principalAppui],
        ]}
      >
        <Texte variante={variante === 'cycle' ? 'boutonCycle' : 'corps'} fort couleur={couleur} style={styles.texte}>
          {texte}
        </Texte>
      </Pressable>
      {raisonDesactive !== undefined && (
        <Texte variante="petit" couleur="texte2">
          {raisonDesactive}
        </Texte>
      )}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs, fondCommande, contourCommande }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp2 },
    bouton: {
      minHeight: HAUTEURS.commande,
      borderRadius: RAYONS.commande,
      paddingHorizontal: ESPACES.esp4,
      paddingVertical: ESPACES.esp2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cycle: { minHeight: HAUTEURS.cycle, borderRadius: RAYONS.grand },
    principal: { backgroundColor: couleurs.accent },
    principalAppui: { backgroundColor: couleurs.accentAppui },
    secondaire: { backgroundColor: fondCommande, borderWidth: contourCommande, borderColor: couleurs.bordure },
    secondaireAppui: { backgroundColor: couleurs.trait },
    desactive: { backgroundColor: couleurs.surface2 },
    texte: { textAlign: 'center' },
  }),
);
