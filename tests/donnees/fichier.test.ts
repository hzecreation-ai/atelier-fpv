/**
 * @jest-environment node
 *
 * Base sur un vrai fichier (SQLite de Node), en WAL : ce que sql.js, en mémoire, ne peut pas montrer.
 */
import { creerBaseSql, type ValeurSql } from '@/donnees/base';
import { appliquerMigrations, lireVersion } from '@/donnees/migrations';
import { MIGRATION_001 } from '@/donnees/sql/001';

interface BaseNode {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...p: ValeurSql[]): { changes: number | bigint };
    all(...p: ValeurSql[]): unknown[];
  };
  close(): void;
}

// Modules de Node chargés ainsi pour ne pas ajouter ses types globaux à tout le projet.
const { spawnSync } = jest.requireActual<{
  spawnSync(commande: string, args: string[], options: object): { stdout: string };
}>('node:child_process');
const { mkdtempSync, rmSync } = jest.requireActual<{
  mkdtempSync(prefixe: string): string;
  rmSync(chemin: string, options: object): void;
}>('node:fs');
const { tmpdir } = jest.requireActual<{ tmpdir(): string }>('node:os');
const { join } = jest.requireActual<{ join(...morceaux: string[]): string }>('node:path');
const { execPath } = jest.requireActual<{ execPath: string }>('node:process');
const { DatabaseSync } = jest.requireActual<{ DatabaseSync: new (chemin: string) => BaseNode }>('node:sqlite');

const REGLAGES = 'PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;';

let dossier: string;
let fichier: string;
beforeEach(() => {
  dossier = mkdtempSync(join(tmpdir(), 'atelier-fpv-'));
  fichier = join(dossier, 'essai.db');
});
afterEach(() => rmSync(dossier, { recursive: true, force: true }));

function ouvrir() {
  const db = new DatabaseSync(fichier);
  db.exec(REGLAGES);
  const base = creerBaseSql({
    executer: async (sql, p) => Number(db.prepare(sql).run(...p).changes),
    lire: async (sql, p) => db.prepare(sql).all(...p),
    executerScript: async (sql) => db.exec(sql),
  });
  return { db, base };
}

/** Exécute du SQL dans un autre processus, tué net sans fermer la base. */
function executerPuisTuer(sql: string) {
  const code = `
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(process.argv[1]);
    db.exec(process.argv[2]);
    process.stdout.write('pret');
    process.kill(process.pid, 'SIGKILL');`;
  const resultat = spawnSync(execPath, ['-e', code, fichier, REGLAGES + sql], { encoding: 'utf8' });
  expect(resultat.stdout).toBe('pret');
}

describe('base sur fichier, processus tué', () => {
  it('reprend une migration interrompue au milieu', async () => {
    const moitie = MIGRATION_001.slice(0, MIGRATION_001.indexOf('CREATE TABLE batterie ('));
    executerPuisTuer(`BEGIN IMMEDIATE; ${moitie}; PRAGMA user_version = 1;`);
    const { db, base } = ouvrir();
    expect(await lireVersion(base)).toBe(0);
    expect(await base.lire('SELECT name FROM sqlite_master')).toEqual([]);
    await appliquerMigrations(base);
    expect(await lireVersion(base)).toBe(1);
    expect(await base.lire('PRAGMA journal_mode')).toEqual([{ journal_mode: 'wal' }]);
    db.close();
  });

  it('garde une écriture validée, oublie la transaction en cours', async () => {
    const premiere = ouvrir();
    await appliquerMigrations(premiere.base);
    premiere.db.close();
    executerPuisTuer(`
      INSERT INTO reglage VALUES ('valide', '1');
      BEGIN IMMEDIATE; INSERT INTO reglage VALUES ('en_cours', '1');`);
    const { db, base } = ouvrir();
    expect(await base.lire('SELECT cle FROM reglage')).toEqual([{ cle: 'valide' }]);
    expect(await base.lire('PRAGMA integrity_check')).toEqual([{ integrity_check: 'ok' }]);
    db.close();
  });
});
