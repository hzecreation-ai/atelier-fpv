import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, BackHandler, type ScrollView, StyleSheet, View } from 'react-native';

import type { PiecePrete, Pieces } from '@/pieces';
import { ESPACES, MARGE_ECRAN } from '@/ui/theme';

import { useBrouillon } from '../brouillon';
import { lireValeur, type Caracteristique } from '../catalogue/caracteristiques';
import { Bouton } from '../composants/Bouton';
import { BoutonNavigation } from '../composants/BoutonNavigation';
import { Champ } from '../composants/Champ';
import { Dialogue } from '../composants/Dialogue';
import { Ecran } from '../composants/Ecran';
import { Lien } from '../composants/Lien';
import { LigneCase } from '../composants/Ligne';
import { MessageChamp } from '../composants/MessageChamp';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { ecrireSaisie, formaterPrix, formaterUnite, insecable } from '../nombres';
import { ChoixCategorie } from './ChoixCategorie';
import { libellePoids, libellePrix, parUnite } from './libelles';
import {
  changerCategorie,
  changerLigne,
  changerRole,
  controler,
  lignesDe,
  lireLigne,
  nomDejaPris,
  ROLES_INTEGRABLES,
  textesDe,
  type Controle,
  type Saisie,
} from './saisie';
import { SaisieLigne } from './SaisieLigne';

interface Props {
  /** Saisie d'un formulaire ouvert sans rien toucher : la quitter ne demande rien. */
  depart: Saisie;
  /** Saisie retrouvée après une fermeture de l'appli. */
  brouillon?: Saisie;
  cleBrouillon: string;
  pieces: Pieces;
  /** Pièce modifiée ou corrigée ; absente pour un ajout. */
  prete?: PiecePrete;
  /** Builds qui utilisent la pièce ; absent tant qu'il n'est pas connu. */
  builds?: number;
  /** Le curseur attend dans le poids : le reste est déjà rempli. */
  poidsActif?: boolean;
  /** Enregistre et rend ce qu'il reste à faire ensuite (ouvrir la fiche…) ; une erreur garde la saisie. */
  onEnregistrer: (saisie: Saisie, controle: Controle) => Promise<() => void>;
  onAbandon: () => void;
}

