/**
 * @jest-environment node
 *
 * Revue du ticket 047 : passage de la version 1 à la version 2 sur un vrai fichier (SQLite de Node),
 * avec des valeurs limites, une panne à chaque étape et une base plus récente que l'appli.
 */
import { creerBaseSql, type BaseSql, type MoteurSql, type ValeurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { type LigneBrute, NOMS_TABLES, type NomTable, TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import { appliquerMigrations, lireVersion } from '@/donnees/migrations';
import { MIGRATIONS } from '@/donnees/sql';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { CHEMIN_PHOTO, PHOTO } from '../jeux/atelier';
import reference from '../sauvegarde/reference-v1.json';

interface BaseNode {
  exec(sql: string): void;
  prepare(sql: string): { run(...p: ValeurSql[]): { changes: number | bigint }; all(...p: ValeurSql[]): unknown[] };
  close(): void;
}
const { DatabaseSync } = jest.requireActual<{ DatabaseSync: new (chemin: string) => BaseNode }>('node:sqlite');
const { mkdtempSync, rmSync } = jest.requireActual<{
  mkdtempSync(prefixe: string): string;
  rmSync(chemin: string, options: object): void;
}>('node:fs');
const { tmpdir } = jest.requireActual<{ tmpdir(): string }>('node:os');
const { join } = jest.requireActual<{ join(...morceaux: string[]): string }>('node:path');

const V1 = MIGRATIONS.slice(0, 1);
const V2 = MIGRATIONS.slice(0, 2);
const NOUVELLES: Readonly<Record<string, string>> = { build: 'poussee_saisie_pour', quad: 'poids_pese_le', batterie: 'chimie' };

let dossier: string;
let ouvertes: BaseNode[];
beforeEach(() => {
  dossier = mkdtempSync(join(tmpdir(), 'atelier-fpv-047-'));
  ouvertes = [];
});
afterEach(() => {
  for (const db of ouvertes) db.close();
  rmSync(dossier, { recursive: true, force: true });
});

/** `avant` est appelé avant chaque script : il peut le noter, ou échouer à sa place. */
function ouvrir(fichier: string, avant: (sql: string) => void = () => undefined): BaseSql {
  const db = new DatabaseSync(join(dossier, fichier));
  ouvertes.push(db);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;');
  const moteur: MoteurSql = {
    executer: async (sql, p) => Number(db.prepare(sql).run(...p).changes),
    lire: async (sql, p) => db.prepare(sql).all(...p),
    executerScript: async (sql) => {
      avant(sql);
      db.exec(sql);
    },
  };
  return creerBaseSql(moteur);
}

async function inserer(base: BaseSql, table: string, ligne: LigneBrute) {
  const valeurs = Object.values(ligne).map((v) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : v) as ValeurSql);
  await base.executer(`INSERT INTO ${table} (${Object.keys(ligne)}) VALUES (${valeurs.map(() => '?')})`, valeurs);
}

/** Base de version 1 : la sauvegarde de référence, puis des valeurs limites, écrites sans les dépôts. */
async function remplirV1(base: BaseSql) {
  await appliquerMigrations(base, V1);
  const donnees = reference.donnees as unknown as Record<NomTable, LigneBrute[]>;
  for (const table of NOMS_TABLES) for (const ligne of donnees[table]) await inserer(base, TABLES_PILOTE[table].nom, ligne);
  // Une ligne effacée laisse un trou dans `rowid`, qui départage les cycles de même date.
  await inserer(base, 'reglage', { cle: 'efface', valeur: 'x' });
  await base.executer("DELETE FROM reglage WHERE cle = 'efface'");
  await inserer(base, 'build', { id: 'limite', nom: '', notes: '', poussee_saisie_g: 5e-324, cree_le: '', modifie_le: 'pas une date' });
  await inserer(base, 'quad', { id: 'limite', nom: "'); DROP TABLE quad; --\u2028\u{1F681}", poids_pese_g: 612.3000000000001, cree_le: 'd', modifie_le: 'd', archive: 1 });
  await inserer(base, 'batterie', { id: 'limite', code: 'LIMITE22', numero: ' ', nom: 'LiHV 6S', s: 6, capacite_mah: 9007199254740991, c: 0.1, prix_centimes: 0, poids_g: 0, etat: 'gonflee', cree_le: 'd', modifie_le: 'd' });
}

/** Toutes les valeurs des colonnes demandées, avec leur type et leur écriture exacte. */
async function relever(base: BaseSql, colonnes: Record<string, string[]>) {
  const releve: Record<string, unknown[]> = {};
  for (const [table, noms] of Object.entries(colonnes)) {
    const champs = noms.map((c) => `typeof(${c}) || ' ' || quote(${c}) AS ${c}`).join(', ');
    releve[table] = await base.lire(`SELECT rowid AS rang, ${champs} FROM ${table} ORDER BY rowid`);
  }
  return releve;
}

async function lireColonnes(base: BaseSql) {
  const colonnes: Record<string, string[]> = {};
  for (const nom of NOMS_TABLES) {
    const table = TABLES_PILOTE[nom].nom;
    colonnes[table] = (await base.lire<{ name: string }>(`PRAGMA table_info(${table})`)).map((c) => c.name);
  }
  return colonnes;
}

const lireIndex = (base: BaseSql) => base.lire("SELECT name, tbl_name, sql FROM sqlite_master WHERE type = 'index' ORDER BY name");

async function verifierV2(base: BaseSql, colonnesV1: Record<string, string[]>, avant: Record<string, unknown[]>) {
  expect(await lireVersion(base)).toBe(2);
  expect(await relever(base, colonnesV1)).toEqual(avant);
  for (const [table, colonne] of Object.entries(NOUVELLES)) {
    expect(await base.lire(`SELECT DISTINCT typeof(${colonne}) AS type FROM ${table}`)).toEqual([{ type: 'null' }]);
  }
  expect(await base.lire('PRAGMA integrity_check')).toEqual([{ integrity_check: 'ok' }]);
  expect(await base.lire('PRAGMA foreign_key_check')).toEqual([]);
}

describe('base de version 1 déjà remplie', () => {
  it('chaque valeur, son type, le rang des lignes, les index et les contraintes sont gardés', async () => {
    const base = ouvrir('v1.db');
    await remplirV1(base);
    const colonnes = await lireColonnes(base);
    const avant = await relever(base, colonnes);
    const index = await lireIndex(base);
    expect(Object.values(avant).every((lignes) => lignes.length > 0)).toBe(true);

    await appliquerMigrations(base, V2);
    await verifierV2(base, colonnes, avant);
    expect(await lireIndex(base)).toEqual(index);
    // « LiHV 6S » dans le nom ne remplit pas le type de batterie ; une colonne d'avant garde sa contrainte.
    await expect(base.executer("UPDATE batterie SET etat = 'neuve' WHERE id = 'limite'")).rejects.toThrow(/CHECK/);
    await expect(base.executer("UPDATE batterie SET chimie = 'LiPo' WHERE id = 'limite'")).rejects.toThrow(/CHECK/);
    await expect(base.executer("UPDATE quad SET build_origine_id = 'absent'")).rejects.toThrow(/FOREIGN KEY/);
  });

  it('panne avant chaque commande de la migration : version 1 intacte, puis mise à jour à l’ouverture suivante', async () => {
    const complet: string[] = [];
    const temoin = ouvrir('temoin.db', (sql) => complet.push(sql));
    await remplirV1(temoin);
    complet.length = 0;
    await appliquerMigrations(temoin, V2);
    expect(complet).toEqual(['BEGIN IMMEDIATE', MIGRATIONS[1].sql, 'PRAGMA user_version = 2', 'COMMIT']);

    for (let etape = 0; etape < complet.length; etape += 1) {
      const fichier = `panne-${etape}.db`;
      const neuve = ouvrir(fichier);
      await remplirV1(neuve);
      const colonnes = await lireColonnes(neuve);
      const avant = await relever(neuve, colonnes);

      let n = 0;
      const enPanne = ouvrir(fichier, (sql) => {
        if (sql !== 'ROLLBACK' && n++ === etape) throw new Error('panne');
      });
      await expect(appliquerMigrations(enPanne, V2)).rejects.toThrow('panne');
      const reprise = ouvrir(fichier);
      expect(await lireVersion(reprise)).toBe(1);
      expect(await lireColonnes(reprise)).toEqual(colonnes);
      expect(await relever(reprise, colonnes)).toEqual(avant);
      await appliquerMigrations(reprise, V2);
      await verifierV2(reprise, colonnes, avant);
    }
  });

  it('panne après chacune des trois colonnes : aucune ne reste', async () => {
    const base = ouvrir('milieu.db');
    await remplirV1(base);
    const colonnes = await lireColonnes(base);
    const avant = await relever(base, colonnes);
    const instructions = MIGRATIONS[1].sql.split(';').filter((s) => s.includes('ALTER TABLE'));
    expect(instructions).toHaveLength(3);
    for (let k = 1; k <= 3; k += 1) {
      const sql = `${instructions.slice(0, k).join(';')}; SELECT * FROM table_absente;`;
      await expect(appliquerMigrations(base, [...V1, { version: 2, sql }])).rejects.toThrow('table_absente');
      expect(await lireVersion(base)).toBe(1);
      expect(await lireColonnes(base)).toEqual(colonnes);
    }
    await appliquerMigrations(base, V2);
    await verifierV2(base, colonnes, avant);
  });
});

it('base déjà en version 2 : aucune commande n’est exécutée, les valeurs saisies restent', async () => {
  const base = ouvrir('v2.db');
  await remplirV1(base);
  await appliquerMigrations(base, V2);
  await base.executer("UPDATE batterie SET chimie = 'lihv' WHERE id = 'limite'");
  const colonnes = await lireColonnes(base);
  const avant = await relever(base, colonnes);
  const scripts: string[] = [];
  const reouverte = ouvrir('v2.db', (sql) => scripts.push(sql));
  await appliquerMigrations(reouverte, V2);
  expect(scripts).toEqual([]);
  expect(await relever(reouverte, colonnes)).toEqual(avant);
});

it('base plus récente que l’appli : refusée sans rien exécuter ni changer', async () => {
  const base = ouvrir('v3.db');
  await remplirV1(base);
  await appliquerMigrations(base, [...V2, { version: 3, sql: 'ALTER TABLE quad ADD COLUMN futur TEXT' }]);
  const colonnes = await lireColonnes(base);
  const avant = await relever(base, colonnes);
  for (const migrations of [V1, V2]) {
    const scripts: string[] = [];
    const ancienne = ouvrir('v3.db', (sql) => scripts.push(sql));
    await expect(appliquerMigrations(ancienne, migrations)).rejects.toThrow('plus récente');
    expect(scripts).toEqual([]);
    expect(await lireVersion(ancienne)).toBe(3);
    expect(await relever(ancienne, colonnes)).toEqual(avant);
  }
});

it('mettre la base à jour ou importer le fichier de version 1 donne la même sauvegarde', async () => {
  const contexte = (base: BaseSql) => ({ base, nouvelId: () => 'x', maintenant: () => '2026-12-26T08:00:00.000Z' });
  const exporter = async (base: BaseSql) => {
    const { contenu, manques } = await exporterSauvegarde(creerDepots(contexte(base)), {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: reference.exporteLe, momentLocal: { jour: 20_812, heure_ms: 0 },
      photos: new Map([['id-9', PHOTO]]),
    });
    expect(manques).toEqual([]);
    const { donnees } = JSON.parse(contenu) as { donnees: Record<string, { cle?: string }[]> };
    // Seul réglage que l'import remplace.
    return { ...donnees, reglages: donnees.reglages.filter((r) => r.cle !== 'derniere_sauvegarde') };
  };
  const migree = ouvrir('migree.db');
  await appliquerMigrations(migree, V1);
  const donnees = reference.donnees as unknown as Record<NomTable, LigneBrute[]>;
  for (const table of NOMS_TABLES) for (const ligne of donnees[table]) await inserer(migree, TABLES_PILOTE[table].nom, ligne);
  await appliquerMigrations(migree);

  const importee = ouvrir('importee.db');
  await appliquerMigrations(importee);
  const analyse = analyserSauvegarde(JSON.stringify(reference));
  if (!analyse.valide) throw new Error(analyse.refus);
  await importerSauvegarde(creerDepots(contexte(importee)), analyse, {
    cheminsPhotos: new Map([['id-9', CHEMIN_PHOTO]]), maintenant: '2026-12-26T08:00:00.000Z',
  });
  expect(await exporter(migree)).toEqual(await exporter(importee));
});
