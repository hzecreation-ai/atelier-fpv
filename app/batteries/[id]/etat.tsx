import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import type { BatterieAvecCycles, BatterieIllisible } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { confirmationEtat, type CleConfirmationEtat } from '@/domaine/batteries/etats';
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

  if (lues && !trouvee) return <Redirect href={LISTE_BATTERIES} />;
  return (
    <Ecran
      sansOnglets
      retour={
        <BoutonNavigation
          icone="chevron-left"
          texte={depuisFiche && trouvee ? trouvee.numero : t('bat.liste.titre')}
          onPress={retourner}
        />
      }
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      {enErreur && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {trouvee && lues && (
        <Contenu
          batterie={trouvee}
          etat={batterie?.etat ?? null}
          maintenant={lues.lueLe}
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
  ecrire: ReturnType<typeof useEcriture>['ecrire'];
  recharger: () => Promise<void>;
}

function Contenu({ batterie: { id, numero, chargee_depuis }, etat, maintenant, ecrire, recharger }: Props) {
  const { t } = useTranslation();
  const [question, setQuestion] = useState<{ cle: CleConfirmationEtat; choisi: EtatBatterie }>();
  const charge = dureeDeCharge(chargee_depuis, maintenant, fuseauDuTelephone);

  const enregistrer = async (choisi: EtatBatterie) => {
    await enregistrerEtat(id, choisi);
    await recharger();
    const consigne = CONSIGNES[choisi];
    if (consigne) AccessibilityInfo.announceForAccessibility(t(consigne));
  };
  const choisir = (choisi: EtatBatterie) => {
    if (choisi === etat) return;
    void ecrire(async () => {
      const historique = await (await ouvrirDonnees()).batteries.listerEvenements(id);
      const cle = confirmationEtat(etat, choisi, historique);
      if (cle) setQuestion({ cle, choisi });
      else await enregistrer(choisi);
    });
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
      <View accessibilityRole="radiogroup">
        {ETATS_BATTERIE.map((choix, index) => (
          <View key={choix}>
            <LigneChoix
              libelle={t(`bat.etat.${choix}`)}
              mention={ETATS[`batterie_${choix}`]}
              // Le bloc rouge sépare déjà.
              filet={index > 0 && !(etat === 'gonflee' && choix === 'retiree')}
              choisie={choix === etat}
              onPress={() => choisir(choix)}
            />
            {choix === etat && <Consigne etat={choix} />}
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
              void ecrire(() => enregistrer(question.choisi));
            },
          }}
        />
      )}
    </>
  );
}

function Consigne({ etat }: { etat: EtatBatterie }) {
  const { t } = useTranslation();
  const cle = CONSIGNES[etat];
  if (cle === null) return null;
  return (
    <View style={styles.consigne}>{etat === 'gonflee' ? <BlocEtat etat={etat} texte={t(cle)} /> : <Texte>{t(cle)}</Texte>}</View>
  );
}

const styles = StyleSheet.create({
  illisible: { gap: ESPACES.esp2 },
  consigne: { paddingTop: ESPACES.esp1, paddingBottom: ESPACES.esp3 },
});
