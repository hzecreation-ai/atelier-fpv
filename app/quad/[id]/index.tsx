import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { demonter } from '@/quads/changements';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture, PasAJour } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Champ } from '@/ui/composants/Champ';
import { Ecran } from '@/ui/composants/Ecran';
import { Groupe, SuiteGroupe } from '@/ui/composants/Groupe';
import { Lien } from '@/ui/composants/Lien';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { useConfirmation } from '@/ui/Confirmation';
import { lireDateEnBase } from '@/ui/nombres';
import { preparerFiche, texteConstruit } from '@/ui/quads/fiche';
import { ListeMontee } from '@/ui/quads/ListeMontee';
import { MenuQuad } from '@/ui/quads/MenuQuad';
import { lienNotes, LISTE_QUADS } from '@/ui/quads/navigation';
import { PhotoQuad } from '@/ui/quads/PhotoQuad';
import { PoidsQuad } from '@/ui/quads/PoidsQuad';
import { lireFiche, modifierQuad, supprimerQuad, type FicheLue } from '@/ui/quads/quads';
import { SectionBatteries } from '@/ui/quads/SectionBatteries';
import { SectionHistorique } from '@/ui/quads/SectionHistorique';
import { PoidsAvecBatterie, PrixPieces } from '@/ui/quads/Totaux';
import { useDireChangement } from '@/ui/quads/useGestesQuad';
import { useLecture } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'un quad (QUAD-1) : ses propres copies des pièces. Ni poussée/poids, ni temps de vol ; seule alerte : le nombre d'éléments de ses batteries. */
export default function FicheQuad() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(LISTE_QUADS);
  const { etat, perime, relire } = useLecture(useCallback(() => lireFiche(id), [id]));
  const retour = <BoutonNavigation icone="chevron-left" texte={t('atelier.liste.titre')} onPress={retourner} />;
  if (typeof etat !== 'object') {
    return (
      <Ecran sansOnglets retour={retour}>
        {etat === 'erreur' && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
      </Ecran>
    );
  }
  // Supprimé, ou lien périmé.
  if (!etat.lu) return <Redirect href={LISTE_QUADS} />;
  return <Contenu {...etat.lu} perime={perime} retour={retour} relire={relire} />;
}

interface Props extends FicheLue {
  /** La dernière relecture a échoué. */
  perime: boolean;
  retour: ReactNode;
  relire: () => Promise<void>;
}

