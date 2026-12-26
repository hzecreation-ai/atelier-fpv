import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import type { LigneQuad } from '@/donnees/types';
import { adressePhoto } from '@/photos';
import { ESPACES, FORMAT_PHOTO, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { PanneauPhoto } from './PanneauPhoto';

interface Props {
  quad: Pick<LigneQuad, 'id' | 'nom' | 'photo_chemin'>;
  /** Nom et date : entre la photo et le lien qui l'ajoute. */
  children: ReactNode;
}

/** Tête de la fiche : la photo, ou un lien pour l'ajouter. Un fichier disparu ou abîmé se dit d'une ligne. */
export function PhotoQuad({ quad, children }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState(false);
  const { adresse, onError } = useAdressePhoto(quad.photo_chemin);
  const ouvrir = () => setOuvert(true);
  return (
    <View>
      {adresse !== null && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('quad.photo.a11y', { nom: quad.nom })}
          onPress={ouvrir}
          style={({ pressed }) => [styles.cadre, pressed && styles.appui]}
        >
          <Image testID="photo" source={{ uri: adresse }} onError={onError} resizeMode="cover" style={styles.image} />
        </Pressable>
      )}
      <View style={styles.textes}>{children}</View>
      {adresse === null && (
        <>
          {quad.photo_chemin !== null && (
            <View style={styles.introuvable}>
              <Icone nom="help-circle-outline" couleur="gris" />
              <Texte fort couleur="gris" style={styles.mot}>
                {t('quad.photo.introuvable')}
              </Texte>
            </View>
          )}
          <Lien bouton texte={t('quad.photo.ajouter')} onPress={ouvrir} />
        </>
      )}
      {ouvert && <PanneauPhoto quadId={quad.id} avecPhoto={quad.photo_chemin !== null} onFermer={() => setOuvert(false)} />}
    </View>
  );
}

/** `null` : pas de photo, ou un fichier absent ou que le téléphone ne sait pas afficher. */
export function useAdressePhoto(chemin: string | null) {
  const [illisible, setIllisible] = useState<string>();
  const adresse = adressePhoto(chemin);
  return {
    adresse: adresse === null || adresse === illisible ? null : adresse,
    onError: () => setIllisible(adresse ?? undefined),
  };
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    cadre: {
      overflow: 'hidden',
      marginBottom: ESPACES.esp4,
      borderRadius: RAYONS.groupe,
      // Visible le temps que l'image s'affiche.
      backgroundColor: couleurs.surface2,
    },
    appui: { opacity: 0.8 },
    image: { width: '100%', aspectRatio: FORMAT_PHOTO },
    textes: { gap: ESPACES.esp1 },
    introuvable: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2, marginTop: ESPACES.esp3 },
    mot: { flexShrink: 1 },
  }),
);
