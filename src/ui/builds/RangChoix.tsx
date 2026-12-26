import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PiecePrete } from '@/pieces';
import { ESPACES, FILET, HAUTEURS, MARGE_RANG, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { donneeUtile } from '../catalogue/caracteristiques';
import { Icone } from '../composants/Icone';
import { Texte } from '../composants/Texte';
import { formaterUnite } from '../nombres';
import { MentionOrigine, mentionDe } from '../pieces/MentionOrigine';

interface Props {
  prete: PiecePrete;
  filet: boolean;
  /** « Dans ce build », « Sur ce quad » : la pièce déjà en place. */
  mention?: string;
  onChoisir: (prete: PiecePrete) => void;
  onVoir: (prete: PiecePrete) => void;
}

/** Une pièce à choisir. Deux zones côte à côte : la ligne choisit, le « i » ouvre la fiche. */
export const RangChoix = memo(function RangChoix({ prete, filet, mention: enPlace, onChoisir, onVoir }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { piece } = prete;
  const { nom, marque, poids_g } = piece;
  const manque = t('commun.donnee_manquante');
  const details = [marque, donneeUtile(piece, t)].filter((detail) => detail !== undefined);
  const mention = mentionDe(prete);
  const lecture = [
    nom,
    ...details,
    ...(mention ? [t(mention.cle)] : []),
    poids_g === undefined ? manque : t('cat.poids.a11y', { count: poids_g }),
    ...(enPlace === undefined ? [] : [enPlace]),
  ];
  return (
    <View style={[styles.rang, filet && styles.filet]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={lecture.join(', ')}
        accessibilityState={{ selected: enPlace !== undefined }}
        onPress={() => onChoisir(prete)}
        style={({ pressed }) => [styles.choisir, pressed && styles.appui]}
      >
        <Texte fort numberOfLines={3}>
          {nom}
        </Texte>
        <Texte variante="petit" couleur="texte2">
          {[...details, poids_g === undefined ? manque : formaterUnite(poids_g, 'g')].join(' · ')}
        </Texte>
        <MentionOrigine prete={prete} />
        {enPlace !== undefined && (
          <View style={styles.mention}>
            <Icone nom="check-circle-outline" />
            <Texte variante="petit" fort style={styles.mot}>
              {enPlace}
            </Texte>
          </View>
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('cat.fiche.voir.a11y', { nom })}
        onPress={() => onVoir(prete)}
        style={({ pressed }) => [styles.voir, pressed && styles.appui]}
      >
        <Icone nom="information-outline" taille="barre" couleur="texte2" />
      </Pressable>
    </View>
  );
});

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    rang: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    choisir: { flex: 1, minHeight: HAUTEURS.commande, justifyContent: 'center', paddingVertical: MARGE_RANG },
    voir: {
      width: HAUTEURS.zoneTactile,
      height: HAUTEURS.zoneTactile,
      alignItems: 'center',
      justifyContent: 'center',
      // L'icône s'aligne sur la marge de l'écran, sa zone la dépasse.
      marginRight: -ESPACES.esp3,
    },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
    mention: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
    mot: { flexShrink: 1 },
  }),
);
