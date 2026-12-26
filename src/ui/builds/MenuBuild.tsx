import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Fenetre, Question } from '../composants/Dialogue';
import { Icone } from '../composants/Icone';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';

interface Props {
  nom: string;
  onRenommer: () => void;
  onDupliquer: () => void;
  onSupprimer: () => void;
}

/** Bouton « … » du build. La question remplace le menu dans la même fenêtre : l'iPhone n'en ouvre pas deux de suite. */
export function MenuBuild({ nom, onRenommer, onDupliquer, onSupprimer }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState<'menu' | 'question'>();
  const fermer = () => setOuvert(undefined);
  const puis = (action: () => void) => () => {
    fermer();
    action();
  };
  const actions = [
    { texte: t('build.menu.renommer'), onPress: puis(onRenommer) },
    { texte: t('build.menu.dupliquer'), onPress: puis(onDupliquer) },
    { texte: t('build.menu.supprimer'), onPress: () => setOuvert('question') },
  ];
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('build.menu.a11y')}
        onPress={() => setOuvert('menu')}
        style={({ pressed }) => [styles.bouton, pressed && styles.appui]}
      >
        <Icone nom="dots-horizontal" taille="barre" />
      </Pressable>
      {ouvert && (
        <Fenetre onFermer={fermer}>
          {ouvert === 'menu' ? (
            <>
              <View>
                {actions.map(({ texte, onPress }, index) => (
                  <Rang key={texte} filet={index > 0} lecture={texte} gauche={<Texte>{texte}</Texte>} onPress={onPress} />
                ))}
              </View>
              <Bouton variante="secondaire" texte={t('commun.annuler')} onPress={fermer} />
            </>
          ) : (
            <Question
              question={t('build.supprimer.question', { nom })}
              renoncer={{ texte: t('commun.annuler'), onPress: fermer }}
              confirmer={{ texte: t('build.menu.supprimer'), onPress: puis(onSupprimer) }}
            />
          )}
        </Fenetre>
      )}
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
