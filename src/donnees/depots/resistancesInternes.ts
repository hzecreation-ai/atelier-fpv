import { inserer, lireAvecIllisibles, TABLES } from '../tables';
import type { LigneResistanceInterne, Saisie } from '../types';
import type { Contexte } from './contexte';

export type NouvelleResistance = Saisie<Omit<LigneResistanceInterne, 'id' | 'date'>> & { date?: string };

export function depotResistancesInternes({ base, nouvelId, maintenant }: Contexte) {
  return {
    ajouter: ({ date = maintenant(), ...mesure }: NouvelleResistance): Promise<LigneResistanceInterne> =>
      inserer(base, TABLES.resistanceInterne, { ...mesure, date, id: nouvelId() }),
    /** La mesure la plus récente d'abord. */
    lister: (batterieId: string) =>
      lireAvecIllisibles(base, TABLES.resistanceInterne, 'WHERE batterie_id = ? ORDER BY date DESC, rowid DESC', [
        batterieId,
      ]),
    /** Efface une mesure mal saisie. */
    async supprimer(id: string): Promise<void> {
      await base.executer('DELETE FROM resistance_interne WHERE id = ?', [id]);
    },
  };
}
