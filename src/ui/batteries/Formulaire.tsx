import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, type ScrollView, StyleSheet, View } from 'react-native';

import type { LectureBatteries } from '@/donnees/depots/batteries';
import { verifierNumero } from '@/domaine/batteries/numeros';
import { BATTERIES_PAR_AJOUT_MAX } from '@/domaine/parametres';
import { ESPACES, MARGE_ECRAN } from '@/ui/theme';

import { useBrouillon } from '../brouillon';
import { Bouton } from '../composants/Bouton';
import { BoutonNavigation } from '../composants/BoutonNavigation';
import { Champ } from '../composants/Champ';
import { ChampDate } from '../composants/ChampDate';
import { Compteur } from '../composants/Compteur';
import { Dialogue } from '../composants/Dialogue';
import { Ecran } from '../composants/Ecran';
import { MessageChamp } from '../composants/MessageChamp';
import { RangFerme } from '../composants/RangFerme';
import { Texte } from '../composants/Texte';
import { formaterPrix, formaterUnite } from '../nombres';
import { numeroInsecable } from '../textes';
import { useRetourTelephone } from '../useRetourTelephone';
import { ChoixType } from './ChoixType';
import { controler, toutesLesBatteries, type Champ as NomChamp, type Controle, type Saisie } from './saisie';

interface Props {
  /** Saisie d'un formulaire ouvert sans rien toucher : la quitter ne demande rien. */
  depart: Saisie;
  /** Saisie retrouvée après une fermeture de l'appli. */
  brouillon?: Saisie;
  cleBrouillon: string;
  batteries: LectureBatteries;
  /** Batterie déjà enregistrée à modifier ; absente : un ajout, d'une ou de plusieurs batteries. */
  modifiee?: string;
  /** Batterie dont l'étiquette est déjà collée : une seule, à numéroter comme elle. */
  etiquette?: boolean;
  /** Enregistre et rend ce qu'il reste à faire ensuite ; une erreur garde la saisie. */
  onEnregistrer: (controle: Controle) => Promise<() => void>;
  onAbandon: () => void;
}

/** Lignes facultatives sous le type, dans l'ordre de l'écran. */
const FACULTATIFS: readonly NomChamp[] = ['nom', 'c', 'marque', 'achat', 'prix', 'poids'];
const UNITES = { s: 'S', capacite: 'mAh', prix: '€', poids: 'g' } as const;

/** Mêmes numéros, insécables. */
const lier = <V extends object>(valeurs: V) =>
  Object.fromEntries(Object.entries(valeurs).map(([cle, numero]) => [cle, numeroInsecable(String(numero))])) as V;

