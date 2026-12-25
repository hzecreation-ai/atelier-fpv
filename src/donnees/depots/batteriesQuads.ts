import { lireAvecIllisibles, lireLignes, TABLES } from '../tables';
import type { Contexte } from './contexte';

/** Quelles batteries vont avec quel quad (QUAD-4). */
export function depotBatteriesQuads({ base }: Contexte) {
  return {
    /** Sans effet si le lien existe déjà. */
    async associer(batterieId: string, quadId: string): Promise<void> {
      await base.executer(
        'INSERT INTO batterie_quad (batterie_id, quad_id) VALUES (?, ?) ON CONFLICT DO NOTHING',
        [batterieId, quadId],
      );
    },
    async dissocier(batterieId: string, quadId: string): Promise<void> {
      await base.executer('DELETE FROM batterie_quad WHERE batterie_id = ? AND quad_id = ?', [
        batterieId,
        quadId,
      ]);
    },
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
