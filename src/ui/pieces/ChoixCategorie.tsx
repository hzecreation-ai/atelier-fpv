import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CategoriePiece } from '@/catalogue/schema';
import { CONTOUR_CHAMP_FORT, ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { ORDRE_CATEGORIES } from '../catalogue/listes';
import { Groupe } from '../composants/Groupe';
import { Icone } from '../composants/Icone';
import { LigneChoix } from '../composants/Ligne';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';

interface Props {
  categorie: CategoriePiece | null;
  onChange: (categorie: CategoriePiece) => void;
  erreur?: string;
}

/** Catégorie de la pièce ; la liste est ouverte tant que rien n'est choisi. */
export function ChoixCategorie({ categorie, onChange, erreur }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState(categorie === null);
  const libelle = t('perso.champ.categorie');
  const nom = categorie && t(`cat.categorie.${categorie}`);
  return (
    <View style={styles.bloc}>
      <Texte variante="petit" couleur="texte2">
        {libelle}
      </Texte>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={nom ? `${libelle}, ${nom}` : libelle}
        accessibilityHint={erreur}
        accessibilityState={{ expanded: ouvert }}
        onPress={() => setOuvert(!ouvert)}
        style={({ pressed }) => [styles.boite, erreur !== undefined && styles.enErreur, pressed && styles.appui]}
      >
        <Texte style={styles.nom}>{nom}</Texte>
        <Icone nom={ouvert ? 'chevron-up' : 'chevron-down'} couleur="texte2" />
      </Pressable>
      {erreur !== undefined && <MessageChamp texte={erreur} />}
      {ouvert && (
        <Groupe>
          <View accessibilityRole="radiogroup" accessibilityLabel={libelle}>
            {ORDRE_CATEGORIES.map((choix, index) => (
              <LigneChoix
                key={choix}
                libelle={t(`cat.categorie.${choix}`)}
                filet={index > 0}
                choisie={choix === categorie}
                onPress={() => {
                  setOuvert(false);
                  onChange(choix);
                }}
              />
            ))}
          </View>
        </Groupe>
      )}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs, contourChamp }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp2 },
    boite: {
      minHeight: HAUTEURS.commande,
      flexDirection: 'row',
      alignItems: 'center',
      gap: ESPACES.esp2,
      paddingHorizontal: ESPACES.esp4 - contourChamp,
      paddingVertical: ESPACES.esp2,
      backgroundColor: couleurs.surface,
      borderWidth: contourChamp,
      borderColor: couleurs.bordure,
      borderRadius: RAYONS.commande,
    },
    enErreur: {
      borderWidth: CONTOUR_CHAMP_FORT,
      paddingHorizontal: ESPACES.esp4 - CONTOUR_CHAMP_FORT,
      borderColor: couleurs.rouge,
    },
    appui: { backgroundColor: couleurs.surface2 },
    nom: { flex: 1 },
  }),
);
