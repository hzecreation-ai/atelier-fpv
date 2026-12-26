import { Redirect, Stack, useIsFocused, useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, type ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { couperAuMilieu, estCoupe } from '@/qr/numero';
import { BlocCycles } from '@/ui/batteries/BlocCycles';
import { BlocEtat } from '@/ui/batteries/BlocEtat';
import { ecrireCaracteristiques, lireCaracteristiques } from '@/ui/batteries/caracteristiques';
import { enregistrerEtat, suivreRappels } from '@/ui/batteries/enregistrerEtat';
import { LignesFacultatives, type PoigneeFacultatives } from '@/ui/batteries/LignesFacultatives';
import { MenuBatterie } from '@/ui/batteries/MenuBatterie';
import { lienEtat, lienModifierBatterie, LISTE_BATTERIES, SCANNER } from '@/ui/batteries/navigation';
import { useAnnonceScan } from '@/ui/batteries/useAnnonceScan';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { useCycles } from '@/ui/batteries/useCycles';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonMode } from '@/ui/composants/BoutonMode';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Ligne } from '@/ui/composants/Ligne';
import { MentionChargee, MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { effacerBrouillonBatterie } from '@/ui/brouillon';
import { ESPACES, MARGE_ECRAN, POLICE_AGRANDIE, TYPOGRAPHIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une batterie (BAT-3, BAT-4), ouverte par la liste ou par le scanner. Le bouton de charge arrive avec 027, la résistance avec 028. */
export default function FicheBatterie() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const retourner = useRetour(LISTE_BATTERIES);
  const encoreOuvert = useEncoreOuvert();
  const { echec, ecrire } = useEcriture();
  const [tentee, setTentee] = useState<'suppression' | 'retrait'>();
  const facultatives = useRef<PoigneeFacultatives>(null);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const { note, ajouter, retirer: retirerCycle } = useCycles({ ecrire, recharger, facultatives });
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const proposable = batterie?.etat === 'bonne' || batterie?.etat === 'a_surveiller';
  const enSaisie = note !== undefined && proposable;
  const auPremierPlan = useIsFocused();

  /** Ce qui est tapé est enregistré avant de partir ; une valeur refusée garde la fiche ouverte. */
  const enDepart = useRef(false);
  const quitter = (partir: () => void) => {
    if (!facultatives.current) return partir();
    if (enDepart.current) return;
    enDepart.current = true;
    void facultatives.current.terminer().then((issue) => {
      enDepart.current = false;
      if (issue === 'fait' && encoreOuvert()) partir();
    });
  };
  useEffect(() => {
    // Un écran posé dessus gère lui-même son retour.
    if (!enSaisie || !auPremierPlan) return;
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      quitter(retourner);
      return true;
    });
    return () => ecoute.remove();
  });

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
      // Une fois retirée, ses lignes facultatives disparaissent. Une valeur refusée n'empêche pas de l'écarter.
      if ((await facultatives.current?.terminer({ malgreRefus: true })) === 'echec') return;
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
      refDefilement={defilement}
      retour={<BoutonNavigation icone="chevron-left" texte={t('bat.liste.titre')} iconeSeule={agrandie} onPress={() => quitter(retourner)} />}
      action={
        batterie && (
          <View style={styles.actions}>
            <BoutonMode />
            <MenuBatterie
              batterie={batterie}
              onModifier={() => quitter(() => router.push(lienModifierBatterie(id)))}
              onSupprimer={supprimer}
              onRetirer={retirer}
            />
          </View>
        )
      }
      pied={
        batterie && (echec || note) ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={texteEchec(batterie)} />}
            {note && (
              <Bouton
                scanner
                variante="secondaire"
                icone="qrcode-scan"
                texte={t('bat.scan.suivante')}
                onPress={() => quitter(() => router.replace(SCANNER))}
              />
            )}
          </View>
        ) : undefined
      }
    >
      {enErreur && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {/* Le glissement de l'iPhone partirait sans enregistrer. */}
      <Stack.Screen options={{ gestureEnabled: !enSaisie }} />
      {batterie && lues && (
        <Contenu
          batterie={batterie}
          maintenant={lues.lueLe}
          onAjouterCycle={() => ajouter(batterie)}
          onRetirerCycle={() => retirerCycle(id)}
          onOuvrir={(adresse) => quitter(() => router.push(adresse))}
        >
          {enSaisie && (
            <LignesFacultatives
              key={note.id}
              ref={facultatives}
              cycle={note}
              quads={note.quads}
              onMontrer={(y) => defilement.current?.scrollTo({ y: Math.max(0, y - MARGE_ECRAN) })}
            />
          )}
        </Contenu>
      )}
    </Ecran>
  );
}

