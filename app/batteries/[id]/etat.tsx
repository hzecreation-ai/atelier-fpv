import { Redirect } from 'expo-router';
import { useRef, useState, type ComponentRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, type ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles, BatterieIllisible } from '@/donnees/depots/batteries';
import type { CleConfirmationEtat } from '@/domaine/batteries/etats';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import { BlocEtat } from '@/ui/batteries/BlocEtat';
import { enregistrerEtat } from '@/ui/batteries/enregistrerEtat';
import { lienBatterie, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { couperQuestion } from '@/ui/batteries/question';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { useEcriture } from '@/ui/builds/useBuild';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Dialogue } from '@/ui/composants/Dialogue';
import { Ecran } from '@/ui/composants/Ecran';
import { LigneChoix } from '@/ui/composants/Ligne';
import { ETATS, MentionChargee, MentionIllisible } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useEchecEnPlace } from '@/ui/rappels/useEchecEnPlace';
import { numeroInsecable, sansLiant } from '@/ui/textes';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Ce qu'il faut savoir de chaque état choisi, affiché en entier sous sa ligne. */
const CONSIGNES = {
  bonne: null,
  a_surveiller: 'bat.etat.a_surveiller.aide',
  gonflee: 'bat.etat.gonflee.alerte',
  retiree: 'bat.scan.retiree.resume',
} as const satisfies Record<EtatBatterie, string | null>;

/** Choix de l'état (BAT-4) : un appui enregistre, l'écran reste ouvert. Seul écran d'une batterie à l'état illisible. */
export default function EtatDeBatterie() {
  const { t } = useTranslation();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  // Illisible à l'ouverture : on vient de la liste, et on y retourne une fois l'état choisi.
  const [origine, setOrigine] = useState<'liste' | 'fiche'>();
  const trouvee = batterie ?? illisible;
  if (!origine && trouvee) setOrigine(illisible ? 'liste' : 'fiche');
  const depuisFiche = origine === 'fiche';
  const retourner = useRetour(depuisFiche ? lienBatterie(id) : LISTE_BATTERIES);
  const { echec, ecrire } = useEcriture();
  /** Dernier état demandé : le message d'échec en dépend. */
  const [tente, setTente] = useState<EtatBatterie>();
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);

  if (lues && !trouvee) return <Redirect href={LISTE_BATTERIES} />;
  return (
    <Ecran
      sansOnglets
      refDefilement={defilement}
      retour={
        <BoutonNavigation
          icone="chevron-left"
          texte={depuisFiche && trouvee ? numeroInsecable(trouvee.numero) : t('bat.liste.titre')}
          onPress={retourner}
        />
      }
    >
      {enErreur && <ErreurLecture muette cle="bat.liste.erreur" onReessayer={recharger} />}
      {trouvee && lues && (
        <Contenu
          batterie={trouvee}
          etat={batterie?.etat ?? null}
          maintenant={lues.lueLe}
          echoue={echec ? tente : undefined}
          onTenter={setTente}
          defilement={defilement}
          ecrire={ecrire}
          recharger={recharger}
        />
      )}
    </Ecran>
  );
}

interface Props {
  batterie: BatterieAvecCycles | BatterieIllisible;
  /** `null` : illisible. */
  etat: EtatBatterie | null;
  maintenant: Date;
  /** État demandé et non enregistré. */
  echoue?: EtatBatterie;
  onTenter: (etat: EtatBatterie) => void;
  defilement: RefObject<ComponentRef<typeof ScrollView> | null>;
  ecrire: ReturnType<typeof useEcriture>['ecrire'];
  recharger: () => Promise<void>;
}

