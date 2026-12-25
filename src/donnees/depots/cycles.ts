import { dernierCycle } from '@/domaine/batteries/cycles';
import type { Cycle } from '@/domaine/modele/batterie';

import { inserer, lireLignes, modifierLigne, TABLES } from '../tables';
import { daterAction, lireCyclesEnregistres, recalculerCharge } from './charge';
import type { Contexte } from './contexte';

/** Saisie facultative au moment du « +1 » (BAT-3). */
export type DetailsCycle = Partial<
  Pick<Cycle, 'quad_id' | 'duree_vol_s' | 'tension_repos_mv_par_element'>
>;

export function depotCycles({ base, nouvelId, maintenant }: Contexte) {
  return {
    /**
     * « +1 cycle » : retire aussi la marque « chargée », ensemble ou pas du tout.
     * Le cycle est toujours daté après la dernière action (`daterAction`).
     */
    ajouter: (batterieId: string, details: DetailsCycle = {}): Promise<Cycle> =>
      base.transaction(async (tx) => {
        const instant = maintenant();
        const cycle = await inserer(tx, TABLES.cycle, {
          ...details,
          id: nouvelId(),
          batterie_id: batterieId,
          date: await daterAction(tx, batterieId, instant),
          annule: 0,
        });
        await recalculerCharge(tx, batterieId, instant);
        return cycle;
      }),
    /**
     * « -1 » : marque annulé le dernier cycle compté, sans rien effacer, et remet la marque
     * « chargée » si ce cycle l'avait retirée. `null` s'il n'y a pas de cycle à annuler.
     */
    annulerDernier: (batterieId: string): Promise<Cycle | null> =>
      base.transaction(async (tx) => {
        const dernier = dernierCycle(await lireCyclesEnregistres(tx, batterieId), batterieId);
        if (!dernier) return null;
        await modifierLigne(tx, TABLES.cycle, dernier.id, { annule: 1 });
        await recalculerCharge(tx, batterieId, maintenant());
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
    /** Tous les cycles, annulés compris, du plus ancien au plus récent (ordre des fonctions du domaine). */
    lister: (batterieId: string) =>
      lireLignes(base, TABLES.cycle, 'WHERE batterie_id = ? ORDER BY date, rowid', [batterieId]),
  };
}
