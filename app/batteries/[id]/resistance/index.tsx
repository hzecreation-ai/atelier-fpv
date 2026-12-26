import { Redirect, useRouter } from 'expo-router';
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import type { Lecture } from '@/donnees/tables';
import type { LigneResistanceInterne } from '@/donnees/types';
import { estProposable } from '@/domaine/batteries/etats';
import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';
import { compter } from '@/ui/batteries/caracteristiques';
import { CourbeResistance } from '@/ui/batteries/CourbeResistance';
import { lienAjouterMesure, lienBatterie, lienEtat, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { remettreMesure, supprimerMesure, useResistances } from '@/ui/batteries/useResistances';
import { useEcriture } from '@/ui/builds/useBuild';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation } from '@/ui/Confirmation';
import { formaterDateAnnee, formaterDateDuTelephone, formaterNombre, formaterUnite } from '@/ui/nombres';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Résistance interne d'une batterie (BAT-6) : dernière valeur, courbe et historique, sans aucun avis sur la valeur. */
export default function ResistanceInterne() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const mesures = useResistances(id);
  const retourner = useRetour(lienBatterie(id));

  // Pas de mesure avant d'avoir choisi l'état : la batterie est peut-être gonflée.
  if (illisible) return <Redirect href={lienEtat(id)} />;
  if (lues && !batterie) return <Redirect href={LISTE_BATTERIES} />;

  const panne = enErreur || mesures.etat === 'erreur';
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={batterie?.numero ?? t('bat.liste.titre')} onPress={retourner} />}
      pied={
        batterie && estProposable(batterie.etat) && typeof mesures.etat === 'object' ? (
          <Bouton texte={t('bat.ri.ajouter')} onPress={() => router.push(lienAjouterMesure(id))} />
        ) : undefined
      }
    >
      {panne && (
        <ErreurLecture
          cle="bat.ri.erreur"
          onReessayer={() => {
            void recharger();
            void mesures.recharger();
          }}
        />
      )}
      {!panne && batterie && typeof mesures.etat === 'object' && <Contenu batterie={batterie} lecture={mesures.etat} />}
    </Ecran>
  );
}

function Contenu({ batterie: { etat }, lecture }: { batterie: BatterieAvecCycles; lecture: Lecture<LigneResistanceInterne> }) {
  const { t } = useTranslation();
  const { lignes, illisibles } = lecture;
  const mesurable = estProposable(etat);
  const [derniere] = lignes;
  return (
    <>
      <View style={styles.entete}>
        {!mesurable && (
          <View style={styles.etat}>
            <MentionEtat etat={`batterie_${etat}`} />
          </View>
        )}
        <Texte couleur="texte2" accessibilityRole="header">
          {t('bat.ri.titre')}
        </Texte>
        {derniere && (
          <>
            <View accessible accessibilityLabel={lireMesure(t, derniere)}>
              <Texte variante="titre">{formaterUnite(derniere.valeur_totale_mohm, 'mΩ')}</Texte>
              <Texte variante="petit" couleur="texte2">
                {formaterDateAnnee(derniere.date)}
              </Texte>
            </View>
            <Texte variante="petit" style={styles.limite}>
              {t('bat.ri.limite')}
            </Texte>
          </>
        )}
        {/* Il invite à mesurer : jamais pour une batterie qu'il ne faut plus brancher. */}
        {!derniere && mesurable && <Texte>{t('bat.ri.vide')}</Texte>}
        {/* Une mesure abîmée a été notée : dire « aucune » serait faux. */}
        {!derniere && !mesurable && illisibles.length === 0 && <Texte>{t('bat.ri.aucune')}</Texte>}
      </View>
      {etat === 'gonflee' && <Texte fort>{t('bat.ri.arret_gonflee')}</Texte>}
      {illisibles.length > 0 && <MessageChamp avertissement texte={t('bat.ri.illisible', compter(illisibles.length))} />}
      <CourbeResistance mesures={lignes} />
      {lignes.length > 0 && <Historique mesures={lignes} />}
      {lignes.length > 0 && mesurable && (
        <Texte variante="petit" couleur="texte2">
          {t('bat.ri.aide')}
        </Texte>
      )}
    </>
  );
}

const lireMesure = (t: TFunction, { valeur_totale_mohm, date }: LigneResistanceInterne) =>
  t('bat.ri.valeur.a11y', { valeur: formaterNombre(valeur_totale_mohm), date: formaterDateDuTelephone(date) });

/** Toutes les mesures, la plus récente d'abord. En toucher une montre son détail et permet de la supprimer. */
function Historique({ mesures }: { mesures: readonly LigneResistanceInterne[] }) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  const { echec, ecrire } = useEcriture();
  const [ouverte, setOuverte] = useState<string>();
  const [tentee, setTentee] = useState<string>();

  const remettre = async (mesure: LigneResistanceInterne) => {
    try {
      await remettreMesure(mesure);
    } catch {
      confirmer(t('bat.ri.erreur_remise'));
    }
  };
  const supprimer = (mesure: LigneResistanceInterne) =>
    void ecrire(async () => {
      setTentee(mesure.id);
      await supprimerMesure(mesure.id);
      confirmer(t('bat.ri.supprimee'), () => remettre(mesure), { delaiAnnuler: DELAI_DOUBLE_APPUI_MS });
    });

  return (
    <View>
      {mesures.map((mesure, rang) => (
        <View key={mesure.id}>
          <Rang
            filet={rang > 0}
            lecture={lireMesure(t, mesure)}
            ouvert={mesure.id === ouverte}
            onPress={() => setOuverte(mesure.id === ouverte ? undefined : mesure.id)}
            gauche={<Texte>{formaterDateAnnee(mesure.date)}</Texte>}
            droite={<Texte fort>{formaterUnite(mesure.valeur_totale_mohm, 'mΩ')}</Texte>}
          />
          {mesure.id === ouverte && (
            <View style={styles.detail}>
              {mesure.valeurs_par_element_mohm && <Elements valeurs={mesure.valeurs_par_element_mohm} />}
              <Lien bouton texte={t('bat.ri.supprimer')} onPress={() => supprimer(mesure)} />
              {echec && tentee === mesure.id && <MessageChamp texte={t('bat.ri.erreur_suppression')} />}
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/** Valeur de chaque élément, telle que mesurée ce jour-là. */
function Elements({ valeurs }: { valeurs: readonly number[] }) {
  const { t } = useTranslation();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return (
    <View style={styles.elements}>
      {valeurs.map((valeur, rang) => {
        const libelle = t('bat.ri.element', { n: rang + 1 });
        const texte = formaterUnite(valeur, 'mΩ');
        return (
          <View
            key={rang}
            accessible
            accessibilityLabel={`${libelle}, ${t('bat.ri.milliohms.a11y', { valeur: formaterNombre(valeur) })}`}
            style={[styles.element, !agrandie && styles.moitie]}
          >
            <Texte variante="petit" couleur="texte2">
              {libelle}
            </Texte>
            <Texte variante="petit" fort>
              {texte}
            </Texte>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp1 },
  etat: { marginBottom: ESPACES.esp3 },
  limite: { marginTop: ESPACES.esp1 },
  detail: { paddingBottom: ESPACES.esp3, gap: ESPACES.esp1 },
  elements: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: ESPACES.esp2 },
  element: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: ESPACES.esp2, width: '100%' },
  moitie: { width: '46%' },
});
