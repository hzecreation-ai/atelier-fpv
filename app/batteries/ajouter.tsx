import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ajouterBatteries } from '@/batteries/ajout';
import type { LectureBatteries } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { estCodeBatterie } from '@/domaine/batteries/code';
import { Formulaire } from '@/ui/batteries/Formulaire';
import { lienBatterie, lienEtat } from '@/ui/batteries/navigation';
import { saisieDeDepart, schemaSaisie } from '@/ui/batteries/saisie';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { cleBrouillonBatterie, lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useConfirmation } from '@/ui/Confirmation';
import { useRetour } from '@/ui/useRetour';

/** Ajout d'une batterie ou d'une série (024a), ou de celle dont l'étiquette `code` vient d'être scannée (026). L'écran « Créer la planche », après une série, arrive avec 025. */
export default function AjouterBatteries() {
  const { t } = useTranslation();
  const { code } = useLocalSearchParams<{ code?: string }>();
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
  const etiquette = code !== undefined && estCodeBatterie(code) ? code : undefined;
  // Adresse gardée après la création : ce code a déjà sa batterie.
  const lisible = lues.lignes.find((batterie) => batterie.code === etiquette);
  if (lisible) return <Redirect href={lienBatterie(lisible.id)} />;
  const illisible = lues.illisibles.find((batterie) => batterie.code === etiquette);
  if (illisible) return <Redirect href={lienEtat(illisible.id)} />;
  return <Ajout batteries={lues} etiquette={etiquette} onFin={retourner} />;
}

function Ajout({ batteries, etiquette, onFin }: { batteries: LectureBatteries; etiquette?: string; onFin: () => void }) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  // Un brouillon par étiquette : un ajout déjà commencé n'est ni remplacé, ni mélangé.
  const cleBrouillon = cleBrouillonBatterie(etiquette === undefined ? 'ajout' : `etiquette.${etiquette}`);
  const [{ depart, brouillon }] = useState(() => ({
    depart: saisieDeDepart(batteries),
    brouillon: lireBrouillon(cleBrouillon, schemaSaisie)?.saisie,
  }));
  return (
    <Formulaire
      depart={depart}
      brouillon={brouillon}
      cleBrouillon={cleBrouillon}
      etiquette={etiquette !== undefined}
      batteries={batteries}
      onEnregistrer={async ({ modele, numeros }) => {
        await ajouterBatteries(await ouvrirDonnees(), modele, numeros, etiquette);
        return () => {
          confirmer(numeros.length === 1 ? t('bat.ajout.faite', { numero: numeros[0] }) : t('bat.ajout.serie_faite', { n: numeros.length }));
          onFin();
        };
      }}
      onAbandon={onFin}
    />
  );
}