interface PropsContenu {
  batterie: BatterieAvecCycles;
  maintenant: Date;
  onAjouterCycle: () => void;
  onRetirerCycle: () => void;
  onOuvrir: (adresse: ReturnType<typeof lienEtat> | ReturnType<typeof lienModifierBatterie>) => void;
  /** Lignes facultatives du cycle qui vient d'être noté. */
  children: ReactNode;
}

function Contenu({ batterie, maintenant, onAjouterCycle, onRetirerCycle, onOuvrir, children }: PropsContenu) {
  const { t } = useTranslation();
  const cible = useAnnonceScan(batterie, maintenant);
  const { width, fontScale } = useWindowDimensions();
  const agrandie = fontScale >= POLICE_AGRANDIE;
  const { id, numero, nom, etat, chimie } = batterie;
  const charge = dureeDeCharge(batterie.chargee_depuis, maintenant, fuseauDuTelephone);
  const aEcarter = etat === 'gonflee' || etat === 'retiree';
  const type = chimie ? [t(`bat.chimie.${chimie}`)] : [];
  const ouvrirEtat = () => onOuvrir(lienEtat(id));
  const description = (
    <>
      {nom !== null && <Texte>{nom}</Texte>}
      <Texte variante="petit" couleur="texte2" accessibilityLabel={[lireCaracteristiques(t, batterie), ...type].join(', ')}>
        {[ecrireCaracteristiques(batterie), ...type].join(' · ')}
      </Texte>
    </>
  );
  // Police agrandie : « +1 cycle » doit être visible sans défiler, le nom et les caractéristiques passent dessous.
  const dessous = agrandie && !aEcarter;
  // Un numéro sur plusieurs lignes le repousserait aussi. Gonflée ou retirée : entier, aucun doute sur laquelle.
  const place = (width - 2 * MARGE_ECRAN) / (TYPOGRAPHIE.titre.fontSize * fontScale);
  const coupe = dessous && estCoupe(numero, place);
  return (
    <>
      {/* Avant le numéro, à l'écran comme au lecteur d'écran. */}
      {etat === 'gonflee' && (
        <BlocEtat refTitre={cible} etat={etat} texte={t('bat.scan.gonflee.resume')}>
          <Lien surPlein texte={t('bat.scan.gonflee.lien')} onPress={ouvrirEtat} />
        </BlocEtat>
      )}
      {etat === 'retiree' && <BlocEtat refTitre={cible} etat={etat} texte={t('bat.scan.retiree.resume')} />}
      <View style={styles.entete}>
        <View style={[styles.identite, agrandie && styles.empile]}>
          <View style={!agrandie && styles.noms}>
            <Texte
              variante="titre"
              accessibilityRole="header"
              accessibilityLabel={numero}
              {...(dessous && { numberOfLines: 1, ellipsizeMode: 'middle' })}
            >
              {coupe ? couperAuMilieu(numero, place) : numero}
            </Texte>
            {!dessous && description}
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
      <BlocCycles refAjouter={cible} batterie={batterie} maintenant={maintenant} onAjouter={onAjouterCycle} onRetirer={onRetirerCycle} />
      {dessous && (
        <View>
          {coupe && (
            // Déjà lu en entier en haut par le lecteur d'écran.
            <Texte fort importantForAccessibility="no" accessibilityElementsHidden>
              {numero}
            </Texte>
          )}
          {description}
        </View>
      )}
      {children}
      <View>
        <Texte variante="petit" couleur="texte2" accessibilityRole="header">
          {t('bat.fiche.section')}
        </Texte>
        <Ligne libelle={t('bat.etat.titre')} valeur={t(`bat.etat.${etat}`)} onPress={ouvrirEtat} />
        <Ligne filet libelle={t('bat.fiche.caracteristiques')} onPress={() => onOuvrir(lienModifierBatterie(id))} />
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
  pied: { gap: ESPACES.esp3 },
});
