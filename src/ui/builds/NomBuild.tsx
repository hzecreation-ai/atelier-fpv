import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Champ } from '../composants/Champ';
import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';

interface Props {
  nom: string;
  /** Texte en cours de saisie ; absent : le nom est affiché, un appui le modifie. */
  saisie?: string;
  onChangeSaisie: (saisie: string) => void;
  onFinSaisie: () => void;
}

/** Nom du build, à la place du titre de l'écran. */
export function NomBuild({ nom, saisie, onChangeSaisie, onFinSaisie }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  if (saisie !== undefined) {
    return (
      <Champ
        libelle={t('perso.champ.nom')}
        valeur={saisie}
        onChangeValeur={onChangeSaisie}
        onFinSaisie={onFinSaisie}
        actifAuDepart
      />
    );
  }
  return (
    <Pressable
      accessibilityRole="header"
      accessibilityLabel={nom}
      accessibilityHint={t('build.menu.renommer')}
      onPress={() => onChangeSaisie(nom)}
      style={({ pressed }) => [styles.nom, pressed && styles.appui]}
    >
      <Texte variante="titre" style={styles.texte}>
        {nom}
      </Texte>
      <Icone nom="pencil-outline" couleur="texte2" />
    </Pressable>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    nom: {
      minHeight: HAUTEURS.zoneTactile,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: ESPACES.esp4,
    },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
    texte: { flexShrink: 1 },
  }),
);
