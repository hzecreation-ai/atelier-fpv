import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface Props {
  /** Pour y placer le lecteur d'écran. */
  ref?: Ref<ComponentRef<typeof View>>;
  texte: string;
  onPress: () => void;
  /** Ce que lit le lecteur d'écran, si le texte seul ne suffit pas (« -1 »). */
  lecture?: string;
  icone?: NomIcone;
  /** Bouton « Scanner », plus haut que les autres. */
  scanner?: boolean;
  /** `cycle` : le très gros bouton « +1 cycle ». Un seul bouton `principal` ou `cycle` par écran. */
  variante?: 'principal' | 'secondaire' | 'cycle';
  /** Raison affichée sous le bouton. La donner désactive le bouton : jamais de désactivation sans explication. */
  raisonDesactive?: string;
  /** Action en cours, dite par le texte du bouton : il ne répond plus jusqu'à la fin. */
  enCours?: boolean;
}

export function Bouton({ ref, texte, onPress, lecture = texte, icone, scanner = false, variante = 'principal', raisonDesactive, enCours = false }: Props) {
  const styles = useStyles(STYLES);
  const desactive = enCours || raisonDesactive !== undefined;
  const secondaire = variante === 'secondaire';
  const couleur = desactive ? 'texte2' : secondaire ? 'texte' : 'surAccent';
  return (
    <View style={styles.bloc}>
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={lecture}
        accessibilityState={enCours ? { disabled: true, busy: true } : { disabled: desactive }}
        disabled={desactive}
        onPress={onPress}
        style={({ pressed }) => [
          styles.bouton,
          variante === 'cycle' && styles.cycle,
          scanner && styles.scanner,
          desactive
            ? styles.desactive
            : secondaire
              ? [styles.secondaire, pressed && styles.secondaireAppui]
              : [styles.principal, pressed && styles.principalAppui],
        ]}
      >
        {icone && <Icone nom={icone} taille="barre" couleur={couleur} />}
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
      flexDirection: 'row',
      gap: ESPACES.esp3,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cycle: { minHeight: HAUTEURS.cycle, borderRadius: RAYONS.grand },
    scanner: { minHeight: HAUTEURS.scanner, borderRadius: RAYONS.scanner },
    principal: { backgroundColor: couleurs.accent },
    principalAppui: { backgroundColor: couleurs.accentAppui },
    secondaire: { backgroundColor: fondCommande, borderWidth: contourCommande, borderColor: couleurs.bordure },
    secondaireAppui: { backgroundColor: couleurs.trait },
    desactive: { backgroundColor: couleurs.surface2 },
    texte: { flexShrink: 1, textAlign: 'center' },
  }),
);
