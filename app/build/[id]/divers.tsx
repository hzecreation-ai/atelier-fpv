import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ouvrirDonnees } from '@/donnees/ouverture';
import type { LigneBuildPiece } from '@/donnees/types';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienBuild } from '@/ui/builds/navigation';
import { poidsDivers } from '@/ui/builds/roles';
import { useBuild, useEcriture, useGestesBuild } from '@/ui/builds/useBuild';
import { useFermer } from '@/ui/builds/useFermer';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Champ } from '@/ui/composants/Champ';
import { Dialogue } from '@/ui/composants/Dialogue';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ecrireSaisie } from '@/ui/nombres';
import { controler, SAISIE_VIDE } from '@/ui/pieces/saisie';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';
import { useRetourTelephone } from '@/ui/useRetourTelephone';

const GRAMME = 'g';

/** Ajoute un divers, ou modifie celui de l'adresse : un nom et un poids. */
export default function Divers() {
  const { t } = useTranslation();
  const { id, ligne: idLigne } = useLocalSearchParams<{ id: string; ligne?: string }>();
  const retourner = useRetour(lienBuild(id));
  return (
    <EcranBuild retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {({ pret }) => {
        const ligne = pret.lignes.find((l) => l.ligne.id === idLigne)?.ligne;
        // Gardé à l'écran pendant son retrait : seul un lien périmé n'a jamais eu de ligne.
        // `key` : un appui rapide sur une autre ligne change l'adresse de cette page, pas la page (BUG-032).
        return <Contenu key={idLigne ?? ''} retourner={retourner} attendue={idLigne !== undefined} ligne={ligne} />;
      }}
    </EcranBuild>
  );
}

interface Props {
  retourner: () => void;
  attendue: boolean;
  ligne?: LigneBuildPiece;
}

function Contenu({ retourner, attendue, ligne: actuelle }: Props) {
  const { t } = useTranslation();
  const fermer = useFermer();
  const { id, relire } = useBuild();
  const { echec, enCours, ecrire } = useEcriture();
  const { retirer, direRetiree } = useGestesBuild();
  const [ligne] = useState(actuelle);
  const [depart] = useState(() => {
    const connu = ligne && poidsDivers(ligne);
    return { nom: ligne?.libelle_divers ?? '', poids: connu === undefined ? '' : ecrireSaisie(connu) };
  });
  const [nom, setNom] = useState(depart.nom);
  const [poids, setPoids] = useState(depart.poids);
  const [tentative, setTentative] = useState(false);
  const [question, setQuestion] = useState(false);

  // Même règle que le formulaire d'une pièce, avec la croix comme avec le bouton retour d'Android.
  const annuler = () => {
    if (enCours()) return; // l'enregistrement va fermer l'écran
    if (nom !== depart.nom || poids !== depart.poids) setQuestion(true);
    else retourner();
  };
  useRetourTelephone(annuler);
  if (attendue && !ligne) return <Redirect href={lienBuild(id)} />;

  const nomManquant = nom.trim() === '';
  // Mêmes règles et mêmes messages que le poids d'une pièce.
  const controle = controler({ ...SAISIE_VIDE, poids });
  const erreurPoids = controle.erreurs.find(({ champ }) => champ === 'poids')?.texte;

  const enregistrer = () => {
    setTentative(true);
    if (nomManquant || erreurPoids) return;
    // Le poids saisi est celui de l'ensemble : la quantité n'a plus à le multiplier.
    const valeurs = { libelle_divers: nom.trim(), poids_divers_g: controle.poids_g, quantite: 1 };
    void ecrire(async () => {
      const { builds } = await ouvrirDonnees();
      if (ligne) await builds.modifierPiece(ligne.id, valeurs);
      else await builds.poserPiece(id, { role: 'divers', ...valeurs });
      await relire();
    }, fermer);
  };
  const enlever = (aRetirer: LigneBuildPiece) =>
    void ecrire(
      () => retirer(aRetirer),
      () => {
        fermer();
        direRetiree(aRetirer);
      },
    );

  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={annuler} />}
    >
      <View style={styles.champs}>
        <Texte variante="titre" accessibilityRole="header">
          {t(ligne ? 'build.divers.modifier' : 'build.divers.ajouter')}
        </Texte>
        <Champ
          libelle={t('perso.champ.nom')}
          valeur={nom}
          onChangeValeur={setNom}
          erreur={tentative && nomManquant ? t('build.divers.nom_manquant') : undefined}
          actifAuDepart={!ligne}
        />
        <Champ
          numerique
          libelle={t('build.divers.poids')}
          unite={GRAMME}
          valeur={poids}
          onChangeValeur={setPoids}
          erreur={tentative && erreurPoids ? t(erreurPoids) : undefined}
        />
      </View>
      <View style={styles.boutons}>
        <Bouton texte={t(ligne ? 'build.divers.enregistrer' : 'build.divers.valider')} onPress={enregistrer} />
        {ligne && <Bouton variante="secondaire" texte={t('build.divers.retirer')} onPress={() => enlever(ligne)} />}
        {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
      </View>
      {question && (
        <Dialogue
          question={t('perso.abandon')}
          renoncer={{ texte: t('perso.abandon.non'), onPress: () => setQuestion(false) }}
          confirmer={{
            texte: t('perso.abandon.oui'),
            onPress: () => {
              setQuestion(false);
              retourner();
            },
          }}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  champs: { gap: ESPACES.esp5 },
  boutons: { gap: ESPACES.esp3 },
});
