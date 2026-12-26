import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { TRIS_BATTERIES, type TriBatteries } from '@/domaine/batteries/liste';
import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Groupe } from '../composants/Groupe';
import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { LigneChoix } from '../composants/Ligne';
import { Texte } from '../composants/Texte';

interface Props {
  tri: TriBatteries;
  onChangeTri: (tri: TriBatteries) => void;
  onAjouter: () => void;
}

/** Au-dessus de la liste : « Tri : état », qui ouvre les trois tris sur place, et « Ajouter ». */
export function OutilsListe({ tri, onChangeTri, onAjouter }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState(false);
  const texte = t(`bat.liste.tri.${tri}`);
  return (
    <View style={styles.bloc}>
      <View style={styles.outils}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={texte}
          accessibilityState={{ expanded: ouvert }}
          onPress={() => setOuvert(!ouvert)}
          style={({ pressed }) => [styles.tri, pressed && styles.appui]}
        >
          <Texte couleur="texte2" style={styles.texte}>
            {texte}
          </Texte>
          <Icone nom={ouvert ? 'chevron-up' : 'chevron-down'} couleur="texte2" />
        </Pressable>
        <Lien bouton texte={t('commun.ajouter')} lecture={t('bat.ajout.titre')} onPress={onAjouter} />
      </View>
      {ouvert && (
        <Groupe>
          <View accessibilityRole="radiogroup" accessibilityLabel={texte}>
            {TRIS_BATTERIES.map((choix, index) => (
              <LigneChoix
                key={choix}
                libelle={t(`bat.liste.tri.${choix}`)}
                filet={index > 0}
                choisie={choix === tri}
                onPress={() => {
                  setOuvert(false);
                  onChangeTri(choix);
                }}
              />
            ))}
          </View>
        </Groupe>
      )}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp3 },
    outils: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: ESPACES.esp3,
      rowGap: ESPACES.esp2,
    },
    tri: {
      minHeight: HAUTEURS.zoneTactile,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp1,
      borderRadius: RAYONS.petit,
    },
    appui: { backgroundColor: couleurs.surface2 },
    texte: { flexShrink: 1 },
  }),
);
