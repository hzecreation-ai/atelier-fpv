import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, View } from 'react-native';

import { ESPACES, HAUTEURS, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { arrondirDixieme, formaterGrammes } from '../nombres';
import { ICONE_ONGLET } from '../onglets';
import { preparerFiche, texteConstruit } from './fiche';
import { useAdressePhoto } from './PhotoQuad';
import type { QuadAvecPieces } from './quads';

interface Props extends QuadAvecPieces {
  filet: boolean;
  onPress: () => void;
}

/** Un quad de la liste : photo ou dessin, nom, date, poids sans batterie. Le poids pesé passe avant le calculé, tant qu'il est valable. */
export function LigneQuad({ quad, lecture, peseeAVerifier, filet, onPress }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { adresse, onError } = useAdressePhoto(quad.photo_chemin);
  const calcule = useMemo(() => preparerFiche(quad, lecture).totaux?.poids.sansBatterie, [quad, lecture]);
  const pese_g = peseeAVerifier ? null : quad.poids_pese_g;
  const poids_g = pese_g ?? calcule?.valeur;
  const construit = texteConstruit(t, quad);
  const mention = pese_g !== null ? t('quad.poids.pese_mention') : calcule && t(`cal.qualite.${calcule.qualite}`);
  const poidsLu =
    poids_g === undefined
      ? [t('quad.liste.poids_manquant')]
      : [t('quad.poids.titre'), t('cat.poids.a11y', { count: arrondirDixieme(poids_g) }), mention];
  return (
    <Rang
      filet={filet}
      onPress={onPress}
      lecture={[quad.nom, construit, ...poidsLu].join(', ')}
      gauche={
        <View style={styles.quad}>
          {adresse === null ? (
            <View style={styles.vignette}>
              <Icone nom={ICONE_ONGLET.atelier} taille="bloc" couleur="texte2" />
            </View>
          ) : (
            // Lue avec le rang. `resize` : la photo entière ne reste pas en mémoire pour chaque quad.
            <Image
              testID="photo"
              source={{ uri: adresse }}
              onError={onError}
              resizeMethod="resize"
              accessible={false}
              style={styles.vignette}
            />
          )}
          <View style={styles.textes}>
            <Texte fort numberOfLines={2}>
              {quad.nom}
            </Texte>
            <Texte variante="petit" couleur="texte2">
              {construit}
            </Texte>
            {poids_g === undefined && (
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
        poids_g === undefined ? undefined : (
          <>
            <Texte fort>{formaterGrammes(poids_g)}</Texte>
            <Texte variante="petit" couleur="texte2">
              {mention}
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