function Contenu({ batterie: { id, numero: numeroSaisi, chargee_depuis }, etat, maintenant, echoue, onTenter, defilement, ecrire, recharger }: Props) {
  const { t } = useTranslation();
  const [question, setQuestion] = useState<{ cle: CleConfirmationEtat; choisi: EtatBatterie }>();
  const charge = dureeDeCharge(chargee_depuis, maintenant, fuseauDuTelephone);
  const echecRappels = useEchecEnPlace('page', [etat]);

  const numero = numeroInsecable(numeroSaisi);
  const { height } = useWindowDimensions();
  const message = useRef<ComponentRef<typeof View>>(null);
  /** Places du groupe dans l'écran, et de la ligne en échec dans le groupe. */
  const places = useRef({ groupe: 0, ligne: 0 });
  /** Un message d'échec sous le bord de l'écran passerait inaperçu ; s'il est déjà visible, rien ne bouge sous le doigt. */
  const montrerEchec = () =>
    message.current?.measureInWindow((_x, y, _largeur, hauteur) => {
      if (y + hauteur > height) defilement.current?.scrollTo({ y: places.current.groupe + places.current.ligne });
    });

  const texteEchec = (choisi: EtatBatterie) => {
    if (choisi === 'gonflee') return t('bat.etat.echec_gonflee', { numero });
    if (etat === null) return t('bat.etat.echec_illisible', { numero });
    return t('bat.etat.echec', { numero, etat: t(`bat.etat.${etat}`) });
  };
  /** Un appui ignoré, pendant une écriture, ne change pas le message de celle-ci. */
  const tenter = (choisi: EtatBatterie, operation: () => Promise<void>) =>
    void ecrire(async () => {
      onTenter(choisi);
      try {
        await operation();
      } catch (erreur) {
        AccessibilityInfo.announceForAccessibility(sansLiant(texteEchec(choisi)));
        throw erreur;
      }
    });
  const enregistrer = async (choisi: EtatBatterie, confirmee?: CleConfirmationEtat) => {
    const cle = await enregistrerEtat(id, choisi, confirmee);
    // Relue même sans écriture : l'état affiché est celui dont parle la question.
    await recharger();
    if (cle) {
      setQuestion({ cle, choisi });
      return;
    }
    const consigne = CONSIGNES[choisi];
    if (consigne) AccessibilityInfo.announceForAccessibility(t(consigne));
  };
  const choisir = (choisi: EtatBatterie) => {
    if (choisi === etat) return;
    tenter(choisi, () => enregistrer(choisi));
  };

  return (
    <>
      <Texte variante="titre" accessibilityRole="header">
        {t('bat.etat.titre_batterie', { numero })}
      </Texte>
      {etat === null && (
        <View style={styles.illisible}>
          <MentionIllisible />
          {charge && <MentionChargee jours={charge.jours} />}
          <Texte>{t('bat.illisible.texte')}</Texte>
        </View>
      )}
      <View accessibilityRole="radiogroup" accessibilityLabel={t('bat.etat.titre')} onLayout={({ nativeEvent }) => void (places.current.groupe = nativeEvent.layout.y)}>
        {ETATS_BATTERIE.map((choix, index) => (
          <View
            key={choix}
            // La ligne en échec grandit avec son message : sa place est relevée juste avant de le montrer.
            onLayout={({ nativeEvent }) => {
              if (choix !== echoue) return;
              places.current.ligne = nativeEvent.layout.y;
              montrerEchec();
            }}
          >
            <LigneChoix
              libelle={t(`bat.etat.${choix}`)}
              mention={ETATS[`batterie_${choix}`]}
              // Le bloc rouge sépare déjà.
              filet={index > 0 && !(etat === 'gonflee' && choix === 'retiree')}
              choisie={choix === etat}
              onPress={() => choisir(choix)}
            />
            {choix === etat && <Consigne etat={choix} echecRappels={echecRappels} />}
            {/* Ici et non en bas de l'écran : en police agrandie, un message fixe cacherait les choix. */}
            {choix === echoue && (
              <View ref={message} style={styles.consigne}>
                <MessageChamp texte={texteEchec(choix)} />
              </View>
            )}
          </View>
        ))}
      </View>
      {etat !== 'gonflee' && (
        <Texte variante="petit" couleur="texte2">
          {t('glossaire.batterie_gonflee')}
        </Texte>
      )}
      {question && (
        <Dialogue
          {...couperQuestion(t(question.cle, { numero }), numero)}
          renoncer={{
            texte: t(question.cle === 'bat.etat.quitter_gonflee' ? 'bat.etat.garder_gonflee' : 'commun.annuler'),
            onPress: () => setQuestion(undefined),
          }}
          confirmer={{
            texte: t('bat.etat.changer'),
            onPress: () => {
              setQuestion(undefined);
              tenter(question.choisi, () => enregistrer(question.choisi, question.cle));
            },
          }}
        />
      )}
    </>
  );
}

function Consigne({ etat, echecRappels }: { etat: EtatBatterie; echecRappels: boolean }) {
  const { t } = useTranslation();
  const cle = CONSIGNES[etat];
  if (cle === null) return null;
  return (
    <View style={styles.consigne}>
      {etat === 'gonflee' ? <BlocEtat etat={etat} texte={t(cle)} /> : <Texte>{t(cle)}</Texte>}
      {echecRappels && <Texte>{t('bat.rappel.erreur_ecartee')}</Texte>}
    </View>
  );
}

const styles = StyleSheet.create({
  illisible: { gap: ESPACES.esp2 },
  consigne: { gap: ESPACES.esp3, paddingTop: ESPACES.esp1, paddingBottom: ESPACES.esp3 },
});