/** Ajout, modification ou correction d'une pièce : même formulaire (maquette 013 à 015, §3). */
export function Formulaire(props: Props) {
  const { depart, brouillon, cleBrouillon, pieces, prete, builds, poidsActif = false, onEnregistrer, onAbandon } = props;
  const { t } = useTranslation();
  const corrigee = prete?.catalogue;
  const [saisie, setSaisie] = useState(brouillon ?? depart);
  const [ouvertes, setOuvertes] = useState<readonly string[]>(() =>
    // Une saisie retrouvée peut être illisible : son champ s'ouvre, elle ne se résume pas.
    controler(saisie, corrigee).erreurs.map(({ champ }) => champ),
  );
  /** Dernière ligne ouverte par un appui : le curseur y va. */
  const [touchee, setTouchee] = useState<string>();
  const [tentative, setTentative] = useState(false);
  const [echec, setEchec] = useState(false);
  const [question, setQuestion] = useState(false);
  const enCours = useRef(false);
  const defilement = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef<Record<string, number>>({});

  const modifiee = JSON.stringify(saisie) !== JSON.stringify(depart);
  const effacerBrouillon = useBrouillon(cleBrouillon, modifiee ? saisie : undefined, depart);

  const { categorie, roles } = saisie;
  const controle = controler(saisie, corrigee);
  const erreurs = new Map(tentative ? controle.erreurs.map(({ champ, texte }) => [champ, t(texte)]) : []);
  const douteuse = t('perso.valeur.douteuse');

  const annuler = () => {
    if (enCours.current) return; // l'enregistrement va fermer l'écran
    if (modifiee) setQuestion(true);
    else onAbandon();
  };
  useEffect(() => {
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      annuler();
      return true;
    });
    return () => ecoute.remove();
  });

  const enregistrer = async () => {
    if (enCours.current) return;
    const [premiere] = controle.erreurs;
    if (premiere) {
      setTentative(true);
      setOuvertes([...ouvertes, ...controle.erreurs.map(({ champ }) => champ)]);
      defilement.current?.scrollTo({ y: Math.max(0, (positions.current[premiere.champ] ?? 0) - MARGE_ECRAN) });
      AccessibilityInfo.announceForAccessibility(t(premiere.texte));
      return;
    }
    enCours.current = true;
    setEchec(false);
    try {
      const suite = await onEnregistrer(saisie, controle);
      effacerBrouillon();
      suite();
    } catch {
      setEchec(true);
      // Après une réussite, il reste vrai : l'écran suivant n'est pas encore dessiné.
      enCours.current = false;
    }
  };

  const ouvrir = (cle: string) => {
    setOuvertes([...ouvertes, cle]);
    setTouchee(cle);
  };
  /** Garde sa place dans l'écran, pour y remonter en cas d'erreur. Enfant direct du formulaire. */
  const bloc = (cle: string, contenu: ReactNode, serre = false) => (
    <View key={cle} onLayout={({ nativeEvent }) => (positions.current[cle] = nativeEvent.layout.y)} style={!serre && styles.bloc}>
      {contenu}
    </View>
  );

  /** Trait entre deux lignes repliées seulement : un champ ouvert a déjà son contour. */
  const cles = [...lignesDe(saisie).map(({ libelle }) => libelle as string), 'marque', 'prix'];
  const apresLigne = (cle: string) => {
    const precedente = cles[cles.indexOf(cle) - 1];
    return precedente !== undefined && !ouvertes.includes(precedente);
  };

  /** Marque ou prix : « Ajouter », puis le champ. */
  const facultatif = (cle: 'marque' | 'prix', libelle: string, valeur: string | undefined, champ: (actif: boolean) => ReactNode) =>
    ouvertes.includes(cle)
      ? bloc(cle, champ(touchee === cle))
      : bloc(cle, <RangFerme filet={apresLigne(cle)} libelle={libelle} valeur={valeur} onPress={() => ouvrir(cle)} />, true);

  const libPrix = t(libellePrix(categorie));
  const champPrix = (actif: boolean) => (
    <Champ
      numerique
      libelle={libPrix}
      unite={EURO}
      valeur={saisie.prix}
      onChangeValeur={(prix) => setSaisie({ ...saisie, prix })}
      erreur={erreurs.get('prix')}
      aide={parUnite(categorie) ? t('perso.champ.prix.aide_lot') : undefined}
      actifAuDepart={actif}
    />
  );
  const poidsCorrige = corrigee !== undefined && saisie.poids.trim() !== '' && controle.poids_g !== corrigee.poids_g;
  const rolesPossibles = !corrigee && categorie ? ROLES_INTEGRABLES[categorie] : undefined;

  return (
    <Ecran
      sansOnglets
      refDefilement={defilement}
      retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={annuler} />}
    >
      <View>
        {corrigee ? (
          <View style={styles.entete}>
            <Texte variante="titreSection">{t('perso.corriger.titre')}</Texte>
            <Texte variante="titre" accessibilityRole="header">
              {corrigee.nom}
            </Texte>
            <Texte variante="petit" couleur="texte2" style={styles.aide}>
              {t('perso.corriger.aide')}
            </Texte>
          </View>
        ) : (
          <Texte variante="titre" accessibilityRole="header">
            {t(prete ? 'perso.modifier' : 'perso.ajouter')}
          </Texte>
        )}
        {prete?.caracteristiquesRefusees && (
          <View style={styles.note}>
            <MessageChamp avertissement texte={t('perso.correction_ignoree.aide')} />
          </View>
        )}
        {brouillon && <Texte style={styles.note}>{t('perso.brouillon')}</Texte>}

        {!corrigee && (
          <>
            {/* Changer la catégorie d'une pièce déjà posée la rendrait introuvable dans son build. */}
            {prete && builds !== 0
              ? bloc(
                  'categorie',
                  <>
                    <RangFerme libelle={t('perso.champ.categorie')} valeur={categorie ? t(`cat.categorie.${categorie}`) : undefined} />
                    {builds !== undefined && (
                      <Texte variante="petit" couleur="texte2">
                        {t('perso.categorie.bloquee')}
                      </Texte>
                    )}
                  </>,
                )
              : bloc(
                  'categorie',
                  <ChoixCategorie
                    categorie={categorie}
                    onChange={(choix) => {
                      setSaisie(changerCategorie(saisie, choix));
                      if (choix !== categorie) setOuvertes([]);
                    }}
                    erreur={erreurs.get('categorie')}
                  />,
                )}
            {bloc(
              'nom',
              <Champ
                libelle={t('perso.champ.nom')}
                valeur={saisie.nom}
                onChangeValeur={(nom) => setSaisie({ ...saisie, nom })}
                erreur={erreurs.get('nom')}
                avertissement={nomDejaPris(pieces, saisie, prete?.piece.id) ? t('perso.nom.existe') : undefined}
              />,
            )}
          </>
        )}
        {bloc(
          'poids',
          <Champ
            numerique
            libelle={t(libellePoids(categorie))}
            unite={GRAMME}
            valeur={saisie.poids}
            onChangeValeur={(poids) => setSaisie({ ...saisie, poids })}
            erreur={erreurs.get('poids')}
            avertissement={controle.poidsDouteux ? douteuse : undefined}
            actifAuDepart={poidsActif}
          >
            {poidsCorrige && (
              <ValeurOrigine
                libelle={t(libellePoids(categorie))}
                valeur={formaterUnite(corrigee.poids_g, 'g')}
                onRetablir={() => setSaisie({ ...saisie, poids: ecrireSaisie(corrigee.poids_g) })}
              />
            )}
          </Champ>,
        )}
        {corrigee && bloc('prix', champPrix(false))}

        {rolesPossibles && (
          <View>
            <Texte variante="titreSection" accessibilityRole="header" style={styles.section}>
              {t('perso.integre.titre')}
            </Texte>
            {rolesPossibles.map((role, index) => (
              <LigneCase
                key={role}
                libelle={t(`cat.type.${role}`)}
                filet={index > 0}
                cochee={roles.includes(role)}
                onChange={(coche) => setSaisie(changerRole(saisie, role, coche))}
              />
            ))}
          </View>
        )}

        {(!corrigee || lignesDe(saisie).length > 0) && (
          <Texte variante="titreSection" accessibilityRole="header" style={styles.section}>
            {t(corrigee ? 'perso.corriger.autres' : 'perso.facultatif.titre')}
          </Texte>
        )}
        {!corrigee && (
          <Texte variante="petit" couleur="texte2">
            {t('perso.facultatif.aide')}
          </Texte>
        )}
        {lignesDe(saisie).map((ligne) => {
          const cle = ligne.libelle;
          const lue = lireLigne(saisie, ligne, corrigee);
          const changer = (textes: string[]) => setSaisie(changerLigne(saisie, cle, textes));
          const estCase = ligne.saisie.type === 'case'; // toujours visible : la déplier ferait un appui de trop
          const origine = corrigee && lue.corrigee && (
            <ValeurOrigine
              libelle={t(cle)}
              valeur={lireValeur(ligne, corrigee.caracteristiques, t) ?? t('commun.donnee_manquante')}
              onRetablir={() => changer(textesDe(ligne, corrigee.caracteristiques))}
            />
          );
          if (!estCase && !ouvertes.includes(cle)) {
            const valeur = lireValeur(ligne, lue.valeurs ?? {}, t);
            const discret = corrigee !== undefined;
            return bloc(
              cle,
              <>
                <RangFerme filet={apresLigne(cle)} discret={discret} libelle={t(cle)} valeur={valeur} onPress={() => ouvrir(cle)} />
                {origine}
              </>,
              true,
            );
          }
          return bloc(
            cle,
            <ChampLigne
              ligne={ligne}
              valeurs={saisie.lignes[cle] ?? []}
              onChange={changer}
              erreur={erreurs.get(cle)}
              avertissement={lue.douteuse ? douteuse : undefined}
              actifAuDepart={touchee === cle}
              filet={apresLigne(cle)}
              origine={origine}
            />,
            estCase,
          );
        })}
        {!corrigee &&
          facultatif('marque', t('perso.champ.marque'), saisie.marque.trim() || undefined, (actif) => (
            <Champ
              libelle={t('perso.champ.marque')}
              valeur={saisie.marque}
              onChangeValeur={(marque) => setSaisie({ ...saisie, marque })}
              actifAuDepart={actif}
            />
          ))}
        {!corrigee &&
          facultatif(
            'prix',
            libPrix,
            controle.prix_centimes === undefined ? saisie.prix.trim() || undefined : formaterPrix(controle.prix_centimes),
            champPrix,
          )}

        <View style={styles.fin}>
          {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
          <Bouton
            texte={t(corrigee ? 'perso.corriger.enregistrer' : 'perso.enregistrer')}
            onPress={() => void enregistrer()}
          />
          {builds !== undefined && builds > 0 && (
            <Texte variante="petit" couleur="texte2">
              {insecable(t('perso.corriger.effet', { count: builds }))}
            </Texte>
          )}
        </View>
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

const GRAMME = 'g';
const EURO = '€';

interface PropsRangFerme {
  libelle: string;
  /** Absente : « Ajouter ». */
  valeur?: string;
  filet?: boolean;
  /** Libellé en second plan : la valeur compte plus que lui. */
  discret?: boolean;
  onPress?: () => void;
}

/** Ligne facultative repliée : un appui ouvre son champ sur place. */
function RangFerme({ libelle, valeur, filet, discret = false, onPress }: PropsRangFerme) {
  const { t } = useTranslation();
  return (
    <Rang
      filet={filet}
      lecture={`${libelle}, ${valeur ?? t('commun.ajouter')}`}
      onPress={onPress}
      gauche={<Texte couleur={discret ? 'texte2' : 'texte'}>{libelle}</Texte>}
      droite={
        valeur === undefined ? (
          <Texte fort couleur="accent">
            {t('commun.ajouter')}
          </Texte>
        ) : (
          <Texte>{valeur}</Texte>
        )
      }
    />
  );
}

/** Sous une valeur corrigée : celle du catalogue, et le moyen d'y revenir. */
function ValeurOrigine({ libelle, valeur, onRetablir }: { libelle: string; valeur: string; onRetablir: () => void }) {
  const { t } = useTranslation();
  const retablir = t('perso.corriger.retablir');
  return (
    <View style={styles.origine}>
      <Texte variante="petit" couleur="texte2" style={styles.valeurOrigine}>
        {t('perso.corriger.origine', { valeur })}
      </Texte>
      <Lien bouton petit texte={retablir} lecture={`${retablir}, ${libelle}`} onPress={onRetablir} />
    </View>
  );
}

interface PropsChampLigne {
  ligne: Caracteristique;
  valeurs: readonly string[];
  onChange: (textes: string[]) => void;
  erreur?: string;
  avertissement?: string;
  actifAuDepart: boolean;
  filet: boolean;
  origine: ReactNode;
}

/** Caractéristique dépliée : ses champs, la valeur du catalogue, l'aide et un seul message. */
function ChampLigne({ ligne, valeurs, onChange, erreur, avertissement, actifAuDepart, filet, origine }: PropsChampLigne) {
  const { t } = useTranslation();
  const message = erreur ?? avertissement;
  return (
    <View style={[styles.champLigne, ligne.saisie.type === 'case' && styles.champCase]}>
      <SaisieLigne
        ligne={ligne}
        valeurs={valeurs}
        onChange={onChange}
        enErreur={erreur !== undefined}
        actifAuDepart={actifAuDepart}
        filet={filet}
      />
      {origine}
      {ligne.aide && (
        <Texte variante="petit" couleur="texte2">
          {t(ligne.aide)}
        </Texte>
      )}
      {message !== undefined && <MessageChamp avertissement={erreur === undefined} texte={message} />}
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp1 },
  aide: { marginTop: ESPACES.esp1 },
  note: { marginTop: ESPACES.esp3 },
  bloc: { paddingTop: ESPACES.esp5 },
  section: { marginTop: ESPACES.esp7, marginBottom: ESPACES.esp1 },
  origine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: ESPACES.esp3,
  },
  valeurOrigine: { flexShrink: 1 },
  champLigne: { gap: ESPACES.esp2 },
  /** La ligne suivante a son trait : l'aide ne le touche pas. */
  champCase: { gap: ESPACES.esp1, paddingBottom: ESPACES.esp3 },
  fin: { gap: ESPACES.esp3, marginTop: ESPACES.esp6 },
});
