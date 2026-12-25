import type { ParseKeys, TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ESPACES, RAYONS, stylesParApparence, useStyles, type Couleur } from '@/ui/theme';

import { Icone, type NomIcone } from './Icone';
import { Texte } from './Texte';

interface Presentation {
  icone: NomIcone;
  couleur: Couleur;
  cle: ParseKeys;
  /** Fond plein : réservé aux batteries à ne plus utiliser. */
  plein?: true;
}

/** États de l'appli (identite.md §4) : couleur, icône et mot, toujours les trois. */
export const ETATS = {
  controle_rouge: { icone: 'alert-octagon', couleur: 'rouge', cle: 'cal.niveau.rouge' },
  controle_orange: { icone: 'alert', couleur: 'orange', cle: 'cal.niveau.orange' },
  controle_non_verifie: { icone: 'help-circle-outline', couleur: 'gris', cle: 'cal.niveau.non_verifie' },
  controle_ok: { icone: 'check-circle-outline', couleur: 'vert', cle: 'cal.niveau.ok' },
  batterie_bonne: { icone: 'battery-check', couleur: 'vert', cle: 'bat.etat.bonne' },
  batterie_a_surveiller: { icone: 'eye-outline', couleur: 'orange', cle: 'bat.etat.a_surveiller' },
  batterie_gonflee: { icone: 'batterie_gonflee', couleur: 'rouge', cle: 'bat.etat.gonflee.badge', plein: true },
  batterie_retiree: { icone: 'cancel', couleur: 'gris', cle: 'bat.etat.retiree.badge', plein: true },
} as const satisfies Record<string, Presentation>;
export type Etat = keyof typeof ETATS;

function Mention({ icone, couleur, plein, texte }: Omit<Presentation, 'cle'> & { texte: string }) {
  const styles = useStyles(STYLES);
  const encre = plein ? 'surPlein' : couleur;
  return (
    <View style={[styles.mention, plein && styles.plein, plein && (couleur === 'rouge' ? styles.rouge : styles.gris)]}>
      <Icone nom={icone} couleur={encre} />
      <Texte variante="petit" fort couleur={encre} style={styles.mot}>
        {texte}
      </Texte>
    </View>
  );
}

export function MentionEtat({ etat }: { etat: Etat }) {
  const { t } = useTranslation();
  const { cle, ...presentation }: Presentation = ETATS[etat];
  return <Mention {...presentation} texte={t(cle)} />;
}

/** État inconnu d'une batterie : jamais présentée comme bonne. */
export function MentionIllisible() {
  const { t } = useTranslation();
  return <Mention icone="help-circle-outline" couleur="gris" texte={t('bat.illisible.titre')} />;
}

/** `jours` : jours du calendrier, 0 pour aujourd'hui ; `null` si la date de charge n'est pas fiable. */
export function texteChargee(t: TFunction, jours: number | null): string {
  if (jours === null) return t('bat.liste.chargee_sans_date');
  return jours === 0 ? t('bat.liste.chargee_aujourdhui') : t('bat.liste.chargee_depuis', { count: jours, jours });
}

/** « Chargée depuis 3 jours », « Chargée aujourd'hui » ou « Chargée, date à vérifier ». */
export function MentionChargee({ jours }: { jours: number | null }) {
  const { t } = useTranslation();
  return <Mention icone="lightning-bolt" couleur="texte" texte={texteChargee(t, jours)} />;
}

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    mention: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: ESPACES.esp2 },
    plein: {
      paddingVertical: ESPACES.esp1,
      paddingLeft: ESPACES.esp2,
      paddingRight: ESPACES.esp3,
      borderRadius: RAYONS.petit,
    },
    rouge: { backgroundColor: couleurs.rouge },
    gris: { backgroundColor: couleurs.gris },
    mot: { flexShrink: 1 },
  }),
);
