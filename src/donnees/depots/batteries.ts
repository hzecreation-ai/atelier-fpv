import type { Batterie, EtatBatterie, EvenementBatterie } from '@/domaine/modele/batterie';

import type { BaseSql, ValeurSql } from '../base';
import { decoderLigne, exigerExistence, inserer, lireLignes, lireParId, modifierLigne, TABLES } from '../tables';
import type { Saisie } from '../types';
import type { Contexte } from './contexte';

const TABLE = TABLES.batterie;

type Gere = 'id' | 'etat' | 'chargee_depuis' | 'cree_le' | 'modifie_le';
/** `code` et `numero` sont fournis par l'appelant (règles du domaine, ticket 010). */
export type NouvelleBatterie = Saisie<Omit<Batterie, Gere>>;
/** Ni `code` (collé sur la batterie), ni état ou charge (opérations dédiées, avec historique). */
export type ChangementsBatterie = Partial<Omit<Batterie, Gere | 'code'>>;
export type BatterieAvecCycles = Batterie & { nombre_cycles: number };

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

  /** Change la batterie et note l'événement, ensemble ou pas du tout. */
  function changerAvecEvenement(
    id: string,
    changements: Pick<Partial<Batterie>, 'etat' | 'chargee_depuis'>,
    evenement: { type: EvenementBatterie['type']; date: string; valeur?: string },
  ): Promise<void> {
    return base.transaction(async (tx) => {
      await modifierLigne(tx, TABLE, id, { ...changements, modifie_le: maintenant() });
      await inserer(tx, TABLES.evenementBatterie, { ...evenement, id: nouvelId(), batterie_id: id });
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
    /** Toutes les batteries, y compris gonflées et retirées, dans l'ordre de création. */
    async lister(): Promise<BatterieAvecCycles[]> {
      const lignes = await base.lire<Record<string, ValeurSql> & { nombre_cycles: number }>(
        `SELECT batterie.*,
           (SELECT COUNT(*) FROM cycle WHERE batterie_id = batterie.id AND annule = 0) AS nombre_cycles
         FROM batterie ORDER BY cree_le, rowid`,
      );
      return lignes.map((ligne) => ({
        ...decoderLigne<Batterie>(TABLE, ligne),
        nombre_cycles: ligne.nombre_cycles,
      }));
    },
    modifier: (id: string, changements: ChangementsBatterie) =>
      modifierLigne(base, TABLE, id, { ...changements, modifie_le: maintenant() }),
    changerEtat: (id: string, etat: EtatBatterie) =>
      changerAvecEvenement(id, { etat }, { type: 'etat', date: maintenant(), valeur: etat }),
    marquerChargee: (id: string, depuis: string = maintenant()) =>
      changerAvecEvenement(id, { chargee_depuis: depuis }, { type: 'chargee', date: depuis }),
    marquerEnStockage: (id: string) =>
      changerAvecEvenement(id, { chargee_depuis: null }, { type: 'stockage', date: maintenant() }),
    /** L'événement le plus récent d'abord. */
    listerEvenements: (id: string) =>
      lireLignes(base, TABLES.evenementBatterie, 'WHERE batterie_id = ? ORDER BY date DESC, rowid DESC', [id]),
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
