import { estProposable } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';

import { lireAvecIllisibles, lireLignes, TABLES } from '../tables';
import type { Contexte } from './contexte';

/** Quelles batteries vont avec quel quad (QUAD-4). */
export function depotBatteriesQuads({ base }: Contexte) {
  return {
    /**
     * Sans effet si le lien existe déjà. Refusé, sans rien écrire, si la batterie n'est plus proposable (gonflée, retirée,
     * état illisible, supprimée) : décidé d'après la base, l'écran peut avoir du retard (BAT-4).
     */
    associer: (batterieId: string, quadId: string): Promise<'associee' | 'refusee'> =>
      base.transaction(async (tx) => {
        const [batterie] = await tx.lire<{ etat: EtatBatterie }>('SELECT etat FROM batterie WHERE id = ?', [batterieId]);
        if (!batterie || !estProposable(batterie.etat)) return 'refusee';
        await tx.executer('INSERT INTO batterie_quad (batterie_id, quad_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [batterieId, quadId]);
        return 'associee';
      }),
    /** Dit si le lien existait. La batterie, ses cycles et ses autres quads ne changent pas. */
    dissocier: async (batterieId: string, quadId: string): Promise<boolean> =>
      (await base.executer('DELETE FROM batterie_quad WHERE batterie_id = ? AND quad_id = ?', [batterieId, quadId])) > 0,
    /**
     * Remet un lien que `dissocier` vient d'enlever, quel que soit l'état de la batterie : ce n'est pas un ajout, qui
     * passe par `associer`. Sans effet si la batterie ou le quad n'existe plus.
     */
    remettre: async (batterieId: string, quadId: string): Promise<void> => {
      await base.executer(
        'INSERT INTO batterie_quad (batterie_id, quad_id) SELECT batterie.id, quad.id FROM batterie, quad WHERE batterie.id = ? AND quad.id = ? ON CONFLICT DO NOTHING',
        [batterieId, quadId],
      );
    },
    idsDuQuad: async (quadId: string): Promise<ReadonlySet<string>> =>
      new Set((await base.lire<{ id: string }>('SELECT batterie_id AS id FROM batterie_quad WHERE quad_id = ?', [quadId])).map(({ id }) => id)),
    /** Une batterie à l'état inconnu est rendue dans `illisibles` : l'écran doit la signaler. */
    batteriesDuQuad: (quadId: string) =>
      lireAvecIllisibles(
        base,
        TABLES.batterie,
        'JOIN batterie_quad ON batterie_quad.batterie_id = batterie.id WHERE quad_id = ? ORDER BY numero',
        [quadId],
      ),
    quadsDeLaBatterie: (batterieId: string) =>
      lireLignes(
        base,
        TABLES.quad,
        'JOIN batterie_quad ON batterie_quad.quad_id = quad.id WHERE batterie_id = ? ORDER BY nom COLLATE NOCASE',
        [batterieId],
      ),
  };
}
