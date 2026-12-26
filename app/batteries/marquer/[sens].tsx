import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { BatterieAvecCycles, MarquageAnnulable } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { batteriesAMarquer, SENS_LOT, type SensLot } from '@/domaine/batteries/lot';
import { compter } from '@/ui/batteries/caracteristiques';
import { suivreRappels } from '@/ui/batteries/enregistrerEtat';
import { ListeACocher } from '@/ui/batteries/ListeACocher';
import { LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { prevenirBatteries, useBatteries } from '@/ui/batteries/useBatteries';
import { useTexteRetour } from '@/ui/batteries/useTexteRetour';
import { useEcriture } from '@/ui/builds/useBuild';
import { useEncoreOuvert } from '@/ui/builds/useFermer';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { texteChargee } from '@/ui/composants/MentionEtat';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { useConfirmation } from '@/ui/Confirmation';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const CLES = {
  charger: { titre: 'bat.lot.charger', valider: 'bat.lot.valider_charger', fait: 'bat.lot.chargees', vide: 'bat.lot.vide_charger' },
  stocker: { titre: 'bat.lot.stocker', valider: 'bat.lot.valider_stocker', fait: 'bat.lot.stockees', vide: 'bat.lot.vide_stockage' },
} as const;

/** « Marquer chargées » et « Marquer en stockage » (BAT-5, D30), ouvert par le menu de la liste ou par un rappel. */
export default function MarquerLot() {
  const { sens } = useLocalSearchParams<{ sens: string }>();
  const connu = SENS_LOT.find((choix) => choix === sens);
  return connu ? <Contenu sens={connu} /> : <Redirect href={LISTE_BATTERIES} />;
}

function Contenu({ sens }: { sens: SensLot }) {
  const { t } = useTranslation();
  const retourner = useRetour(LISTE_BATTERIES);
  const texteRetour = useTexteRetour();
  const encoreOuvert = useEncoreOuvert();
  const confirmer = useConfirmation();
  const { etat, recharger } = useBatteries();
  const { echec, ecrire } = useEcriture();
  const [choix, setChoix] = useState<ReadonlySet<string>>(new Set());

  const cles = CLES[sens];
  const lues = typeof etat === 'object' ? etat : undefined;
  const { proposees, masquees } = batteriesAMarquer(lues?.lignes ?? [], sens);
  // Une batterie devenue gonflée ou marquée entre-temps n'est plus dans la liste : elle ne compte plus.
  const cochees = new Set(proposees.filter(({ id }) => choix.has(id)).map(({ id }) => id));
  const chargee = ({ chargee_depuis }: BatterieAvecCycles) =>
    texteChargee(t, lues ? (dureeDeCharge(chargee_depuis, lues.lueLe, fuseauDuTelephone)?.jours ?? null) : null);

  const annuler = (marquages: MarquageAnnulable[]) => async () => {
    await (await ouvrirDonnees()).batteries.annulerLot(marquages);
    suivreRappels();
    prevenirBatteries();
  };
  const valider = () =>
    void ecrire(
      async () => {
        let marquages: MarquageAnnulable[];
        try {
          marquages = await (await ouvrirDonnees()).batteries.marquerLot(cochees, sens);
        } catch (erreur) {
          // La base a pu changer depuis l'affichage : la liste redevient juste, le reste est encore coché.
          await recharger();
          throw erreur;
        }
        confirmer(t(cles.fait, compter(marquages.length)), annuler(marquages));
        suivreRappels();
      },
      () => {
        if (encoreOuvert()) retourner();
      },
    );

  return (
    <Ecran
      sansOnglets
      liste={lues !== undefined}
      retour={<BoutonNavigation icone="chevron-left" texte={texteRetour} onPress={retourner} />}
      pied={
        proposees.length > 0 ? (
          <View style={styles.pied}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            <Bouton
              // Rien de coché : « Marquer 0 batterie » ne dirait rien.
              texte={cochees.size === 0 ? t(cles.titre) : t(cles.valider, compter(cochees.size))}
              onPress={valider}
              raisonDesactive={cochees.size === 0 ? t('bat.planche.aucune') : undefined}
            />
          </View>
        ) : undefined
      }
    >
      {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {lues && (
        <ListeACocher
          titre={t(cles.titre)}
          aide={sens === 'stocker' ? t('bat.lot.stocker_aide') : undefined}
          detail={sens === 'stocker' ? chargee : undefined}
          batteries={proposees}
          cochees={cochees}
          onChange={setChoix}
          masquees={masquees}
          illisibles={lues.illisibles.length}
          vide={t(cles.vide)}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({ pied: { gap: ESPACES.esp3 } });
