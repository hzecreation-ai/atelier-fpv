import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type Text } from 'react-native';

import { traduireMessage } from '@/i18n/messages';
import { ESPACES, FILET, HAUTEURS, ICONES, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { ETATS } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';
import {
  reunirRemarques,
  texteManqueControle,
  textesControle,
  texteSujet,
  type Compatibilite,
  type ControleAffiche,
  type NiveauRappel,
} from './compatibilite';

interface Props {
  compatibilite: Compatibilite;
  /** Titre de la section : le lecteur d'écran y reprend après un appui sur le rappel. */
  refTitre?: Ref<ComponentRef<typeof Text>>;
  onLayout?: (evenement: LayoutChangeEvent) => void;
}

/** Les 8 contrôles : une ligne par alerte ou par contrôle non vérifié, ceux qui attendent une pièce, puis les OK. */
export function BlocCompatibilite({ compatibilite, refTitre, onLayout }: Props) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  const { lignes, enAttente, ok, kv } = compatibilite;
  const alerte = lignes.some(({ niveau }) => niveau !== 'non_verifie');
  const rangs = [
    // Le niveau dans la clé : un contrôle qui devient rouge s'ouvre, même s'il était déjà affiché.
    ...lignes.map((ligne) => <RangControle key={`${ligne.controle} ${ligne.niveau}`} ligne={ligne} kv={kv} />),
    enAttente.length > 0 && (
      <View key="en_attente">
        <RangDepliable
          niveau="non_verifie"
          mot={t('cal.resume.en_attente', { count: enAttente.length })}
          textes={[t('cal.resume.en_attente.aide', { count: enAttente.length })]}
        >
          {enAttente.map(({ controle, manquants }) => (
            <Detail
              key={controle}
              sujet={texteSujet(t, controle, kv)}
              textes={[...new Set(manquants.map((manque) => texteManqueControle(t, manque)))]}
            />
          ))}
        </RangDepliable>
        <Remarques compatibilite={compatibilite} groupe="enAttente" />
      </View>
    ),
    ok.length > 0 && (
      <View key="ok">
        <RangDepliable niveau="ok" mot={t('cal.resume.ok', { count: ok.length })}>
          {ok.map(({ controle, message }) => (
            <Detail key={controle} sujet={texteSujet(t, controle, kv)} textes={[traduireMessage(t, message)]} />
          ))}
        </RangDepliable>
        <Remarques compatibilite={compatibilite} groupe="ok" />
      </View>
    ),
  ].filter((rang) => rang !== false);
  return (
    <View onLayout={onLayout}>
      <Texte ref={refTitre} variante="titreSection" accessibilityRole="header">
        {t('cal.alertes.titre')}
      </Texte>
      {rangs.map((rang, index) => (
        <View key={rang.key} style={index > 0 && styles.filet}>
          {rang}
        </View>
      ))}
      {alerte && (
        <Texte variante="petit" couleur="texte2" style={styles.fin}>
          {t('cal.alertes.pas_bloquant')}
        </Texte>
      )}
    </View>
  );
}

/** Toujours visibles, sous la ligne de leur groupe. */
function Remarques({ compatibilite, groupe }: { compatibilite: Compatibilite; groupe: 'ok' | 'enAttente' }) {
  const { t } = useTranslation();
  const styles = useStyles(STYLES);
  return reunirRemarques(t, compatibilite, groupe).map(({ titre, texte }) => (
    <View key={texte} accessible accessibilityLabel={`${titre}. ${texte}`} style={styles.suite}>
      <Texte fort>{titre}</Texte>
      <Texte>{texte}</Texte>
    </View>
  ));
}

/** Une alerte ou un contrôle non vérifié : constat et risque visibles, conseil et données absentes au dépliage. */
function RangControle({ ligne, kv }: { ligne: ControleAffiche; kv?: number }) {
  const { t } = useTranslation();
  const { controle, niveau, manquants } = ligne;
  const { visibles, conseil } = textesControle(t, ligne);
  const caches = [
    ...(conseil === undefined ? [] : [conseil]),
    ...new Set(manquants.map((manque) => texteManqueControle(t, manque))),
  ];
  return (
    <RangDepliable
      niveau={niveau}
      mot={t(ETATS[`controle_${niveau}`].cle)}
      sujet={texteSujet(t, controle, kv)}
      textes={visibles}
      ouvertAuDepart={niveau === 'rouge'}
    >
      {caches.length > 0 && <Detail textes={caches} />}
    </RangDepliable>
  );
}

