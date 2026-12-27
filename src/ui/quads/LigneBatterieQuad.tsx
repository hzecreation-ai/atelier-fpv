import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { BatterieDuQuad } from '@/domaine/batteries/quad';
import type { BatterieAvecCycles, BatterieIllisible } from '@/donnees/depots/batteries';
import { traduireMessage } from '@/i18n/messages';
import { ESPACES } from '@/ui/theme';

import { LigneBatterie } from '../batteries/LigneBatterie';
import { lienBatterie, lienEtat } from '../batteries/navigation';
import { textesManques } from '../builds/compatibilite';
import { ETATS, MentionEtat } from '../composants/MentionEtat';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { numeroInsecable } from '../textes';

export type Associee = BatterieDuQuad<BatterieAvecCycles, BatterieIllisible>;
export const cleAssociee = (ligne: Associee) => ('illisible' in ligne ? ligne.illisible : ligne.batterie).id;

interface Props {
  ligne: Associee;
  maintenant: Date;
  filet: boolean;
}

/** Batterie associée : la ligne de « Mes batteries », puis ce que dit le contrôle du nombre d'éléments, sans dépliage. */
export function LigneBatterieQuad({ ligne, maintenant, filet }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  if ('illisible' in ligne) {
    const { id, numero } = ligne.illisible;
    const texte = t('quad.batteries.etat_inconnu');
    return (
      <Rang
        haut
        filet={filet}
        // Directement : la fiche renverrait au choix de l'état, et un second appui rapide l'ouvrirait encore (BUG-032).
        onPress={() => router.navigate(lienEtat(id))}
        lecture={`${t('bat.liste.ligne.a11y', { numero })}, ${t(ETATS.controle_orange.cle)}. ${texte}`}
        gauche={
          <View style={styles.textes}>
            <Texte variante="valeur">{numeroInsecable(numero)}</Texte>
            <MentionEtat etat="controle_orange" />
            <Texte variante="petit">{texte}</Texte>
          </View>
        }
      />
    );
  }
  const { batterie } = ligne;
  return (
    <View>
      <LigneBatterie batterie={batterie} maintenant={maintenant} filet={filet} onPress={() => router.navigate(lienBatterie(batterie.id))} />
      <Controle {...ligne} />
    </View>
  );
}

/** Rien si tout est accepté : le dire passerait pour « compatible ». */
function Controle({ batterie, controle, autreS }: Exclude<Associee, { illisible: unknown }>) {
  const { t } = useTranslation();
  const { niveau, message, complements = [], manquants = [] } = controle;
  const signale = niveau === 'ok' ? undefined : (`controle_${niveau}` as const);
  // Deux pièces du même nom peuvent donner deux fois le même texte.
  const textes = [
    ...new Set([
      ...(signale ? [traduireMessage(t, message)] : []),
      ...complements.map((complement) => traduireMessage(t, complement)),
      ...textesManques(t, niveau, manquants),
      ...(autreS ? [t('quad.batteries.autre_s', autreS)] : []),
    ]),
  ];
  if (textes.length === 0) return null;
  const tete = [batterie.numero, ...(signale ? [t(ETATS[signale].cle)] : [])].join(', ');
  // « Il manque : » se lit d'un trait avec ce qui suit.
  const lecture = [tete, ...textes].join('. ').replace(/([.:])\. /g, '$1 ');
  return (
    <View accessible accessibilityLabel={lecture} style={[styles.textes, styles.controle]}>
      {signale && <MentionEtat etat={signale} />}
      {textes.map((texte) => (
        <Texte key={texte} variante="petit">
          {texte}
        </Texte>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  textes: { gap: ESPACES.esp1 },
  controle: { paddingBottom: ESPACES.esp4 },
});