/** Ajout d'une batterie ou d'une série de batteries identiques, ou modification d'une seule (maquette 024 à 028, §3). */
export function Formulaire({ depart, brouillon, cleBrouillon, batteries, modifiee: batterieId, etiquette = false, onEnregistrer, onAbandon }: Props) {
  const { t } = useTranslation();
  const [saisie, setSaisie] = useState(brouillon ?? depart);
  const [ouverts, setOuverts] = useState<readonly NomChamp[]>([]);
  /** Dernier champ ouvert par un appui : le curseur y va. */
  const [touche, setTouche] = useState<NomChamp>();
  const [tentative, setTentative] = useState(false);
  const [echec, setEchec] = useState(false);
  const [question, setQuestion] = useState(false);
  const enCours = useRef(false);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef<Partial<Record<NomChamp, number>>>({});

  const modifiee = JSON.stringify(saisie) !== JSON.stringify(depart);
  const effacerBrouillon = useBrouillon(cleBrouillon, modifiee ? saisie : undefined, depart);

  const controle = controler(saisie, batteries, new Date());
  // Une date se choisit d'un coup : son message n'attend pas l'enregistrement.
  const erreurs = new Map(
    controle.erreurs.filter(({ champ }) => tentative || champ === 'achat').map(({ champ, texte }) => [champ, t(texte)]),
  );
  const serie = saisie.nombre > 1;
  const alerte = serie ? null : verifierNumero(saisie.numero, toutesLesBatteries(batteries), batterieId);
  const renumerotee = batterieId !== undefined && saisie.numero.trim() !== depart.numero.trim();
  const changer = (changement: Partial<Saisie>) => setSaisie({ ...saisie, ...changement });

  const annuler = () => {
    if (enCours.current) return; // l'enregistrement va fermer l'écran
    if (modifiee) setQuestion(true);
    else onAbandon();
  };
  useRetourTelephone(annuler);

  const enregistrer = async () => {
    if (enCours.current) return;
    const [premiere] = controle.erreurs;
    if (premiere) {
      setTentative(true);
      setOuverts([...ouverts, ...controle.erreurs.map(({ champ }) => champ)]);
      defilement.current?.scrollTo({ y: Math.max(0, (positions.current[premiere.champ] ?? 0) - MARGE_ECRAN) });
      AccessibilityInfo.announceForAccessibility(t(premiere.texte));
      return;
    }
    enCours.current = true;
    setEchec(false);
    try {
      const suite = await onEnregistrer(controle);
      effacerBrouillon();
      suite();
    } catch {
      setEchec(true);
      // Après une réussite, il reste vrai : l'écran suivant n'est pas encore dessiné.
      enCours.current = false;
    }
  };

  /** Garde sa place dans l'écran, pour y remonter en cas d'erreur. Enfant direct du formulaire. */
  const bloc = (nom: NomChamp, contenu: ReactNode, serre = false) => (
    <View key={nom} onLayout={({ nativeEvent }) => void (positions.current[nom] = nativeEvent.layout.y)} style={!serre && styles.bloc}>
      {contenu}
    </View>
  );

  /** Trait au-dessus d'une ligne repliée, sauf sous un champ ouvert : il a déjà son contour. */
  const filet = (nom: NomChamp) => {
    const precedente = FACULTATIFS[FACULTATIFS.indexOf(nom) - 1];
    // En série, le nom n'est pas affiché.
    return precedente === undefined || (serie && precedente === 'nom') || !ouverts.includes(precedente);
  };

  const texte = (nom: 's' | 'capacite' | 'nom' | 'c' | 'marque' | 'prix' | 'poids', libelle: string) => (
    <Champ
      libelle={libelle}
      numerique={nom !== 'nom' && nom !== 'marque'}
      unite={nom in UNITES ? UNITES[nom as keyof typeof UNITES] : undefined}
      valeur={saisie[nom]}
      onChangeValeur={(valeur) => changer({ [nom]: valeur })}
      erreur={erreurs.get(nom)}
      avertissement={controle.inhabituels.includes(nom) ? t('bat.ajout.valeur_inhabituelle') : undefined}
      actifAuDepart={touche === nom}
    />
  );
  /** Replié : « Ajouter », ou la valeur d'une saisie retrouvée. */
  const facultatif = (nom: 'nom' | 'c' | 'marque' | 'prix' | 'poids', libelle: string, valeur?: string) =>
    ouverts.includes(nom)
      ? bloc(nom, texte(nom, libelle))
      : bloc(
          nom,
          <RangFerme
            filet={filet(nom)}
            libelle={libelle}
            valeur={valeur ?? (saisie[nom].trim() || undefined)}
            onPress={() => {
              setOuverts([...ouverts, nom]);
              setTouche(nom);
            }}
          />,
          true,
        );

  const { prix_centimes, poids_g } = controle.modele;
  return (
    <Ecran
      sansOnglets
      refDefilement={defilement}
      retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={annuler} />}
      pied={
        <View style={styles.pied}>
          {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
          <Bouton
            texte={t('bat.ajout.enregistrer', { count: saisie.nombre, n: saisie.nombre })}
            onPress={() => void enregistrer()}
          />
        </View>
      }
    >
      <View>
        <Texte variante="titre" accessibilityRole="header">
          {t(batterieId === undefined ? 'bat.ajout.titre' : 'bat.fiche.caracteristiques')}
        </Texte>
        {brouillon && <Texte style={styles.note}>{t('perso.brouillon')}</Texte>}

        {batterieId === undefined && !etiquette && (
          <View style={styles.bloc}>
            <Compteur
              libelle={t('bat.ajout.nombre')}
              valeur={saisie.nombre}
              min={1}
              max={BATTERIES_PAR_AJOUT_MAX}
              onChange={(nombre) => changer({ nombre })}
              lectureMoins={t('bat.ajout.moins.a11y')}
              lecturePlus={t('bat.ajout.plus.a11y')}
            />
          </View>
        )}
        {bloc(
          'numero',
          serie ? (
            <Champ libelle={t('bat.ajout.prefixe')} valeur={saisie.debut} onChangeValeur={(debut) => changer({ debut })}>
              <Texte variante="petit" accessibilityLiveRegion="polite">
                {t('bat.ajout.apercu', { premier: numeroInsecable(controle.numeros[0]), dernier: numeroInsecable(controle.numeros.at(-1)!) })}
              </Texte>
            </Champ>
          ) : (
            <Champ
              libelle={t('bat.ajout.numero')}
              valeur={saisie.numero}
              onChangeValeur={(numero) => changer({ numero })}
              erreur={erreurs.get('numero')}
              aide={etiquette ? t('bat.ajout.numero_etiquette') : renumerotee ? t('bat.modifier.numero_aide') : undefined}
              avertissement={alerte ? t(alerte.cle, lier(alerte.valeurs)) : undefined}
            />
          ),
        )}
        {bloc('s', texte('s', t('cat.champ.s')))}
        {bloc('capacite', texte('capacite', t('cat.champ.capacite_mah')))}

        <Texte variante="titreSection" accessibilityRole="header" style={styles.section}>
          {t('perso.facultatif.titre')}
        </Texte>
        <ChoixType chimie={saisie.chimie} onChange={(chimie) => changer({ chimie })} />
        {!serie && facultatif('nom', t('perso.champ.nom'))}
        {serie && saisie.nom.trim() !== '' && (
          <Texte variante="petit" couleur="texte2" accessibilityLiveRegion="polite" style={styles.note}>
            {t('bat.ajout.nom_serie')}
          </Texte>
        )}
        {facultatif('c', t('cat.champ.c'))}
        {facultatif('marque', t('perso.champ.marque'))}
        {bloc(
          'achat',
          <ChampDate
            filet={filet('achat')}
            libelle={t('bat.ajout.achat')}
            effacer={t('bat.ajout.achat_effacer')}
            jour={saisie.achat}
            onChange={(achat) => changer({ achat })}
            erreur={erreurs.get('achat')}
          />,
          true,
        )}
        {facultatif('prix', t('bat.ajout.prix'), prix_centimes == null ? undefined : formaterPrix(prix_centimes))}
        {facultatif('poids', t('bat.ajout.poids'), poids_g == null ? undefined : formaterUnite(poids_g, 'g'))}
      </View>
      {question && (
        <Dialogue
          question={t('perso.abandon')}
          renoncer={{ texte: t('perso.abandon.non'), onPress: () => setQuestion(false) }}
          confirmer={{
            texte: t('perso.abandon.oui'),
            onPress: () => {
              setQuestion(false);
              effacerBrouillon();
              onAbandon();
            },
          }}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: ESPACES.esp3, marginBottom: ESPACES.esp2 },
  bloc: { paddingTop: ESPACES.esp5 },
  section: { marginTop: ESPACES.esp7, marginBottom: ESPACES.esp1 },
  pied: { gap: ESPACES.esp3 },
});
