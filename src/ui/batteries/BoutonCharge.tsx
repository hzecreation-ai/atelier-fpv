import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { noterCharge, type ChargeNotee } from '@/batteries/charge';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { estProposable } from '@/domaine/batteries/etats';
import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';
import { lireAutorisation } from '@/rappels/autorisation';

import { Bouton } from '../composants/Bouton';
import { useConfirmation } from '../Confirmation';
import { enregistrerDemande, lireDemande } from '../rappels/demande';
import { PanneauRappels } from '../rappels/PanneauRappels';
import { suivreRappels } from '../rappels/suivre';
import { useDemanderRappels } from '../rappels/useAutorisation';
import { chargerDelai } from '../rappels/useDelaiRappel';
import { adresseFiche } from './navigation';

interface Props {
  /** Bonne ou à surveiller. */
  batterie: BatterieAvecCycles;
  /** Une écriture à la fois dans la fiche. */
  ecrire: (operation: () => Promise<void>) => Promise<void>;
  recharger: () => Promise<void>;
}

/** « Marquer chargée », ou « Marquer en stockage » si elle l'est déjà. La première charge propose ensuite les rappels. */
export function BoutonCharge({ batterie, ecrire, recharger }: Props) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  const place = { surPied: adresseFiche(batterie.id) };
  const demander = useDemanderRappels();
  /** Délai cité par le panneau, tant qu'il est ouvert. */
  const [jours, setJours] = useState<number>();
  const dernier = useRef(-Infinity);
  /** La fiche reste montée sous « État » : le panneau se poserait dessus. */
  const devant = useRef(false);
  useFocusEffect(
    useCallback(() => {
      devant.current = true;
      return () => void (devant.current = false);
    }, []),
  );

  /** Écartée depuis l'appui, d'un autre écran : plus rien ne doit couvrir sa consigne. */
  const ecartee = async () => {
    const lue = await (await ouvrirDonnees()).batteries.lire(batterie.id);
    return lue !== null && !estProposable(lue.etat);
  };

  const proposerRappels = async () => {
    if (lireDemande() === 'faite') return;
    const [autorisation, delai] = await Promise.all([lireAutorisation(), chargerDelai()]);
    if (autorisation !== 'a_demander' || (await ecartee()) || !devant.current) return;
    // Noté à l'ouverture : appli fermée sur le panneau, il ne revient pas. La liste dit « Rappels coupés ».
    enregistrerDemande('faite');
    setJours(delai.jours);
  };
  const noter = () => {
    // Le bouton change de sens au même endroit : un double appui effacerait la charge, donc le rappel.
    // Valeur absolue : l'heure du téléphone a pu reculer.
    if (Math.abs(Date.now() - dernier.current) < DELAI_DOUBLE_APPUI_MS) return;
    void ecrire(async () => {
      let notee: ChargeNotee | null;
      try {
        notee = await noterCharge(await ouvrirDonnees(), batterie);
      } catch {
        confirmer(t(batterie.chargee_depuis === null ? 'bat.charge.erreur' : 'bat.stockage.erreur'), undefined, place);
        return;
      }
      await recharger();
      // Depuis le changement du bouton, pas depuis l'appui : l'écriture a pu durer.
      dernier.current = Date.now();
      if (notee === null) return;
      if (!(await ecartee().catch(() => false))) confirmer(t(notee === 'chargee' ? 'bat.charge.notee' : 'bat.stockage.note'), undefined, place);
      suivreRappels();
      // Autorisation ou délai illisibles : la charge est notée, et le panneau attendra la prochaine.
      if (notee === 'chargee') void proposerRappels().catch(() => {});
    });
  };

  return (
    <>
      <Bouton
        variante="secondaire"
        texte={t(batterie.chargee_depuis === null ? 'bat.stockage.marquer' : 'bat.stockage.marquee_stockage')}
        onPress={noter}
      />
      {jours !== undefined && (
        <PanneauRappels
          jours={jours}
          onAutoriser={() => {
            setJours(undefined);
            void demander();
          }}
          onPlusTard={() => setJours(undefined)}
        />
      )}
    </>
  );
}
