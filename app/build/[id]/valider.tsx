import { Redirect, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View, type ScrollView, type Text } from 'react-native';

import { poidsTotal } from '@/domaine/calcul/poids';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { Role } from '@/donnees/types';
import { estVisible } from '@/fonctions';
import { copierPieces } from '@/quads';
import { validerBuild } from '@/quads/validation';
import { Compte } from '@/ui/builds/BlocComparaison';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienAlertes, lienBuild, lienChoisir } from '@/ui/builds/navigation';
import { ORDRE_ROLES, rolesAChoisir } from '@/ui/builds/roles';
import { texteRolesAChoisir } from '@/ui/builds/TexteAChoisir';
import { useBuild, useEcriture, useGestesBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Champ } from '@/ui/composants/Champ';
import { ChampDate } from '@/ui/composants/ChampDate';
import { Ecran } from '@/ui/composants/Ecran';
import { Groupe, SuiteGroupe } from '@/ui/composants/Groupe';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation, useDeclarerPied } from '@/ui/Confirmation';
import { ecrireJour } from '@/ui/nombres';
import { compterNiveaux } from '@/ui/quads/controles';
import { nomLibre } from '@/ui/quads/fiche';
import { estFuture } from '@/ui/quads/MenuQuad';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { PoidsSansBatterie } from '@/ui/quads/Totaux';
import { useDepart } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const listerQuads = async () => (await ouvrirDonnees()).quads.lister();

