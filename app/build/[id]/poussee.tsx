import { Redirect, useNavigation } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { estPousseeDouteuse } from '@/domaine/calcul/poussee-douteuse';
import { pieceDuRole } from '@/domaine/modele/build';
import { NOMBRE_MOTEURS } from '@/domaine/parametres';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { retirerPoussee, saisirPoussee } from '@/pieces';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienResultats } from '@/ui/builds/navigation';
import { useBuild, useEcriture, type BuildOuvert } from '@/ui/builds/useBuild';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { ChampNumerique } from '@/ui/composants/ChampNumerique';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { MentionEtat } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ecrireSaisie, insecable } from '@/ui/nombres';
import { lireMesure } from '@/ui/pieces/saisie';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const GRAMME = 'g';

/** Saisir, changer ou retirer la poussée d'un seul moteur : elle passe avant le tableau du catalogue. */
export default function SaisiePoussee() {
  const { t } = useTranslation();
  const { id } = useBuild();
  const retourner = useRetour(lienResultats(id));
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />;
  return (
    <EcranBuild retour={retour}>
      {(ouvert) => <Contenu {...ouvert} retour={retour} retourner={retourner} />}
    </EcranBuild>
  );
}

function Contenu({ pret: { build }, retour, retourner }: BuildOuvert & { retour: ReactNode; retourner: () => void }) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { id, relire } = useBuild();
  const { echec, ecrire } = useEcriture();
  /** Valeur à l'ouverture : le formulaire ne change pas pendant son retrait. */
  const [depart] = useState(build.poussee_saisie_g);
  const [saisie, setSaisie] = useState(depart === undefined ? '' : ecrireSaisie(depart));
  const [tentative, setTentative] = useState(false);

  const moteur = pieceDuRole(build, 'moteur');
  // Lien périmé : sans moteur, une poussée ne se rapporterait à rien. Une valeur déjà saisie reste modifiable.
  if (!moteur && depart === undefined) return <Redirect href={lienResultats(id)} />;

  const s = pieceDuRole(build, 'batterie')?.caracteristiques.s;
  const pieces = [moteur?.nom, pieceDuRole(build, 'helice')?.nom, s && `${s}S`].filter(Boolean).join(', ');
  const { valeur: poussee_g, erreur = 'perso.valeur.invalide' } = lireMesure(saisie, 'perso.valeur.invalide');

  /** Le pilote est peut-être déjà revenu en arrière pendant l'enregistrement. */
  const fermer = () => {
    if (navigation.isFocused()) retourner();
  };
  const utiliser = () => {
    setTentative(true);
    if (poussee_g === undefined) return;
    void ecrire(async () => {
      await saisirPoussee(await ouvrirDonnees(), id, poussee_g);
      await relire();
    }, fermer);
  };
  const retirer = () =>
    void ecrire(async () => {
      await retirerPoussee(await ouvrirDonnees(), id);
      await relire();
    }, fermer);

  return (
    <Ecran sansOnglets retour={retour}>
      <View style={styles.titre}>
        <Texte variante="titre" accessibilityRole="header">
          {t('cal.poussee.bouton_saisir')}
        </Texte>
        {pieces !== '' && <Texte couleur="texte2">{pieces}</Texte>}
      </View>
      <ChampNumerique
        libelle={t('cal.poussee.saisie_libelle')}
        unite={GRAMME}
        valeur={saisie}
        onChangeValeur={setSaisie}
        aide={t('cal.poussee.saisie_aide', { nombre: NOMBRE_MOTEURS })}
        erreur={tentative && poussee_g === undefined ? t(erreur) : undefined}
        actifAuDepart
      >
        {poussee_g !== undefined && (
          <>
            {/* Pendant la frappe : c'est là que « le total des quatre » se voit. */}
            {estPousseeDouteuse(build, poussee_g) && (
              <View accessibilityLiveRegion="polite" style={styles.avis}>
                <MentionEtat etat="controle_orange" />
                <Texte>{t('cal.poussee.douteuse')}</Texte>
              </View>
            )}
            <Texte fort>
              {insecable(t('cal.poussee.saisie_total', { total_g: NOMBRE_MOTEURS * poussee_g, nombre: NOMBRE_MOTEURS }))}
            </Texte>
          </>
        )}
      </ChampNumerique>
      <View style={styles.boutons}>
        <Bouton texte={t('cal.poussee.utiliser')} onPress={utiliser} />
        {depart !== undefined && <Lien bouton texte={t('cal.poussee.retirer')} onPress={retirer} />}
        {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
      </View>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  titre: { gap: ESPACES.esp2 },
  avis: { gap: ESPACES.esp1 },
  boutons: { gap: ESPACES.esp3 },
});
