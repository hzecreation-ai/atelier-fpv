import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { Manque } from '@/sauvegarde/format';
import { resumerManques } from '@/sauvegarde/manques';
import { enDebutDeLigne } from '@/ui/textes';
import { ESPACES, FILET, stylesParApparence, useStyles } from '@/ui/theme';

import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';

const LIGNES_MAX = 10;

/** Ce qui n'a pas pu entrer dans la sauvegarde. Au-delà de dix lignes, « Tout voir » déplie sur place. */
export function ListeManques({ manques }: { manques: readonly Manque[] }) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [toutVoir, setToutVoir] = useState(false);
  const lignes = resumerManques(manques);
  const caches = toutVoir ? 0 : Math.max(0, lignes.length - LIGNES_MAX);
  return (
    <View>
      {lignes.slice(0, lignes.length - caches).map(({ cle, nom }, position) => (
        <View key={position} style={[styles.ligne, position > 0 && styles.filet]}>
          <Texte>{enDebutDeLigne(t(cle, { nom: nom ?? t('sauvegarde.manque.sans_nom') }))}</Texte>
        </View>
      ))}
      {caches > 0 && (
        <View>
          <Texte couleur="texte2">{t('sauvegarde.manque.autres', { count: caches })}</Texte>
          <Lien bouton texte={t('sauvegarde.manque.tout_voir')} onPress={() => setToutVoir(true)} />
        </View>
      )}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    ligne: { paddingVertical: ESPACES.esp3 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
  }),
);
