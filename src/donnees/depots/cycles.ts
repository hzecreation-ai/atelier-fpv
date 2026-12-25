import { inserer, lireLignes, modifierLigne, TABLES } from '../tables';
import type { LigneCycle } from '../types';
import type { Contexte } from './contexte';

/** Saisie facultative au moment du « +1 » (BAT-3). */
export type DetailsCycle = Partial<
  Pick<LigneCycle, 'quad_id' | 'duree_vol_s' | 'tension_repos_mv_par_element'>
>;

export function depotCycles({ base, nouvelId, maintenant }: Contexte) {
  return {
    /** « +1 cycle ». */
    ajouter: (batterieId: string, details: DetailsCycle = {}): Promise<LigneCycle> =>
      inserer(base, TABLES.cycle, {
        ...details,
        id: nouvelId(),
        batterie_id: batterieId,
        date: maintenant(),
        annule: 0,
      }),
    /** « -1 » : marque annulé le dernier cycle compté, sans rien effacer. `null` s'il n'y en a pas. */
    annulerDernier: (batterieId: string): Promise<LigneCycle | null> =>
      base.transaction(async (tx) => {
        const [dernier] = await lireLignes(
          tx,
          TABLES.cycle,
          'WHERE batterie_id = ? AND annule = 0 ORDER BY date DESC, rowid DESC LIMIT 1',
          [batterieId],
        );
        if (!dernier) return null;
        await modifierLigne(tx, TABLES.cycle, dernier.id, { annule: 1 });
        return { ...dernier, annule: 1 };
      }),
    completer: (cycleId: string, details: DetailsCycle) =>
      modifierLigne(base, TABLES.cycle, cycleId, details),
    async compter(batterieId: string): Promise<number> {
      const [ligne] = await base.lire<{ total: number }>(
        'SELECT COUNT(*) AS total FROM cycle WHERE batterie_id = ? AND annule = 0',
        [batterieId],
      );
      return ligne.total;
    },
    /** Tous les cycles, annulés compris, le plus récent d'abord. */
    lister: (batterieId: string) =>
      lireLignes(base, TABLES.cycle, 'WHERE batterie_id = ? ORDER BY date DESC, rowid DESC', [batterieId]),
  };
}
