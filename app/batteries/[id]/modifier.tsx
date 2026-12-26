import { Redirect } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { BatterieAvecCycles, LectureBatteries } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { Formulaire } from '@/ui/batteries/Formulaire';
import { lienBatterie, lienEtat, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { reprendreSaisie, saisieDe, schemaSaisie } from '@/ui/batteries/saisie';
import { useBatterie } from '@/ui/batteries/useBatterie';
import { cleBrouillonBatterie, lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useRetour } from '@/ui/useRetour';

/** Caractéristiques d'une batterie, à lire ou à modifier. Son code et son état n'y sont pas. */
export default function ModifierBatterie() {
  const { t } = useTranslation();
  const { id, lues, batterie, illisible, enErreur, recharger } = useBatterie();
  const retourner = useRetour(lienBatterie(id));
  // Figées à la première lecture : une relecture ne change pas la saisie en cours.
  const [ouverte, setOuverte] = useState<{ batterie: BatterieAvecCycles; lues: LectureBatteries }>();
  if (!ouverte && batterie && lues) setOuverte({ batterie, lues });
  if (ouverte) return <Modification {...ouverte} onFin={retourner} />;
  if (illisible) return <Redirect href={lienEtat(id)} />;
  if (lues && !batterie) return <Redirect href={LISTE_BATTERIES} />;
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {enErreur && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
    </Ecran>
  );
}

function Modification({ batterie, lues, onFin }: { batterie: BatterieAvecCycles; lues: LectureBatteries; onFin: () => void }) {
  const { id } = batterie;
  const cle = cleBrouillonBatterie(id);
  const [{ depart, brouillon }] = useState(() => {
    const depart = saisieDe(batterie);
    const garde = lireBrouillon(cle, schemaSaisie);
    return { depart, brouillon: garde && reprendreSaisie(garde, depart) };
  });
  return (
    <Formulaire
      depart={depart}
      brouillon={brouillon}
      cleBrouillon={cle}
      batteries={lues}
      modifiee={id}
      onEnregistrer={async ({ modele, numeros: [numero] }) => {
        await (await ouvrirDonnees()).batteries.modifier(id, { ...modele, numero });
        return onFin;
      }}
      onAbandon={onFin}
    />
  );
}
