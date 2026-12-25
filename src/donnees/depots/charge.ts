import { chargeeDepuis, dateNouvelleAction } from '@/domaine/batteries/charge';
import type { Cycle, EvenementBatterie } from '@/domaine/modele/batterie';

import type { BaseSql } from '../base';
import { lireLignes, TABLES } from '../tables';

/**
 * Cycles d'une batterie dans l'ordre d'enregistrement, celui qu'attendent les fonctions du domaine :
 * elles comparent les dates elles-mêmes et, à date égale, retiennent le dernier de la liste.
 */
export const lireCyclesEnregistres = (tx: BaseSql, batterieId: string): Promise<Cycle[]> =>
  lireLignes(tx, TABLES.cycle, 'WHERE batterie_id = ? ORDER BY rowid', [batterieId]);

const lireEvenementsEnregistres = (tx: BaseSql, batterieId: string): Promise<EvenementBatterie[]> =>
  lireLignes(tx, TABLES.evenementBatterie, 'WHERE batterie_id = ? ORDER BY rowid', [batterieId]);

/**
 * Date d'une action faite maintenant, toujours après la dernière action enregistrée
 * (règle : `dateNouvelleAction`). À appeler dans la transaction qui va écrire l'action.
 */
export async function daterAction(tx: BaseSql, batterieId: string, maintenant: string): Promise<string> {
  const evenements = await lireEvenementsEnregistres(tx, batterieId);
  return dateNouvelleAction(evenements, await lireCyclesEnregistres(tx, batterieId), batterieId, maintenant);
}

/**
 * Remet `batterie.chargee_depuis` en accord avec l'historique (règle unique : `chargeeDepuis`).
 * À appeler dans la transaction qui vient d'écrire le cycle ou le marquage. Ne lit pas la fiche
 * de la batterie, donc fonctionne même si son état est illisible.
 */
export async function recalculerCharge(tx: BaseSql, batterieId: string, maintenant: string): Promise<void> {
  const evenements = await lireEvenementsEnregistres(tx, batterieId);
  const valeur = chargeeDepuis(evenements, await lireCyclesEnregistres(tx, batterieId), batterieId);
  await tx.executer(
    'UPDATE batterie SET chargee_depuis = ?, modifie_le = ? WHERE id = ? AND chargee_depuis IS NOT ?',
    [valeur, maintenant, batterieId, valeur],
  );
}
