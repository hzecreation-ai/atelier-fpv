import { useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { noterCycle, retirerCycle } from '@/batteries/cycles';
import type { BatterieAvecCycles } from '@/donnees/depots/batteries';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { LigneQuad } from '@/donnees/types';
import { DELAI_DOUBLE_APPUI_MS } from '@/domaine/parametres';

import { useConfirmation } from '../Confirmation';
import { vibrer } from '../vibrer';
import { suivreRappels } from './enregistrerEtat';
import type { PoigneeFacultatives } from './LignesFacultatives';
import { adresseFiche } from './navigation';

export interface CycleOuvert {
  id: string;
  n: number;
  quads: LigneQuad[];
}

interface Options {
  batterieId: string;
  ecrire: (operation: () => Promise<void>) => Promise<void>;
  recharger: () => Promise<void>;
  /** « Annuler » découvre aussitôt les boutons qu'il cachait : rend leur appui sans effet pendant une seconde. */
  suspendre: () => void;
  facultatives: RefObject<PoigneeFacultatives | null>;
}

/** « +1 cycle », « -1 » et « Annuler » de la fiche. Un échec n'écrit rien : le compteur garde sa valeur. */
export function useCycles({ batterieId, ecrire, recharger, suspendre, facultatives }: Options) {
  const { t } = useTranslation();
  const confirmer = useConfirmation();
  /** Police agrandie : « +1 cycle » reste libre sous le doigt. */
  const place = { surPied: adresseFiche(batterieId) };
  /** Cycle noté depuis l'ouverture de la fiche : ses lignes facultatives sont affichées. */
  const [note, setNote] = useState<CycleOuvert>();
  const derniers = useRef({ ajout: -Infinity, retrait: -Infinity });

  /**
   * Une seule écriture à la fois, puis une seconde sans effet. Un échec, ou `false` si la saisie du cycle d'avant
   * n'est pas écrite, permet de réessayer aussitôt.
   */
  const unAppui = (geste: 'ajout' | 'retrait', operation: () => Promise<void | false>, echec: string) => {
    // Valeur absolue : l'heure du téléphone a pu reculer.
    if (Math.abs(Date.now() - derniers.current[geste]) < DELAI_DOUBLE_APPUI_MS) return;
    void ecrire(async () => {
      try {
        // Depuis la confirmation, pas depuis l'appui : l'écriture a pu durer (BUG-028).
        if ((await operation()) !== false) derniers.current[geste] = Date.now();
      } catch {
        confirmer(echec, undefined, place);
      }
    });
  };

  const retirer = async (cycleId?: string) => {
    const rechargee = await retirerCycle(await ouvrirDonnees(), batterieId, cycleId);
    suivreRappels();
    setNote((avant) => (cycleId === undefined || avant?.id === cycleId ? undefined : avant));
    await recharger();
    const court = t('bat.fiche.cycle_retire');
    confirmer(rechargee ? t('bat.fiche.cycle_retire_chargee') : court, undefined, { ...place, court });
  };

  const ajouter = (batterie: BatterieAvecCycles) =>
    unAppui(
      'ajout',
      async () => {
        // Ce qui est tapé va dans le cycle d'avant. Une valeur refusée ne retient pas le « +1 » : le pilote
        // croirait son vol noté. La confirmation dit qu'elle est perdue.
        const issue = await facultatives.current?.terminer({ malgreRefus: true });
        if (issue === 'echec') return false;
        const depots = await ouvrirDonnees();
        const cycle = await noterCycle(depots, batterie);
        if (!cycle) return recharger();
        vibrer();
        suivreRappels();
        const quads = await depots.quads.lister().catch(() => []);
        await recharger();
        setNote({ id: cycle.id, n: cycle.n, quads });
        const annuler = async () => {
          suspendre();
          try {
            await retirer(cycle.id);
          } catch {
            confirmer(t('bat.fiche.erreur_retrait'), undefined, place);
          }
        };
        if (issue === 'refusee' && note) {
          // Valeur perdue, dite nulle part ailleurs : jamais raccourci.
          const cle = cycle.dechargee ? 'bat.fiche.cycle_note_refus_plus_chargee' : 'bat.fiche.cycle_note_refus';
          return confirmer(t(cle, { n: cycle.n, precedent: note.n }), annuler, place);
        }
        const court = t('bat.fiche.cycle_note', { n: cycle.n });
        confirmer(cycle.dechargee ? t('bat.fiche.cycle_note_plus_chargee', { n: cycle.n }) : court, annuler, { ...place, court });
      },
      t('bat.fiche.erreur_cycle'),
    );

  return {
    note,
    ajouter,
    retirer: () => unAppui('retrait', () => retirer(), t('bat.fiche.erreur_retrait')),
  };
}
