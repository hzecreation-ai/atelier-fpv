import type { ValeurSql } from '../base';
import { inserer, TABLES, type Table } from '../tables';
import type { Contexte } from './contexte';

/**
 * Tables sous leur nom dans le fichier de sauvegarde (architecture §7), parents avant enfants :
 * l'ordre sert à l'insertion, l'ordre inverse à l'effacement.
 */
export const TABLES_PILOTE = {
  piecesPerso: TABLES.piecePerso,
  builds: TABLES.build,
  buildPieces: TABLES.buildPiece,
  quads: TABLES.quad,
  quadPieces: TABLES.quadPiece,
  quadHistorique: TABLES.quadHistorique,
  batteries: TABLES.batterie,
  cycles: TABLES.cycle,
  batteriesQuads: TABLES.batterieQuad,
  resistancesInternes: TABLES.resistanceInterne,
  evenementsBatteries: TABLES.evenementBatterie,
  reglages: TABLES.reglage,
} as const;

export type NomTable = keyof typeof TABLES_PILOTE;
export const NOMS_TABLES = Object.keys(TABLES_PILOTE) as NomTable[];

type LigneDe<T> = T extends Table<infer L> ? L : never;
/** Toutes les données du pilote ; dans chaque table, l'ordre des lignes est celui de la base. */
export type DonneesPilote = { [N in NomTable]: LigneDe<(typeof TABLES_PILOTE)[N]>[] };

/** Ligne non validée : une colonne JSON abîmée vaut `undefined`, les autres colonnes restent lisibles. */
export type LigneBrute = Record<string, unknown>;

/** Ce que l'import doit savoir de ce téléphone avant de tout effacer. */
export interface BatteriesEnPlace {
  /** `null` : illisibles. */
  batteries: LigneBrute[] | null;
  /** Dates où une batterie a été notée « Gonflée ». Vide si l'historique est illisible. */
  gonflements: { batterie_id: unknown; date: unknown }[];
}

/**
 * Lecture et remplacement de toute la base, pour l'export et l'import (SAV-1, SAV-2).
 *
 * Travaille directement sur les tables, sans passer par les autres dépôts : l'ordre d'enregistrement
 * (`rowid`, qui départage cycles et marquages de même date) est gardé quel que soit l'ordre de leurs
 * listes, et rien n'est recalculé (`chargee_depuis`, `modifie_le`…).
 */
export function depotSauvegarde({ base, nouvelId }: Contexte) {
  return {
    /** Photo cohérente de toutes les tables : aucune écriture ne s'intercale. */
    lireTout: (): Promise<Record<NomTable, LigneBrute[]>> =>
      base.transaction(async (tx) => {
        const tout = {} as Record<NomTable, LigneBrute[]>;
        for (const nom of NOMS_TABLES) {
          const table: Table<unknown> = TABLES_PILOTE[nom];
          const lignes = await tx.lire<Record<string, ValeurSql>>(`SELECT * FROM ${table.nom} ORDER BY rowid`);
          tout[nom] = lignes.map((ligne) => decoderSansEchec(table, ligne));
        }
        return tout;
      }),
    /** Ni pièce, ni build, ni quad, ni batterie, même archivés : rien à sauvegarder. */
    async estVide(): Promise<boolean> {
      const tables = [TABLES.piecePerso, TABLES.build, TABLES.quad, TABLES.batterie];
      const existe = tables.map(({ nom }) => `EXISTS (SELECT 1 FROM ${nom})`).join(' OR ');
      const [ligne] = await base.lire<{ existe: number }>(`SELECT ${existe} AS existe`);
      return ligne.existe === 0;
    },
    /** Dates de création de ce qui compte pour `estVide`, telles qu'en base : aucune, rien à sauvegarder. */
    async datesDeCreation(): Promise<string[]> {
      const tables = [TABLES.piecePerso, TABLES.build, TABLES.quad, TABLES.batterie];
      const lignes = await base.lire<{ cree_le: string }>(tables.map(({ nom }) => `SELECT cree_le FROM ${nom}`).join(' UNION '));
      return lignes.map(({ cree_le }) => cree_le);
    },
    /**
     * Efface tout puis insère les données rendues par `composer`, tout ou rien. Elles doivent déjà
     * être validées ; les contraintes de la base restent le dernier rempart.
     *
     * `composer` reçoit les batteries en place, lues **dans la transaction** : aucun changement d'état
     * ne peut se glisser entre cette lecture et le remplacement. Si une lecture échoue, rien n'est
     * remplacé, sauf avec `tolererIllisible` : `composer` reçoit alors ce qui a pu être lu.
     */
    remplacerTout: (
      composer: (enPlace: BatteriesEnPlace, nouvelId: () => string) => DonneesPilote,
      { tolererIllisible = false } = {},
    ): Promise<void> =>
      base.transaction(async (tx) => {
        const lire = async <T>(sql: string): Promise<T[] | null> => {
          try {
            return await tx.lire<T>(sql);
          } catch (erreur) {
            if (!tolererIllisible) throw erreur;
            return null;
          }
        };
        const batteries = await lire<LigneBrute>('SELECT id, code, numero, etat, chargee_depuis FROM batterie ORDER BY rowid');
        const gonflements = await lire<BatteriesEnPlace['gonflements'][number]>(
          "SELECT batterie_id, date FROM evenement_batterie WHERE type = 'etat' AND valeur = 'gonflee'",
        );
        const donnees = composer({ batteries, gonflements: gonflements ?? [] }, nouvelId);
        for (const nom of [...NOMS_TABLES].reverse()) {
          await tx.executer(`DELETE FROM ${TABLES_PILOTE[nom].nom}`);
        }
        for (const nom of NOMS_TABLES) {
          const table = TABLES_PILOTE[nom] as Table<LigneBrute>;
          // Insérées dans l'ordre du fichier : les listes de pièces suivent `rowid`.
          for (const ligne of donnees[nom]) await inserer(tx, table, { ...ligne });
        }
      }),
  };
}

function decoderSansEchec(table: Table<unknown>, ligne: Record<string, ValeurSql>): LigneBrute {
  return Object.fromEntries(
    Object.entries<string>(table.colonnes).map(([colonne, codage]) => {
      const valeur = ligne[colonne];
      if (codage !== 'json' || valeur === null) return [colonne, valeur];
      try {
        return [colonne, JSON.parse(String(valeur))];
      } catch {
        return [colonne, undefined];
      }
    }),
  );
}
