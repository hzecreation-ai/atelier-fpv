import type { ParseKeys } from 'i18next';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { ESPACES } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { EtatVide } from '../composants/EtatVide';
import { Lien } from '../composants/Lien';
import { MessageChamp } from '../composants/MessageChamp';

interface Props {
  /** Catalogue, pièces, builds, quads, batteries, mesures ou réglage du pilote illisibles. */
  cle: ParseKeys &
    (
      | 'cat.erreur'
      | 'perso.erreur'
      | 'build.erreur'
      | 'bat.liste.erreur'
      | 'bat.rappel.reglage.erreur'
      | 'bat.ri.erreur'
      | 'quad.erreur'
    );
  onReessayer: () => void;
  /** Pas annoncée : elle couperait une consigne de sécurité en train d'être dite. */
  muette?: boolean;
}

/** Rien à montrer : le dire, à l'écran et au lecteur d'écran, et proposer de recommencer. */
export function ErreurLecture({ cle, onReessayer, muette = false }: Props) {
  const { t } = useTranslation();
  const texte = t(cle);
  // Elle remplace l'écran après le chargement : sans annonce, rien ne dirait que la lecture a échoué (BUG-036).
  useEffect(() => {
    if (!muette) AccessibilityInfo.announceForAccessibilityWithOptions(texte, { queue: true });
  }, [texte, muette]);
  return (
    <View style={styles.bloc}>
      <EtatVide icone="alert-circle-outline" texte={texte} />
      <Bouton texte={t('commun.reessayer')} onPress={onReessayer} />
    </View>
  );
}

/** Le catalogue s'affiche, mais sans les corrections ni les pièces du pilote : ses chiffres peuvent être ceux d'origine. */
export function PilotePasLu({ onReessayer }: { onReessayer: () => void }) {
  const { t } = useTranslation();
  return (
    <View>
      <MessageChamp avertissement texte={t('perso.erreur_catalogue')} />
      <Lien bouton texte={t('commun.reessayer')} onPress={onReessayer} />
    </View>
  );
}

/** Fixe en bas : la relecture a échoué, ce qui était affiché reste. */
export function PasAJour({ onReessayer }: { onReessayer: () => void }) {
  const { t } = useTranslation();
  return (
    <View>
      <MessageChamp avertissement texte={t('quad.pas_a_jour')} />
      <Lien bouton texte={t('commun.reessayer')} onPress={onReessayer} />
    </View>
  );
}

const styles = StyleSheet.create({ bloc: { flexGrow: 1, gap: ESPACES.esp6 } });
