import { confirmationEtat, type CleConfirmationEtat } from '@/domaine/batteries/etats';
import { ETATS_BATTERIE, type Batterie, type EtatBatterie, type EvenementBatterie } from '@/domaine/modele/batterie';

import type { BaseSql, ValeurSql } from '../base';
import {
  decoderLigne,
  decoderLignes,
  exigerExistence,
  inserer,
  lireLignes,
  lireParId,
  modifierLigne,
  TABLES,
  type LigneIllisible,
} from '../tables';
import type { Saisie } from '../types';
import { daterAction, recalculerCharge } from './charge';
import type { Contexte } from './contexte';

const TABLE = TABLES.batterie;

type Gere = 'id' | 'etat' | 'chargee_depuis' | 'cree_le' | 'modifie_le';
/** `code` et `numero` sont fournis par l'appelant (règles du domaine, ticket 010). */
export type NouvelleBatterie = Saisie<Omit<Batterie, Gere>>;
/** Ni `code` (collé sur la batterie), ni état ou charge (opérations dédiées, avec historique). */
export type ChangementsBatterie = Partial<Omit<Batterie, Gere | 'code'>>;
/** `dernier_cycle_le` : date du dernier cycle compté, `null` s'il n'y en a pas. */
export type BatterieAvecCycles = Batterie & { nombre_cycles: number; dernier_cycle_le: string | null };
/** Batterie à l'état inconnu : de quoi la nommer à l'écran, et ne reprendre ni son numéro ni son code. */
export type BatterieIllisible = LigneIllisible & Pick<BatterieAvecCycles, 'numero' | 'code' | 'cree_le' | 'chargee_depuis' | 'nombre_cycles'>;
export interface LectureBatteries {
  lignes: BatterieAvecCycles[];
  illisibles: BatterieIllisible[];
}

const lireEvenements = (base: BaseSql, id: string) =>
  lireLignes(base, TABLES.evenementBatterie, 'WHERE batterie_id = ? ORDER BY date, rowid', [id]);