function Contenu({ quad, lecture, peseeAVerifier, historique, batteries, perime, retour, relire }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const encoreOuvert = useEncoreOuvert();
  const { echec, ecrire } = useEcriture();
  const dire = useDireChangement();
  /** Dernière écriture tentée : son échec a son propre texte. */
  const [geste, setGeste] = useState<'renommer' | 'supprimer' | 'retirer'>();
  /** Nom en cours de saisie. */
  const [saisieNom, setSaisieNom] = useState<string>();
  const { id, nom, notes } = quad;
  const { pieces, illisibles, totaux } = useMemo(() => preparerFiche(quad, lecture), [quad, lecture]);
  /** Vrai une fois la fiche effacée : il n'y a plus de nom à garder. */
  const effacee = useRef(Promise.resolve(false));
  useGarderNom(id, nom, saisieNom, effacee);

  const finirNom = () => {
    const choisi = saisieNom?.trim();
    if (!choisi) return; // le champ reste, avec son message
    if (choisi === nom) return setSaisieNom(undefined);
    setGeste('renommer');
    void ecrire(async () => {
      await modifierQuad(id, { nom: choisi });
      await relire();
      setSaisieNom(undefined);
    });
  };
  const changerDate = async (jour: string) => {
    try {
      await modifierQuad(id, { date_construction: jour || null });
      return true;
    } catch {
      return false;
    }
  };
  const supprimer = () => {
    setGeste('supprimer');
    void ecrire(
      async () => {
        const suppression = supprimerQuad(id);
        effacee.current = suppression.then(
          () => true,
          () => false,
        );
        await suppression;
      },
      () => {
        if (encoreOuvert()) router.dismissTo(LISTE_QUADS);
      },
    );
  };

  return (
    <Ecran
      sansOnglets
      retour={retour}
      action={
        <MenuQuad
          nom={nom}
          date={lireDateEnBase(quad.date_construction ?? '') ?? ''}
          onRenommer={() => setSaisieNom(nom)}
          onChangerDate={changerDate}
          onSupprimer={supprimer}
        />
      }
      pied={
        echec || perime ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={geste === 'supprimer' ? t('quad.supprimer.echec', { nom }) : t('commun.erreur_enregistrement')} />}
            {perime && <PasAJour onReessayer={() => void relire()} />}
          </View>
        ) : undefined
      }
    >
      <PhotoQuad quad={quad}>
        {saisieNom === undefined ? (
          <Texte variante="titre" accessibilityRole="header">
            {nom}
          </Texte>
        ) : (
          <Champ
            libelle={t('quad.champ.nom')}
            valeur={saisieNom}
            onChangeValeur={setSaisieNom}
            onFinSaisie={finirNom}
            erreur={saisieNom.trim() === '' ? t('quad.nom_manquant') : undefined}
            actifAuDepart
          />
        )}
        <Texte couleur="texte2">{texteConstruit(t, quad)}</Texte>
      </PhotoQuad>
      <Groupe>
        <PoidsQuad quad={quad} poids={totaux?.poids} aVerifier={peseeAVerifier} />
        <SuiteGroupe>
          <PoidsAvecBatterie poids={totaux?.poids} />
        </SuiteGroupe>
        <SuiteGroupe>
          <PrixPieces prix={totaux?.prix} />
        </SuiteGroupe>
      </Groupe>
      <View>
        <TitreSection texte={t('quad.pieces.titre')} />
        <Texte couleur="texte2" style={styles.note}>
          {t('quad.pieces.sans_controle')}
        </Texte>
        {illisibles > 0 && (
          <View style={styles.avis}>
            <MessageChamp avertissement texte={t('quad.pieces.illisibles', { count: illisibles })} />
            <Texte>{t('quad.pieces.illisibles.aide', { count: illisibles })}</Texte>
          </View>
        )}
        <ListeMontee
          id={id}
          pieces={pieces}
          onRetirer={({ cle, role }) => {
            setGeste('retirer');
            void ecrire(async () => {
              const changement = await demonter(await ouvrirDonnees(), cle, role);
              await relire();
              dire(changement);
            });
          }}
        />
      </View>
      {estVisible('batteries') && <SectionBatteries quad={quad} lecture={lecture} batteries={batteries} />}
      <View style={styles.entete}>
        <TitreSection texte={t('quad.notes.titre')} />
        {notes !== null && <Texte>{notes}</Texte>}
        <Lien
          bouton
          texte={t(notes === null ? 'quad.notes.ajouter' : 'quad.notes.modifier')}
          onPress={() => router.navigate(lienNotes(id))}
        />
      </View>
      <SectionHistorique id={id} historique={historique} />
    </Ecran>
  );
}

const TitreSection = ({ texte }: { texte: string }) => (
  <Texte variante="titreSection" accessibilityRole="header">
    {texte}
  </Texte>
);

/** En quittant la fiche, garde un nom en cours de saisie, sauf si elle vient d'être effacée ; un nom vide laisse l'ancien. */
function useGarderNom(id: string, nom: string, saisie: string | undefined, effacee: RefObject<Promise<boolean>>) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  const quitter = useRef(async () => {});
  useEffect(() => {
    quitter.current = async () => {
      const choisi = saisie?.trim();
      if (!choisi || choisi === nom) return;
      // Une suppression encore en cours compte aussi.
      if (await effacee.current) return;
      await modifierQuad(id, { nom: choisi }).catch(() => confirmer(t('commun.erreur_enregistrement')));
    };
  });
  useEffect(() => () => void quitter.current(), []);
}

const styles = StyleSheet.create({
  entete: { gap: ESPACES.esp1 },
  note: { marginVertical: ESPACES.esp1 },
  pied: { gap: ESPACES.esp2 },
  avis: { gap: ESPACES.esp2, marginVertical: ESPACES.esp2 },
});
