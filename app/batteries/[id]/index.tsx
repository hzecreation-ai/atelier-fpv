import { Redirect, Stack, useIsFocused, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler, type ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { couperAuMilieu, estCoupe } from '@/qr/numero';
import { BlocCycles } from '@/ui/batteries/BlocCycles';
import { BlocEtat } from '@/ui/batteries/BlocEtat';
import { BoutonCharge } from '@/ui/batteries/BoutonCharge';
import { ecrireCaracteristiques, lireCaracteristiques } from '@/ui/batteries/caracteristiques';
import { enregistrerEtat, suivreRappels } from '@/ui/batteries/enregistrerEtat';
import { LigneResistance } from '@/ui/batteries/LigneResistance';
import { LignesFacultatives, type PoigneeFacultatives } from '@/ui/batteries/LignesFacultatives';
import { MenuBatterie } from '@/ui/batteries/MenuBatterie';
import { lienEtat, lienModifierBatterie, lienPlanche, lienResistance, LISTE_BATTERIES, SCANNER } from '@/ui/batteries/navigation';
import { useAnnonceScan } from '@/ui/batteries/useAnnonceScan';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { useCycles } from '@/ui/batteries/useCycles';
import { useSecondeSansEffet } from '@/ui/batteries/useSecondeSansEffet';
import { useTexteRetour } from '@/ui/batteries/useTexteRetour';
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
import { useEchecEnPlace } from '@/ui/rappels/useEchecEnPlace';
import { numeroInsecable } from '@/ui/textes';
import { agrandissementMax, ESPACES, MARGE_ECRAN, POLICE_AGRANDIE, TYPOGRAPHIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une batterie (BAT-3, BAT-4), ouverte par la liste ou par le scanner. */
export default function FicheBatterie() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const retourner = useRetour(LISTE_BATTERIES);
  const texteRetour = useTexteRetour();
  const encoreOuvert = useEncoreOuvert();
  const { echec, ecrire } = useEcriture();
  const [tentee, setTentee] = useState<'suppression' | 'retrait'>();
  const facultatives = useRef<PoigneeFacultatives>(null);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const { ecrireSiStable, suspendre } = useSecondeSansEffet(batterie, ecrire);
  const { note, ajouter, retirer: retirerCycle } = useCycles({ batterieId: id, ecrire: ecrireSiStable, recharger, suspendre, facultatives });
  const agrandie = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const proposable = batterie?.etat === 'bonne' || batterie?.etat === 'a_surveiller';
  /** Cycle dont la saisie est close : la batterie a été écartée depuis. */
  const [close, setClose] = useState<string>();
  const enSaisie = note !== undefined && proposable && note.id !== close;
  const auPremierPlan = useIsFocused();

  /** Dernière saisie, gardée quand ses lignes disparaissent avec le nouvel état. */
  const derniereSaisie = useRef<PoigneeFacultatives>(null);
  const suivreSaisie = useCallback((poignee: PoigneeFacultatives | null) => {
    facultatives.current = poignee;
    if (poignee) derniereSaisie.current = poignee;
  }, []);
  // Devenue « Gonflée » ou « Retirée », d'ici ou de l'écran « État » : la page dit ce que le cycle a perdu. Pas de
  // bandeau, il cacherait la consigne de sécurité.
  const [perte, setPerte] = useState<{ cycleId: string; texte: string }>();
  const ecartee = batterie !== undefined && !proposable;
  if (perte && proposable) setPerte(undefined);
  useEffect(() => {
    if (!ecartee) return;
    const saisie = derniereSaisie.current;
    derniereSaisie.current = null;
    // Sans `note` : le cycle a été retiré, ses valeurs avec lui.
    if (!note || !saisie) return;
    void saisie.enregistrer().then((issue) => {
      setClose(note.id);
      if (issue === 'fait') return;
      const cle = issue === 'refusee' ? 'bat.fiche.valeur_refusee_perdue' : 'bat.fiche.valeurs_non_enregistrees';
      setPerte({ cycleId: note.id, texte: t(cle, { n: note.n }) });
    });
  }, [note, ecartee, t]);
  // Le bloc de sécurité vient d'apparaître en tête : une fiche défilée jusqu'à la saisie le laisserait hors de l'écran.
  useEffect(() => {
    if (ecartee) defilement.current?.scrollTo({ y: 0, animated: false });
  }, [ecartee]);

  /**
   * Ce qui est tapé est enregistré avant de partir ; une valeur refusée garde la fiche ouverte.
   * `toujours` : pour « État », rien ne doit retarder le moment de noter une batterie gonflée. La saisie reste ici.
   */
  const enDepart = useRef(false);
  const quitter = (partir: () => void, toujours = false) => {
    if (!facultatives.current) return partir();
    if (enDepart.current) return;
    enDepart.current = true;
    const { enregistrer, terminer } = facultatives.current;
    void (toujours ? enregistrer() : terminer()).then((issue) => {
      enDepart.current = false;
      if ((toujours || issue === 'fait') && encoreOuvert()) partir();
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
        suivreRappels('page_fermee');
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
      ? t('bat.etat.echec', { numero: numeroInsecable(numero), etat: t(`bat.etat.${etat}`) })
      : t('bat.supprimer.echec', { numero: numeroInsecable(numero) });

  return (
    <Ecran
      sansOnglets
      refDefilement={defilement}
      retour={<BoutonNavigation icone="chevron-left" texte={texteRetour} iconeSeule={agrandie} onPress={() => quitter(retourner)} />}
      action={
        batterie && (
          <View style={styles.actions}>
            <BoutonMode />
            <MenuBatterie
              batterie={batterie}
              onImprimer={proposable ? () => quitter(() => router.navigate(lienPlanche([id]))) : undefined}
              onModifier={() => quitter(() => router.navigate(lienModifierBatterie(id)))}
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
          // Cycle retiré, ou autre vol noté : elle ne le concerne plus.
          perte={perte?.cycleId === note?.id ? perte?.texte : undefined}
          onAjouterCycle={() => ajouter(batterie)}
          onRetirerCycle={retirerCycle}
          onOuvrirEtat={() => quitter(() => router.navigate(lienEtat(id)), true)}
          onOuvrirResistance={() => quitter(() => router.navigate(lienResistance(id)))}
          onModifier={() => quitter(() => router.navigate(lienModifierBatterie(id)))}
          boutonCharge={<BoutonCharge batterie={batterie} ecrire={ecrireSiStable} recharger={recharger} />}
        >
          {enSaisie && (
            <LignesFacultatives
              key={note.id}
              ref={suivreSaisie}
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
  /** Valeurs du dernier cycle non enregistrées, quand la batterie a été écartée. */
  perte?: string;
  onAjouterCycle: () => void;
  onRetirerCycle: () => void;
  onOuvrirEtat: () => void;
  onOuvrirResistance: () => void;
  onModifier: () => void;
  /** Bonne ou à surveiller seulement. */
  boutonCharge: ReactNode;
  /** Lignes facultatives du cycle qui vient d'être noté. */
  children: ReactNode;
}

function Contenu({
  batterie,
  maintenant,
  perte,
  onAjouterCycle,
  onRetirerCycle,
  onOuvrirEtat,
  onOuvrirResistance,
  onModifier,
  boutonCharge,
  children,
}: PropsContenu) {
  const { t } = useTranslation();
  const cible = useAnnonceScan(batterie, maintenant);
  const { width, fontScale } = useWindowDimensions();
  const agrandie = fontScale >= POLICE_AGRANDIE;
  const { numero, nom, etat, chimie } = batterie;
  const charge = dureeDeCharge(batterie.chargee_depuis, maintenant, fuseauDuTelephone);
  const aEcarter = etat === 'gonflee' || etat === 'retiree';
  const echecRappels = useEchecEnPlace('page', [etat]);
  const type = chimie ? [t(`bat.chimie.${chimie}`)] : [];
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
  // Elle parle de stockage : jamais pour une gonflée ni une retirée.
  const aideDate = charge?.jours === null && !aEcarter && <Texte>{t('bat.fiche.charge_sans_date.aide')}</Texte>;
  // Un numéro sur plusieurs lignes le repousserait aussi. Gonflée ou retirée : entier, aucun doute sur laquelle.
  const agrandissement = Math.min(fontScale, agrandissementMax('titre', fontScale) ?? fontScale);
  const place = (width - 2 * MARGE_ECRAN) / (TYPOGRAPHIE.titre.fontSize * agrandissement);
  const coupe = dessous && estCoupe(numero, place);
  return (
    <>
      {/* Avant le numéro, à l'écran comme au lecteur d'écran. */}
      {etat === 'gonflee' && (
        <BlocEtat refTitre={cible} etat={etat} texte={t('bat.scan.gonflee.resume')}>
          <Lien surPlein texte={t('bat.scan.gonflee.lien')} onPress={onOuvrirEtat} />
        </BlocEtat>
      )}
      {etat === 'retiree' && <BlocEtat refTitre={cible} etat={etat} texte={t('bat.scan.retiree.resume')} />}
      {echecRappels && <Texte>{t('bat.rappel.erreur_ecartee')}</Texte>}
      {perte !== undefined && <Texte>{perte}</Texte>}
      <View style={styles.entete}>
        <View style={[styles.identite, agrandie && styles.empile]}>
          <View style={!agrandie && styles.noms}>
            <Texte
              variante="titre"
              accessibilityRole="header"
              accessibilityLabel={numero}
              {...(dessous && { numberOfLines: 1, ellipsizeMode: 'middle' })}
            >
              {coupe ? couperAuMilieu(numero, place) : numeroInsecable(numero)}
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
        {!dessous && aideDate}
      </View>
      <BlocCycles refAjouter={cible} batterie={batterie} maintenant={maintenant} onAjouter={onAjouterCycle} onRetirer={onRetirerCycle}>
        {!aEcarter && boutonCharge}
      </BlocCycles>
      {dessous && aideDate}
      {dessous && (
        <View>
          {coupe && (
            // Déjà lu en entier en haut par le lecteur d'écran.
            <Texte fort importantForAccessibility="no" accessibilityElementsHidden>
              {numeroInsecable(numero)}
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
        <Ligne libelle={t('bat.etat.titre')} valeur={t(`bat.etat.${etat}`)} onPress={onOuvrirEtat} />
        <LigneResistance batterieId={batterie.id} onPress={onOuvrirResistance} />
        <Ligne filet libelle={t('bat.fiche.caracteristiques')} onPress={onModifier} />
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
