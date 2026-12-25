import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Groupe } from '../composants/Groupe';
import { Icone } from '../composants/Icone';
import { LigneChoix } from '../composants/Ligne';
import { Texte } from '../composants/Texte';
import { insecable } from '../nombres';
import { LIBELLE_TAILLE, taillesProposees, type TailleQuad } from './taille';

interface Props {
  taille: TailleQuad;
  onChangeTaille: (taille: TailleQuad) => void;
  /** À droite du bouton : nombre de pièces. */
  children?: ReactNode;
}

/** Majuscule à l'affichage : le même texte s'écrit en minuscules dans « Quad : toutes tailles ». */
const enDebutDeLigne = (texte: string) => texte.charAt(0).toLocaleUpperCase() + texte.slice(1);

/** « Quad : 5 pouces » : un appui montre les tailles, un second choisit et referme. */
export function FiltreTaille({ taille, onChangeTaille, children }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState(false);
  const texte = insecable(t('cat.filtre.quad', { taille: t(LIBELLE_TAILLE[taille]) }));
  return (
    <View style={styles.bloc}>
      <View style={styles.outils}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={texte}
          accessibilityState={{ expanded: ouvert }}
          onPress={() => setOuvert(!ouvert)}
          style={({ pressed }) => [styles.bouton, pressed && styles.appui]}
        >
          <Texte variante="petit" fort style={styles.texte}>
            {texte}
          </Texte>
          <Icone nom={ouvert ? 'chevron-up' : 'chevron-down'} />
        </Pressable>
        {children}
      </View>
      {ouvert && (
        <Groupe>
          <View accessibilityRole="radiogroup">
            {taillesProposees(taille).map((choix, index) => (
              <LigneChoix
                key={choix}
                libelle={enDebutDeLigne(insecable(t(LIBELLE_TAILLE[choix])))}
                filet={index > 0}
                choisie={choix === taille}
                onPress={() => {
                  setOuvert(false);
                  onChangeTaille(choix);
                }}
              />
            ))}
          </View>
        </Groupe>
      )}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs, fondCommande, contourCommande }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp3 },
    outils: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: ESPACES.esp3,
      rowGap: ESPACES.esp1,
    },
    bouton: {
      minHeight: HAUTEURS.zoneTactile,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      paddingHorizontal: ESPACES.esp4,
      paddingVertical: ESPACES.esp1,
      backgroundColor: fondCommande,
      borderWidth: contourCommande,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    appui: { backgroundColor: couleurs.trait },
    texte: { flexShrink: 1 },
  }),
);
