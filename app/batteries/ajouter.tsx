import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ajouterBatteries } from '@/batteries/ajout';
import type { LectureBatteries } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { Formulaire } from '@/ui/batteries/Formulaire';
import { saisieDeDepart, schemaSaisie } from '@/ui/batteries/saisie';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { cleBrouillonBatterie, lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useConfirmation } from '@/ui/Confirmation';
import { useRetour } from '@/ui/useRetour';

const CLE_BROUILLON = cleBrouillonBatterie('ajout');

/** Ajout d'une batterie ou d'une série (024a). L'écran « Créer la planche », après une série, arrive avec 025. */
export default function AjouterBatteries() {
  const { t } = useTranslation();
  const { etat, recharger } = useBatteries();
  const retourner = useRetour('/batteries');
  // Figées à la première lecture : une relecture ne change ni le numéro proposé, ni la saisie en cours.
  const [lues, setLues] = useState<LectureBatteries>();
  if (!lues && typeof etat === 'object') setLues(etat);
  if (!lues) {
    return (
      <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
        {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      </Ecran>
    );
  }
  return <Ajout batteries={lues} onFin={retourner} />;
}

function Ajout({ batteries, onFin }: { batteries: LectureBatteries; onFin: () => void }) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  const [{ depart, brouillon }] = useState(() => ({
    depart: saisieDeDepart(batteries),
    brouillon: lireBrouillon(CLE_BROUILLON, schemaSaisie)?.saisie,
  }));
  return (
    <Formulaire
      depart={depart}
      brouillon={brouillon}
      cleBrouillon={CLE_BROUILLON}
      batteries={batteries}
      onEnregistrer={async ({ modele, numeros }) => {
        await ajouterBatteries(await ouvrirDonnees(), modele, numeros);
        return () => {
          confirmer(numeros.length === 1 ? t('bat.ajout.faite', { numero: numeros[0] }) : t('bat.ajout.serie_faite', { n: numeros.length }));
          onFin();
        };
      }}
      onAbandon={onFin}
    />
  );
}
