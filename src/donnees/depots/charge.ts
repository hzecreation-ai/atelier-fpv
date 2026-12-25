import { chargeeDepuis } from '@/domaine/batteries/charge';
import type { Cycle } from '@/domaine/modele/batterie';

import type { BaseSql } from '../base';
import { lireLignes, TABLES } from '../tables';

/**
 * Cycles d'une batterie dans l'ordre d'enregistrement, celui qu'attendent les fonctions du domaine :
 * elles comparent les dates elles-mêmes et, à date égale, retiennent le dernier de la liste.
 */
export const lireCyclesEnregistres = (tx: BaseSql, batterieId: string): Promise<Cycle[]> =>
  lireLignes(tx, TABLES.cycle, 'WHERE batterie_id = ? ORDER BY rowid', [batterieId]);

/**
 * Remet `batterie.chargee_depuis` en accord avec l'historique (règle unique : `chargeeDepuis`).
 * À appeler dans la transaction qui vient d'écrire le cycle ou le marquage. Ne lit pas la fiche
 * de la batterie, donc fonctionne même si son état est illisible.
 */
export async function recalculerCharge(tx: BaseSql, batterieId: string, maintenant: string): Promise<void> {
  const evenements = await lireLignes(
    tx,
    TABLES.evenementBatterie,
    'WHERE batterie_id = ? ORDER BY rowid',
    [batterieId],
  );
  const valeur = chargeeDepuis(evenements, await lireCyclesEnregistres(tx, batterieId), batterieId);
  await tx.executer(
    'UPDATE batterie SET chargee_depuis = ?, modifie_le = ? WHERE id = ? AND chargee_depuis IS NOT ?',
    [valeur, maintenant, batterieId, valeur],
  );
}
