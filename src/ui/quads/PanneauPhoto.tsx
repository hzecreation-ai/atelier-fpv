import { getCameraPermissionsAsync, getMediaLibraryPermissionsAsync } from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, Linking, StyleSheet, View } from 'react-native';

import { estVisible } from '@/fonctions';
import { retirerPhoto, type RetraitPhoto } from '@/photos';
import { choisirPhoto, type SourcePhoto } from '@/photos/choisir';
import { useConfirmation } from '@/ui/Confirmation';
import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Fenetre } from '../composants/Dialogue';
import { MessageChamp } from '../composants/MessageChamp';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { prevenirQuads } from './quads';

interface Props {
  quadId: string;
  avecPhoto: boolean;
  onFermer: () => void;
}

const REFUS = { appareil: 'quad.photo.refusee', galerie: 'quad.photo.galerie_refusee' } as const;
const ACTIONS = { appareil: 'quad.photo.prendre', galerie: 'quad.photo.choisir' } as const;
const lirePermission = { appareil: getCameraPermissionsAsync, galerie: getMediaLibraryPermissionsAsync };

/**
 * Prendre, choisir ou retirer la photo d'un quad. Reste ouvert derrière l'appareil photo ou la galerie : l'iPhone ne les
 * ouvre pas pendant qu'une fenêtre se ferme.
 */
export function PanneauPhoto({ quadId, avecPhoto, onFermer }: Props) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  const [refus, setRefus] = useState<SourcePhoto>();
  const [echec, setEchec] = useState<string>();
  const occupe = useRef(false);

  // Autorisation donnée dans les réglages du téléphone : au retour, le choix est de nouveau proposé.
  useEffect(() => {
    if (!refus) return;
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat !== 'active') return;
      lirePermission[refus]()
        .then(({ granted }) => granted && setRefus(undefined))
        .catch(() => {});
    });
    return () => ecoute.remove();
  }, [refus]);

  /** Un geste à la fois : un double appui ouvrirait deux fois l'appareil photo. */
  const seul = async (geste: () => Promise<void>) => {
    if (occupe.current) return;
    occupe.current = true;
    setEchec(undefined);
    await geste();
    occupe.current = false;
  };
  const ajouter = (source: SourcePhoto) =>
    seul(async () => {
      const resultat = await choisirPhoto(quadId, source);
      if (resultat === 'refusee') return setRefus(source);
      setRefus(undefined);
      if (resultat === 'echec') return setEchec(t('quad.photo.echec'));
      if (resultat === 'enregistree') prevenirQuads();
      onFermer();
    });
  /** Reste 6 s même si la fiche est quittée. Le fichier est effacé quand la confirmation disparaît sans « Annuler ». */
  const proposerAnnuler = (retrait: RetraitPhoto, texte: string) => {
    let appuye = false;
    const annuler = async () => {
      appuye = true;
      try {
        await retrait.annuler();
      } catch (erreur) {
        if (!retrait.encorePossible()) throw erreur;
        // Pas écrit : la photo est toujours là, « Annuler » aussi.
        return proposerAnnuler(retrait, t('quad.photo.annuler_echec'));
      }
      prevenirQuads();
    };
    confirmer(texte, annuler, {
      resteEnQuittant: true,
      onDisparue: () => {
        if (!appuye) void retrait.terminer();
      },
    });
  };
  const retirer = () =>
    seul(async () => {
      try {
        const retrait = await retirerPhoto(quadId);
        prevenirQuads();
        onFermer();
        if (retrait) proposerAnnuler(retrait, t('quad.photo.retiree'));
      } catch {
        setEchec(t('commun.erreur_enregistrement'));
      }
    });

  const autre = refus === 'appareil' ? 'galerie' : 'appareil';
  return (
    <Fenetre bas onFermer={onFermer}>
      <Texte variante="titreSection" accessibilityRole="header">
        {t('quad.photo.titre')}
      </Texte>
      {refus ? (
        <>
          <Texte accessibilityLiveRegion="polite">{t(REFUS[refus])}</Texte>
          <View style={styles.boutons}>
            <Bouton texte={t(ACTIONS[autre])} onPress={() => void ajouter(autre)} />
            <Bouton
              variante="secondaire"
              texte={t('bat.scan.ouvrir_reglages')}
              onPress={() => void Linking.openSettings().catch(() => {})}
            />
            <Bouton variante="secondaire" texte={t('commun.annuler')} onPress={onFermer} />
          </View>
        </>
      ) : (
        <>
          {echec !== undefined && <MessageChamp texte={echec} />}
          <View>
            <Action texte={t(ACTIONS.appareil)} onPress={() => void ajouter('appareil')} />
            <Action filet texte={t(ACTIONS.galerie)} onPress={() => void ajouter('galerie')} />
            {avecPhoto && <Action filet texte={t('quad.photo.retirer')} onPress={() => void retirer()} />}
          </View>
          <Texte variante="petit" couleur="texte2">
            {t(estVisible('sauvegarde') ? 'quad.photo.aide' : 'quad.photo.aide_sans_sauvegarde')}
          </Texte>
          <Bouton variante="secondaire" texte={t('commun.annuler')} onPress={onFermer} />
        </>
      )}
    </Fenetre>
  );
}

const Action = ({ texte, filet, onPress }: { texte: string; filet?: boolean; onPress: () => void }) => (
  <Rang filet={filet} lecture={texte} gauche={<Texte fort>{texte}</Texte>} onPress={onPress} />
);

const styles = StyleSheet.create({ boutons: { gap: ESPACES.esp3 } });
