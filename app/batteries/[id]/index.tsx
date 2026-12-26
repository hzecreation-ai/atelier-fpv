import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { BlocEtat } from '@/ui/batteries/BlocEtat';
import { compter, ecrireCaracteristiques, lireCaracteristiques } from '@/ui/batteries/caracteristiques';
import { enregistrerEtat, suivreRappels } from '@/ui/batteries/enregistrerEtat';
import { MenuBatterie } from '@/ui/batteries/MenuBatterie';
import { lienEtat, lienModifierBatterie, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonMode } from '@/ui/composants/BoutonMode';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Ligne } from '@/ui/composants/Ligne';
import { MentionChargee, MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { effacerBrouillonBatterie } from '@/ui/brouillon';
import { formaterNombre } from '@/ui/nombres';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une batterie (BAT-4). « +1 cycle » arrive avec 026, le bouton de charge avec 027, la résistance avec 028. */
export default function FicheBatterie() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const retourner = useRetour(LISTE_BATTERIES);
  const encoreOuvert = useEncoreOuvert();
  const { echec, ecrire } = useEcriture();
  const [tentee, setTentee] = useState<'suppression' | 'retrait'>();

  // État illisible : rien d'autre à faire que le choisir. Batterie supprimée (lien périmé) : retour à la liste.
  if (illisible) return <Redirect href={lienEtat(id)} />;
  if (lues && !batterie) return <Redirect href={LISTE_BATTERIES} />;

  const supprimer = async () => {
    let refusee = false;
    await ecrire(
      async () => {
        setTentee('suppression');
        refusee = (await (await ouvrirDonnees()).batteries.supprimer(id)) === 'refusee';
      },
      () => {
        if (refusee) return false;
        effacerBrouillonBatterie(id);
        suivreRappels();
        if (encoreOuvert()) router.dismissTo(LISTE_BATTERIES);
      },
    );
    return refusee;
  };
  const retirer = () =>
    void ecrire(async () => {
      setTentee('retrait');
      await enregistrerEtat(id, 'retiree');
      await recharger();
    });

  const texteEchec = ({ numero, etat }: BatterieAvecCycles) =>
    tentee === 'retrait'
      ? t('bat.etat.echec', { numero, etat: t(`bat.etat.${etat}`) })
      : t('bat.supprimer.echec', { numero });

  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('bat.liste.titre')} onPress={retourner} />}
      action={
        batterie && (
          <View style={styles.actions}>
            <BoutonMode />
            <MenuBatterie
              batterie={batterie}
              onModifier={() => router.push(lienModifierBatterie(id))}
              onSupprimer={supprimer}
              onRetirer={retirer}
            />
          </View>
        )
      }
      pied={echec && batterie ? <MessageChamp texte={texteEchec(batterie)} /> : undefined}
    >
      {enErreur && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {batterie && lues && <Contenu batterie={batterie} maintenant={lues.lueLe} />}
    </Ecran>
  );
}

function Contenu({ batterie, maintenant }: { batterie: BatterieAvecCycles; maintenant: Date }) {
  const { t } = useTranslation();
  const router = useRouter();
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { id, numero, nom, etat, chimie, nombre_cycles } = batterie;
  const charge = dureeDeCharge(batterie.chargee_depuis, maintenant, fuseauDuTelephone);
  const aEcarter = etat === 'gonflee' || etat === 'retiree';
  // Quatre chiffres en très grand dépasseraient un petit écran : un compteur coupé donnerait un nombre faux.
  const grandCompteur = nombre_cycles < 1000 ? 'compteur' : 'rapport';
  const type = chimie ? [t(`bat.chimie.${chimie}`)] : [];
  const ouvrirEtat = () => router.push(lienEtat(id));
  return (
    <>
      {/* Avant le numéro, à l'écran comme au lecteur d'écran. */}
      {etat === 'gonflee' && (
        <BlocEtat etat={etat} texte={t('bat.scan.gonflee.resume')}>
          <Lien surPlein texte={t('bat.scan.gonflee.lien')} onPress={ouvrirEtat} />
        </BlocEtat>
      )}
      {etat === 'retiree' && <BlocEtat etat={etat} texte={t('bat.scan.retiree.resume')} />}
      <View style={styles.entete}>
        <View style={[styles.identite, agrandie && styles.empile]}>
          <View style={!agrandie && styles.noms}>
            <Texte variante="titre" accessibilityRole="header">
              {numero}
            </Texte>
            {nom !== null && <Texte>{nom}</Texte>}
            <Texte
              variante="petit"
              couleur="texte2"
              accessibilityLabel={[lireCaracteristiques(t, batterie), ...type].join(', ')}
            >
              {[ecrireCaracteristiques(batterie), ...type].join(' · ')}
            </Texte>
          </View>
          {!aEcarter && (
            <View style={!agrandie && styles.etat}>
              <MentionEtat etat={`batterie_${etat}`} />
            </View>
          )}
        </View>
        {charge && <MentionChargee jours={charge.jours} />}
        {charge && etat === 'gonflee' && <Texte>{t('bat.fiche.charge_gonflee.aide')}</Texte>}
      </View>
      <View accessible accessibilityLabel={t('bat.liste.ligne.cycles.a11y', compter(nombre_cycles))} style={styles.compteur}>
        <Texte variante={aEcarter ? 'titre' : grandCompteur} numberOfLines={1} adjustsFontSizeToFit>
          {formaterNombre(nombre_cycles)}
        </Texte>
        <Texte variante={aEcarter ? 'corps' : 'titreSection'}>{t('bat.fiche.cycles')}</Texte>
      </View>
      <View>
        <Texte variante="petit" couleur="texte2" accessibilityRole="header">
          {t('bat.fiche.section')}
        </Texte>
        <Ligne libelle={t('bat.etat.titre')} valeur={t(`bat.etat.${etat}`)} onPress={ouvrirEtat} />
        <Ligne filet libelle={t('bat.fiche.caracteristiques')} onPress={() => router.push(lienModifierBatterie(id))} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2, marginLeft: 'auto' },
  entete: { gap: ESPACES.esp2 },
  identite: { flexDirection: 'row', justifyContent: 'space-between', gap: ESPACES.esp3 },
  empile: { flexDirection: 'column', gap: ESPACES.esp2 },
  noms: { flex: 1 },
  /** Au niveau du numéro. */
  etat: { flexShrink: 1, marginTop: ESPACES.esp2 },
  compteur: { alignItems: 'center' },
});