interface PropsRang {
  niveau: ControleAffiche['niveau'];
  /** Niveau, ou nombre de contrôles : la couleur n'est jamais seule. */
  mot: string;
  sujet?: string;
  /** Toujours visibles. */
  textes?: readonly string[];
  ouvertAuDepart?: boolean;
  /** Au dépliage ; `false` : rien à déplier, donc ni appui ni chevron. */
  children: ReactNode;
}

function RangDepliable({ niveau, mot, sujet, textes = [], ouvertAuDepart = false, children }: PropsRang) {
  const styles = useStyles(STYLES);
  const [ouvert, setOuvert] = useState(ouvertAuDepart);
  const { icone, couleur } = ETATS[`controle_${niveau}`];
  const tete = [mot, ...(sujet === undefined ? [] : [sujet])].join(', ');
  const lecture = [tete, ...textes].join('. ').replace(/\.\. /g, '. ');
  const contenu = (
    <>
      <Icone nom={icone} taille="barre" couleur={couleur} />
      <View style={styles.textes}>
        <Texte fort couleur={couleur}>
          {mot}
        </Texte>
        {sujet !== undefined && <Texte fort>{sujet}</Texte>}
        {textes.map((texte) => (
          <Texte key={texte}>{texte}</Texte>
        ))}
      </View>
    </>
  );
  if (children === false) {
    return (
      <View accessible accessibilityLabel={lecture} style={styles.rang}>
        {contenu}
        <View style={styles.sansChevron} />
      </View>
    );
  }
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={lecture}
        accessibilityState={{ expanded: ouvert }}
        onPress={() => setOuvert(!ouvert)}
        style={({ pressed }) => [styles.rang, pressed && styles.appui]}
      >
        {contenu}
        <Icone nom={ouvert ? 'chevron-up' : 'chevron-down'} couleur="texte2" />
      </Pressable>
      {ouvert && <View style={styles.suite}>{children}</View>}
    </View>
  );
}

/** Dans une ligne dépliée : un sujet et ses textes. */
function Detail({ sujet, textes }: { sujet?: string; textes: readonly string[] }) {
  return (
    <View style={sujet === undefined && styles.conseil}>
      {sujet !== undefined && <Texte fort>{sujet}</Texte>}
      {textes.map((texte) => (
        <Texte key={texte}>{texte}</Texte>
      ))}
    </View>
  );
}

/** « 1 bloquant probable » : le plus grave seulement. `onPress` : mène à « Compatibilité ». */
export function RappelCompatibilite({ rappel, onPress }: { rappel: { niveau: NiveauRappel; nombre: number }; onPress?: () => void }) {
  const { t } = useTranslation();
  const style = useStyles(STYLES).rappel;
  const { icone, couleur } = ETATS[`controle_${rappel.niveau}`];
  const texte = t(`cal.resume.${rappel.niveau}`, { count: rappel.nombre });
  const contenu = (
    <>
      <Icone nom={icone} couleur={couleur} />
      <Texte fort couleur={couleur} style={styles.mot}>
        {texte}
      </Texte>
    </>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={texte} onPress={onPress} style={[style, styles.tactile]}>
      {contenu}
    </Pressable>
  ) : (
    <View style={style}>{contenu}</View>
  );
}

const styles = StyleSheet.create({
  conseil: { gap: ESPACES.esp2 },
  mot: { flexShrink: 1 },
  tactile: { minHeight: HAUTEURS.zoneTactile },
});

/** Aligne la suite sous les textes : icône, puis écart. */
const RETRAIT = ICONES.barre + ESPACES.esp3;

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    rang: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: ESPACES.esp3,
      minHeight: HAUTEURS.commande,
      paddingVertical: ESPACES.esp4,
    },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
    textes: { flex: 1, gap: ESPACES.esp1 },
    sansChevron: { width: ICONES.texte },
    suite: { gap: ESPACES.esp3, paddingLeft: RETRAIT, paddingBottom: ESPACES.esp4 },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    fin: { marginTop: ESPACES.esp3 },
    rappel: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  }),
);
