import { estProposable } from '@/domaine/batteries/etats';
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';

import type { BaseSql } from '../base';
import { lireAvecIllisibles, lireLignes, TABLES } from '../tables';
import type { Contexte } from './contexte';

/** Lien enlevé, rendu par `dissocier`. `etat` : celui de la batterie à ce moment, `null` s'il est illisible. */
export interface Retrait {
  batterieId: string;
  quadId: string;
  etat: EtatBatterie | null;
}

/** `null` : état illisible ; `undefined` : batterie supprimée. */
async function lireEtat(tx: BaseSql, batterieId: string): Promise<EtatBatterie | null | undefined> {
  const [batterie] = await tx.lire<{ etat: unknown }>('SELECT etat FROM batterie WHERE id = ?', [batterieId]);
  return batterie && (ETATS_BATTERIE.find((connu) => connu === batterie.etat) ?? null);
}

/** Quelles batteries vont avec quel quad (QUAD-4). */
export function depotBatteriesQuads({ base }: Contexte) {
  return {
    /**
     * Sans effet si le lien existe déjà. Refusé, sans rien écrire, si la batterie n'est plus proposable (gonflée, retirée,
     * état illisible, supprimée) : décidé d'après la base, l'écran peut avoir du retard (BAT-4).
     */
    associer: (batterieId: string, quadId: string): Promise<'associee' | 'refusee'> =>
      base.transaction(async (tx) => {
        const etat = await lireEtat(tx, batterieId);
        if (!etat || !estProposable(etat)) return 'refusee';
        await tx.executer('INSERT INTO batterie_quad (batterie_id, quad_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [batterieId, quadId]);
        return 'associee';
      }),
    /** Rend de quoi remettre le lien, ou `null` s'il n'existait pas. La batterie, ses cycles et ses autres quads ne changent pas. */
    dissocier: (batterieId: string, quadId: string): Promise<Retrait | null> =>
      base.transaction(async (tx) => {
        const etat = await lireEtat(tx, batterieId);
        const enleves = await tx.executer('DELETE FROM batterie_quad WHERE batterie_id = ? AND quad_id = ?', [batterieId, quadId]);
        return enleves > 0 && etat !== undefined ? { batterieId, quadId, etat } : null;
      }),
    /**
     * Défait un retrait, même pour une gonflée : ce n'est pas un ajout, qui passe par `associer`. Refusé, sans rien écrire,
     * si la batterie n'existe plus, ou si elle n'est plus proposable et que son état a changé depuis le retrait.
     */
    remettre: ({ batterieId, quadId, etat }: Retrait): Promise<'remise' | 'refusee'> =>
      base.transaction(async (tx) => {
        const actuel = await lireEtat(tx, batterieId);
        if (actuel === undefined || (actuel !== etat && !(actuel && estProposable(actuel)))) return 'refusee';
        await tx.executer('INSERT INTO batterie_quad (batterie_id, quad_id) VALUES (?, ?) ON CONFLICT DO NOTHING', [batterieId, quadId]);
        return 'remise';
      }),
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
