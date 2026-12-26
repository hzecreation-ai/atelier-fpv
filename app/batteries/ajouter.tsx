import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ajouterBatteries } from '@/batteries/ajout';
import type { LectureBatteries } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { Formulaire } from '@/ui/batteries/Formulaire';
import { saisieDeDepart, schemaSaisie } from '@/ui/batteries/saisie';
import { SerieFaite } from '@/ui/batteries/SerieFaite';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { cleBrouillonBatterie, lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useConfirmation } from '@/ui/Confirmation';
import { useRetour } from '@/ui/useRetour';

const CLE_BROUILLON = cleBrouillonBatterie('ajout');

/** Ajout d'une batterie ou d'une série (024a). Après une série, propose d'en imprimer les QR codes (025). */
export default function AjouterBatteries() {
  const { t } = useTranslation();
  const { etat, recharger } = useBatteries();
  const retourner = useRetour('/batteries');
  // Figées à la première lecture : une relecture ne change ni le numéro proposé, ni la saisie en cours.
  const [lues, setLues] = useState<LectureBatteries>();
  const [serie, setSerie] = useState<readonly string[]>();
  if (!lues && typeof etat === 'object') setLues(etat);
  if (serie) return <SerieFaite ids={serie} onPlusTard={retourner} />;
  if (!lues) {
    return (
      <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
        {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      </Ecran>
    );
  }
  return <Ajout batteries={lues} onFin={retourner} onSerie={setSerie} />;
}

interface Props {
  batteries: LectureBatteries;
  onFin: () => void;
  /** Série enregistrée, avec les identifiants de ses batteries. */
  onSerie: (ids: string[]) => void;
}

function Ajout({ batteries, onFin, onSerie }: Props) {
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
        const creees = await ajouterBatteries(await ouvrirDonnees(), modele, numeros);
        return () => {
          if (creees.length > 1) return onSerie(creees.map(({ id }) => id));
          confirmer(t('bat.ajout.faite', { numero: creees[0].numero }));
          onFin();
        };
      }}
      onAbandon={onFin}
    />
  );
}
