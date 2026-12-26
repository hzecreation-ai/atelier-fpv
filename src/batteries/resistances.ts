/** Ajout d'une mesure de résistance interne (BAT-6). */
import type { Depots } from '@/donnees/depots';
import { estProposable } from '@/domaine/batteries/etats';
import type { Fuseau } from '@/domaine/batteries/fuseau';
import { dateDeMesure } from '@/domaine/batteries/resistances';

import { relire } from './cycles';

export interface MesureSaisie {
  /** Numéro du jour, comme dans `Fuseau`. */
  jour: number;
  total_mohm: number;
  /** `null` : seul le total a été lu sur le chargeur. */
  elements_mohm: number[] | null;
}

/**
 * Rend `false` si rien n'est enregistré : la batterie est gonflée, retirée, illisible ou supprimée. Mesurer
 * oblige à la brancher sur un chargeur, et l'écran a pu s'ouvrir avant le changement d'état.
 */
export async function ajouterMesure(
  depots: Pick<Depots, 'batteries' | 'cycles' | 'resistancesInternes'>,
  batterieId: string,
  { jour, total_mohm, elements_mohm }: MesureSaisie,
  maintenant: Date,
  fuseau: Fuseau,
): Promise<boolean> {
  const batterie = await relire(depots, batterieId);
  if (!batterie || !estProposable(batterie.etat)) return false;
  const { lignes } = await depots.resistancesInternes.lister(batterieId);
  await depots.resistancesInternes.ajouter({
    batterie_id: batterieId,
    date: dateDeMesure(jour, lignes.map(({ date }) => date), maintenant.getTime(), fuseau),
    valeur_totale_mohm: total_mohm,
    valeurs_par_element_mohm: elements_mohm,
  });
  return true;
}
