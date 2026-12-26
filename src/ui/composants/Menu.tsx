import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Bouton } from './Bouton';
import { Icone } from './Icone';
import { Rang } from './Rang';
import { Texte } from './Texte';

/** Bouton « … » de la barre du haut. */
export function BoutonMenu({ lecture, onPress }: { lecture: string; onPress: () => void }) {
  const styles = useStyles(STYLES);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={lecture}
      onPress={onPress}
      style={({ pressed }) => [styles.bouton, pressed && styles.appui]}
    >
      <Icone nom="dots-horizontal" taille="barre" />
    </Pressable>
  );
}

interface PropsActions {
  actions: readonly { texte: string; onPress: () => void }[];
  onAnnuler: () => void;
}

/** Contenu d'un menu, à placer dans une `Fenetre` : une question peut y prendre sa place (l'iPhone n'ouvre pas deux fenêtres de suite). */
export function ActionsMenu({ actions, onAnnuler }: PropsActions) {
  const { t } = useTranslation();
  return (
    <>
      <View>
        {actions.map(({ texte, onPress }, index) => (
          <Rang key={texte} filet={index > 0} lecture={texte} gauche={<Texte>{texte}</Texte>} onPress={onPress} />
        ))}
      </View>
      <Bouton variante="secondaire" texte={t('commun.annuler')} onPress={onAnnuler} />
    </>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bouton: {
      width: HAUTEURS.zoneTactile,
      height: HAUTEURS.zoneTactile,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -ESPACES.esp3,
      borderRadius: RAYONS.petit,
    },
    appui: { backgroundColor: couleurs.surface2 },
  }),
);