export function depotBatteries({ base, nouvelId, maintenant }: Contexte) {
  function creerDans(tx: BaseSql, batterie: NouvelleBatterie): Promise<Batterie> {
    const date = maintenant();
    return inserer(tx, TABLE, {
      ...batterie,
      id: nouvelId(),
      etat: 'bonne',
      chargee_depuis: null,
      cree_le: date,
      modifie_le: date,
    });
  }

  /**
   * Note un marquage et en déduit `chargee_depuis`, ensemble ou pas du tout.
   * Sans `dateChoisie`, le marquage est fait maintenant : il l'emporte sur toute action passée.
   */
  function marquer(
    id: string,
    type: Exclude<EvenementBatterie['type'], 'etat'>,
    dateChoisie?: string,
  ): Promise<void> {
    return base.transaction(async (tx) => {
      const modifie_le = maintenant();
      await modifierLigne(tx, TABLE, id, { modifie_le });
      const date = dateChoisie ?? (await daterAction(tx, id, modifie_le));
      await inserer(tx, TABLES.evenementBatterie, { id: nouvelId(), batterie_id: id, type, date });
      await recalculerCharge(tx, id, modifie_le);
    });
  }

  return {
    creer: (batterie: NouvelleBatterie) => creerDans(base, batterie),
    /** Ajout en série (BAT-1) : toutes les batteries ou aucune. */
    creerSerie: (batteries: NouvelleBatterie[]): Promise<Batterie[]> =>
      base.transaction(async (tx) => {
        const creees: Batterie[] = [];
        for (const batterie of batteries) creees.push(await creerDans(tx, batterie));
        return creees;
      }),
    lire: (id: string) => lireParId(base, TABLE, id),
    /** Batterie correspondant à un QR scanné, ou `null` si le code est inconnu. */
    trouverParCode: async (code: string): Promise<Batterie | null> =>
      (await lireLignes(base, TABLE, 'WHERE code = ?', [code]))[0] ?? null,
    /**
     * Toutes les batteries, y compris gonflées et retirées, dans l'ordre de création.
     * Une batterie à l'état inconnu est rendue dans `illisibles` : l'écran doit la signaler.
     */
    async lister(): Promise<LectureBatteries> {
      const brutes = await base.lire<Record<string, ValeurSql> & BatterieIllisible & Pick<BatterieAvecCycles, 'dernier_cycle_le'>>(
        `SELECT batterie.*,
           (SELECT COUNT(*) FROM cycle WHERE batterie_id = batterie.id AND annule = 0) AS nombre_cycles,
           (SELECT MAX(date) FROM cycle WHERE batterie_id = batterie.id AND annule = 0) AS dernier_cycle_le
         FROM batterie ORDER BY cree_le, rowid`,
      );
      const { lignes, illisibles } = decoderLignes(brutes, (brute) => ({
        ...decoderLigne(TABLE, brute),
        nombre_cycles: brute.nombre_cycles,
        dernier_cycle_le: brute.dernier_cycle_le,
      }));
      const parId = new Map(brutes.map((brute) => [brute.id, brute]));
      return {
        lignes,
        illisibles: illisibles.map((illisible) => {
          const { numero, code, cree_le, chargee_depuis, nombre_cycles } = parId.get(illisible.id)!;
          return { ...illisible, numero, code, cree_le, chargee_depuis, nombre_cycles };
        }),
      };
    },
    modifier: (id: string, changements: ChangementsBatterie) =>
      modifierLigne(base, TABLE, id, { ...changements, modifie_le: maintenant() }),
    /**
     * Rend `null` si l'état est écrit. Sinon, rend la question à poser et n'écrit rien : la rappeler avec
     * `confirmee`, la question à laquelle le pilote a dit oui. Décidé d'après la base, pas d'après l'écran.
     */
    changerEtat: (id: string, etat: EtatBatterie, confirmee?: CleConfirmationEtat): Promise<CleConfirmationEtat | null> =>
      base.transaction(async (tx) => {
        const [enBase] = await tx.lire<{ etat: unknown }>('SELECT etat FROM batterie WHERE id = ?', [id]);
        const actuel = ETATS_BATTERIE.find((connu) => connu === enBase?.etat) ?? null;
        const question = confirmationEtat(actuel, etat, await lireEvenements(tx, id));
        if (question !== null && question !== confirmee) return question;
        const date = maintenant();
        await modifierLigne(tx, TABLE, id, { etat, modifie_le: date });
        await inserer(tx, TABLES.evenementBatterie, {
          id: nouvelId(),
          batterie_id: id,
          type: 'etat',
          date,
          valeur: etat,
        });
        return null;
      }),
    /**
     * « Marquer chargée » maintenant : ne pas passer `depuis`, la batterie est alors toujours chargée.
     * `depuis` sert à une date choisie par le pilote, gardée telle quelle : le marquage est noté, mais
     * si elle précède un cycle ou une mise en stockage, la batterie reste non chargée.
     * Une date illisible est refusée (`RangeError`).
     */
    marquerChargee: async (id: string, depuis?: string): Promise<void> =>
      marquer(id, 'chargee', depuis === undefined ? undefined : new Date(depuis).toISOString()),
    marquerEnStockage: (id: string) => marquer(id, 'stockage'),
    /** Du plus ancien au plus récent (ordre des fonctions du domaine). */
    listerEvenements: (id: string) => lireEvenements(base, id),
    /**
     * Supprime une batterie saisie par erreur. Si elle a des cycles (même annulés) ou des mesures,
     * rien n'est effacé (`'refusee'`) : l'écran propose alors l'état « retirée ».
     */
    supprimer: (id: string): Promise<'supprimee' | 'refusee'> =>
      base.transaction(async (tx) => {
        await exigerExistence(tx, TABLE, id);
        const renvois = await tx.lire(
          `SELECT 1 FROM cycle WHERE batterie_id = ?
           UNION ALL SELECT 1 FROM resistance_interne WHERE batterie_id = ? LIMIT 1`,
          [id, id],
        );
        if (renvois.length > 0) return 'refusee';
        await tx.executer('DELETE FROM batterie WHERE id = ?', [id]);
        return 'supprimee';
      }),
  };
}
