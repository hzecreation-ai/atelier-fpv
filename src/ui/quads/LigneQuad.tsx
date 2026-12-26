import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { arrondirDixieme, formaterGrammes } from '../nombres';
import { ICONE_ONGLET } from '../onglets';
import { preparerFiche, texteConstruit } from './fiche';
import type { QuadAvecPieces } from './quads';

interface Props extends QuadAvecPieces {
  filet: boolean;
  onPress: () => void;
}

/** Un quad de la liste : dessin, nom, date, poids calculé sans batterie. Photo et poids pesé arrivent avec le 021. */
export function LigneQuad({ quad, lecture, filet, onPress }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const poids = useMemo(() => preparerFiche(quad, lecture).totaux?.poids.sansBatterie, [quad, lecture]);
  const construit = texteConstruit(t, quad);
  const qualite = poids?.valeur === undefined ? undefined : t(`cal.qualite.${poids.qualite}`);
  const poidsLu =
    poids?.valeur === undefined
      ? [t('quad.liste.poids_manquant')]
      : [t('quad.poids.titre'), t('cat.poids.a11y', { count: arrondirDixieme(poids.valeur) }), qualite];
  return (
    <Rang
      filet={filet}
      onPress={onPress}
      lecture={[quad.nom, construit, ...poidsLu].join(', ')}
      gauche={
        <View style={styles.quad}>
          <View style={styles.vignette}>
            <Icone nom={ICONE_ONGLET.atelier} taille="bloc" couleur="texte2" />
          </View>
          <View style={styles.textes}>
            <Texte fort numberOfLines={2}>
              {quad.nom}
            </Texte>
            <Texte variante="petit" couleur="texte2">
              {construit}
            </Texte>
            {qualite === undefined && (
              <View style={styles.manquant}>
                <Icone nom="help-circle-outline" couleur="gris" />
                <Texte variante="petit" fort couleur="gris" style={styles.mot}>
                  {t('quad.liste.poids_manquant')}
                </Texte>
              </View>
            )}
          </View>
        </View>
      }
      droite={
        poids?.valeur === undefined ? undefined : (
          <>
            <Texte fort>{formaterGrammes(poids.valeur)}</Texte>
            <Texte variante="petit" couleur="texte2">
              {qualite}
            </Texte>
          </>
        )
      }
    />
  );
}

const COTE = HAUTEURS.commande;

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    quad: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp3 },
    vignette: {
      width: COTE,
      height: COTE,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: couleurs.surface2,
      borderRadius: RAYONS.petit,
    },
    textes: { flex: 1 },
    manquant: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2, marginTop: ESPACES.esp1 },
    mot: { flexShrink: 1 },
  }),
);
