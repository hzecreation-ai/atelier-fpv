import initSqlJs from 'sql.js';

import { creerBaseSql, type BaseSql, type MoteurSql, type ValeurSql } from '@/donnees/base';
import { creerDepots, type Contexte } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';

/**
 * Chargement de sql.js, fait une fois par fichier et hors des tests, avec son propre délai (BUG-010) :
 * le premier test qui ouvrait une base le payait, jusqu'à dépasser ses 5 s sur un poste très chargé.
 * Importer ce module suffit ; il ne sert qu'aux tests.
 */
beforeAll(async () => {
  await initSqlJs();
}, 30_000);

/** Moteur sql.js (SQLite compilé en JavaScript), en mémoire. */
export async function creerMoteurSqlJs(): Promise<MoteurSql> {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  return {
    async executer(sql, parametres) {
      db.run(sql, parametres);
      return db.getRowsModified();
    },
    async lire(sql, parametres: ValeurSql[]) {
      const requete = db.prepare(sql, parametres);
      try {
        const lignes: unknown[] = [];
        while (requete.step()) lignes.push(requete.getAsObject());
        return lignes;
      } finally {
        requete.free();
      }
    },
    async executerScript(sql) {
      db.exec(sql);
    },
  };
}

/** Base vide, clés étrangères actives comme dans l'appli. */
export async function creerBaseVide(): Promise<BaseSql> {
  const base = creerBaseSql(await creerMoteurSqlJs());
  await base.executerScript('PRAGMA foreign_keys = ON');
  return base;
}

/**
 * Base migrée et dépôts, avec identifiants (`id-1`, `id-2`…) et heure prévisibles :
 * chaque lecture de l'heure avance d'une seconde. `vraieHeure` : celle du test, pour ce qui dépend du jour.
 */
export async function creerDepotsDeTest({ vraieHeure = false } = {}) {
  const base = await creerBaseVide();
  await appliquerMigrations(base);
  let ids = 0;
  let secondes = 0;
  const contexte: Contexte = {
    base,
    nouvelId: () => `id-${++ids}`,
    maintenant: () => new Date(vraieHeure ? Date.now() : Date.UTC(2026, 0, 1, 12, 0, secondes++)).toISOString(),
  };
  return { base, contexte, depots: creerDepots(contexte) };
}

export async function compterLignes(base: BaseSql, table: string): Promise<number> {
  const [ligne] = await base.lire<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`);
  return ligne.n;
}
