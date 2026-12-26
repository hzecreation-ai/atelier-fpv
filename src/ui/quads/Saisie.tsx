import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { BoutonNavigation } from '../composants/BoutonNavigation';
import { Dialogue } from '../composants/Dialogue';
import { Ecran } from '../composants/Ecran';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';

interface Props {
  titre: string;
  /** Sous le titre. */
  aide?: ReactNode;
  bouton: string;
  onEnregistrer: () => void;
  retourner: () => void;
  /** Quitter demande alors confirmation. */
  modifiee: boolean;
  /** Dit si un enregistrement va fermer l'écran. */
  enCours: () => boolean;
  echec: boolean;
  /** Champs. */
  children: ReactNode;
}

/** Saisie sur la fiche d'un quad, avec la même sortie par la croix et par le bouton retour d'Android. */
export function Saisie({ titre, aide, bouton, onEnregistrer, retourner, modifiee, enCours, echec, children }: Props) {
  const { t } = useTranslation();
  const [question, setQuestion] = useState(false);
  const annuler = () => {
    if (enCours()) return;
    if (modifiee) setQuestion(true);
    else retourner();
  };
  useEffect(() => {
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      annuler();
      return true;
    });
    return () => ecoute.remove();
  });
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={annuler} />}>
      <View style={styles.champs}>
        <View style={styles.entete}>
          <Texte variante="titre" accessibilityRole="header">
            {titre}
          </Texte>
          {aide}
        </View>
        {children}
      </View>
      <View style={styles.boutons}>
        <Bouton texte={bouton} onPress={onEnregistrer} />
        {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
      </View>
      {question && (
        <Dialogue
          question={t('perso.abandon')}
          renoncer={{ texte: t('perso.abandon.non'), onPress: () => setQuestion(false) }}
          confirmer={{
            texte: t('perso.abandon.oui'),
            onPress: () => {
              setQuestion(false);
              retourner();
            },
          }}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  champs: { gap: ESPACES.esp5 },
  entete: { gap: ESPACES.esp2 },
  boutons: { gap: ESPACES.esp3 },
});