/** Valider un build en quad (CAL-7) : tout est déjà rempli, un seul appui suffit. Une alerte n'empêche jamais. */
export default function ValiderBuild() {
  const { t } = useTranslation();
  const { id } = useBuild();
  const retourner = useRetour(lienBuild(id));
  // Pour proposer un nom libre.
  const { depart, enErreur, relire } = useDepart(listerQuads);
  if (!estVisible('atelier')) return <Redirect href={lienBuild(id)} />;
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />;
  if (!depart) {
    return (
      <Ecran sansOnglets retour={retour}>
        {enErreur && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      </Ecran>
    );
  }
  return (
    <EcranBuild retour={retour}>
      {(ouvert) => <Contenu {...ouvert} nomPropose={nomLibre(t, ouvert.ligneBuild.nom, depart.lu)} retour={retour} />}
    </EcranBuild>
  );
}

interface Props extends BuildOuvert {
  nomPropose: string;
  retour: ReactNode;
}

function Contenu({ pret, nomPropose, retour }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const { id, toutRelire } = useBuild();
  const { echec, ecrire } = useEcriture();
  const encoreOuvert = useEncoreOuvert();
  const confirmer = useConfirmation();
  const declarerPied = useDeclarerPied();
  useEffect(() => () => declarerPied(0), [declarerPied]);
  const [nom, setNom] = useState(nomPropose);
  const [date, setDate] = useState(() => ecrireJour(new Date()));
  const [tentative, setTentative] = useState(false);

  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const titreARegler = useRef<ComponentRef<typeof Text>>(null);
  const hautChamps = useRef(0);
  const aMontrer = useRef(false);

  const copie = useMemo(() => copierPieces(pret), [pret]);
  const nomManquant = nom.trim() === '';

  /** Ramène à ce qui empêche de créer la fiche, à l'écran comme au lecteur d'écran. */
  const montrerARegler = () => {
    defilement.current?.scrollTo({ y: 0 });
    if (titreARegler.current) AccessibilityInfo.sendAccessibilityEvent(titreARegler.current, 'focus');
  };
  // Le bloc n'existe qu'une fois la relecture affichée.
  useEffect(() => {
    if (!aMontrer.current || copie.complet) return;
    aMontrer.current = false;
    montrerARegler();
  }, [copie]);
  const creer = () => {
    setTentative(true);
    if (!copie.complet) return montrerARegler();
    if (nomManquant || estFuture(date)) {
      defilement.current?.scrollTo({ y: hautChamps.current });
      AccessibilityInfo.announceForAccessibility(t(nomManquant ? 'quad.nom_manquant' : 'quad.date.future'));
      return;
    }
    let quadId: string | null = null;
    void ecrire(
      async () => {
        quadId = await validerBuild(await ouvrirDonnees(), id, { nom: nom.trim(), date_construction: date || null });
        // Une pièce a disparu, ou est devenue illisible, depuis l'affichage : la relecture la fait apparaître, à régler.
        if (quadId === null) {
          aMontrer.current = true;
          await toutRelire();
        }
      },
      () => {
        if (quadId === null) return false;
        confirmer(t('quad.cree'));
        if (!encoreOuvert()) return;
        // Le retour de la fiche mène à la liste des quads, pas à une seconde validation.
        router.dismissTo(LISTE_QUADS);
        router.push(lienQuad(quadId));
      },
    );
  };

  return (
    <Ecran
      sansOnglets
      retour={retour}
      refDefilement={defilement}
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      <View style={styles.entete}>
        <Texte variante="titre" accessibilityRole="header">
          {t('cal.bouton.valider_quad')}
        </Texte>
        <Texte couleur="texte2">{t('quad.valider.aide')}</Texte>
      </View>
      {!copie.complet && <PiecesARegler pret={pret} refTitre={titreARegler} />}
      <View
        style={styles.champs}
        onLayout={({ nativeEvent }) => {
          hautChamps.current = nativeEvent.layout.y;
        }}
      >
        <Champ
          libelle={t('quad.champ.nom')}
          valeur={nom}
          onChangeValeur={setNom}
          erreur={tentative && nomManquant ? t('quad.nom_manquant') : undefined}
        />
        <ChampDate
          libelle={t('quad.champ.date')}
          effacer={t('bat.ajout.achat_effacer')}
          jour={date}
          onChange={setDate}
          erreur={estFuture(date) ? t('quad.date.future') : undefined}
        />
      </View>
      <ResumeValidation pret={pret} />
      {/* La confirmation d'une pièce retirée se pose au-dessus, même s'il tient sur deux lignes. */}
      <View onLayout={({ nativeEvent }) => declarerPied(nativeEvent.layout.height + ESPACES.esp6 + ESPACES.esp1)}>
        <Bouton texte={t('quad.valider.creer')} onPress={creer} />
      </View>
    </Ecran>
  );
}

/** Pièces introuvables ou illisibles, toutes nommées. Leurs actions modifient le build, avec « Annuler ». */
function PiecesARegler({ pret, refTitre }: Pick<BuildOuvert, 'pret'> & { refTitre: Ref<ComponentRef<typeof Text>> }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useBuild();
  const { echec, ecrire } = useEcriture();
  const { retirer, direRetiree } = useGestesBuild();
  // Dans l'ordre du build.
  const aRegler = ORDRE_ROLES.flatMap((role) =>
    pret.lignes.flatMap(({ ligne, prete }) => (ligne.role === role && !prete ? [{ ligne, role }] : [])),
  );
  const nomDe = (role: Exclude<Role, 'divers'>) => t(`cal.role.${role}`);
  return (
    <Groupe>
      <View style={styles.bloc}>
        <Texte ref={refTitre} variante="titreSection" accessibilityRole="header">
          {t('quad.valider.introuvable.titre')}
        </Texte>
        <Texte>
          {t('quad.valider.introuvable', { count: aRegler.length, roles: aRegler.map(({ role }) => nomDe(role)).join(', ') })}
        </Texte>
      </View>
      {aRegler.map(({ ligne, role }) => (
        <SuiteGroupe key={ligne.id}>
          <Texte fort>{t(`build.role.${role}`)}</Texte>
          <View style={styles.liens}>
            <Lien
              bouton
              texte={t('build.choisir')}
              lecture={t('build.choisir.a11y', { role: nomDe(role) })}
              onPress={() => router.push(lienChoisir(id, role))}
            />
            <Lien
              bouton
              texte={t('quad.valider.introuvable.retirer')}
              lecture={t(`build.choix.retirer.${role}`)}
              onPress={() =>
                void ecrire(async () => {
                  await retirer(ligne);
                  // L'« Annuler » du haut ferme l'écran sans remettre la pièce : celui-ci doit lui survivre.
                  direRetiree(ligne, { resteEnQuittant: true });
                })
              }
            />
          </View>
        </SuiteGroupe>
      ))}
      {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
    </Groupe>
  );
}

/** Ce que la fiche ne montrera plus : pièces à choisir et contrôles, avec le poids. */
function ResumeValidation({ pret }: Pick<BuildOuvert, 'pret'>) {
  const { t } = useTranslation();
  const router = useRouter();
  const poids = useMemo(() => poidsTotal(pret.build), [pret]);
  const niveaux = useMemo(() => compterNiveaux(pret), [pret]);
  // Une pièce introuvable est déjà nommée au-dessus, et la fiche ne se crée pas sans elle.
  const aChoisir = rolesAChoisir(pret).filter((role) => !pret.introuvables.includes(role));
  const alerte = niveaux.some(({ niveau }) => niveau === 'rouge' || niveau === 'orange');
  const nonVerifie = niveaux.some(({ niveau }) => niveau === 'non_verifie');
  return (
    <Groupe>
      {pret.lignes.length === 0 ? (
        <Texte fort>{t('quad.valider.vide')}</Texte>
      ) : (
        // Les pièces à choisir ont leur ligne juste dessous.
        <PoidsSansBatterie poids={poids} manques={poids.sansBatterie.manquants.filter(({ donnee }) => donnee !== 'piece')} />
      )}
      {(aChoisir.length > 0 || pret.introuvables.length === 0) && (
        <SuiteGroupe>
          <Texte fort>{texteRolesAChoisir(aChoisir, t)}</Texte>
          {aChoisir.length > 0 && (
            <Texte variante="petit" couleur="texte2">
              {t('quad.valider.incomplet')}
            </Texte>
          )}
        </SuiteGroupe>
      )}
      {niveaux.length > 0 && (
        <SuiteGroupe>
          <View style={styles.bloc}>
            {niveaux.map(({ niveau, nombre }) => (
              <Compte key={niveau} niveau={niveau} texte={t(`cal.resume.${niveau}`, { count: nombre })} />
            ))}
            {(alerte || nonVerifie) && <Texte>{t(alerte ? 'quad.valider.alertes' : 'quad.valider.non_verifie')}</Texte>}
          </View>
          {(alerte || nonVerifie) && (
            <Lien
              bouton
              texte={t(alerte ? 'quad.valider.voir_alertes' : 'quad.valider.voir_controles')}
              onPress={() => router.push(lienAlertes(pret.build.id))}
            />
          )}
        </SuiteGroupe>
      )}
    </Groupe>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp2 },
  champs: { gap: ESPACES.esp3 },
  bloc: { gap: ESPACES.esp2 },
  liens: { flexDirection: 'row', flexWrap: 'wrap', columnGap: ESPACES.esp6 },
});
