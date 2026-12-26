import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { type HostInstance, StyleSheet, View } from 'react-native';

import { ESPACES, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { ETATS } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';

interface Props {
  /** Titre, pour y placer le lecteur d'écran. */
  refTitre?: Ref<HostInstance>;
  etat: 'gonflee' | 'retiree';
  /** Consigne, toujours affichée en entier. */
  texte: string;
  /** Sous la consigne. */
  children?: ReactNode;
}

/** Grand aplat d'une batterie à ne plus utiliser : rouge si elle est gonflée, gris si elle est retirée (identite.md §5.2). */
export function BlocEtat({ refTitre, etat, texte, children }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { icone, cle } = ETATS[`batterie_${etat}`];
  return (
    <View style={[styles.bloc, styles[etat]]}>
      <Icone nom={icone} taille="bloc" couleur="surPlein" />
      <Texte ref={refTitre} variante="titre" couleur="surPlein" accessibilityRole="header">
        {t(cle)}
      </Texte>
      <Texte couleur="surPlein">{texte}</Texte>
      {children}
    </View>
  );
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    bloc: { gap: ESPACES.esp2, padding: ESPACES.esp5, borderRadius: RAYONS.groupe },
    gonflee: { backgroundColor: couleurs.rouge },
    retiree: { backgroundColor: couleurs.gris },
  }),
);
