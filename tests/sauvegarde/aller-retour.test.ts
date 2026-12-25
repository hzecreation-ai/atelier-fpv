import { chargeeDepuis } from '@/domaine/batteries/charge';
import type { BaseSql } from '@/donnees/base';
import { TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import { TABLES } from '@/donnees/tables';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { SCHEMAS_LIGNES } from '@/sauvegarde/format';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';
import { CHEMIN_PHOTO, PHOTO, remplirAtelier } from '../jeux/atelier';

import reference from './reference-v1.json';

type Atelier = Awaited<ReturnType<typeof creerDepotsDeTest>>;

const OPTIONS = { versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z' };

/** Contenu brut de toutes les tables réellement présentes, dans l'ordre d'enregistrement. */
async function vider(base: BaseSql) {
  const tables = await base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
  const contenu: Record<string, unknown[]> = {};
  for (const { name } of tables) contenu[name] = await base.lire(`SELECT * FROM ${name} ORDER BY rowid`);
  return contenu;
}

function lireValide(contenu: string) {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(JSON.stringify(analyse.refus));
  return analyse.sauvegarde;
}

let source: Atelier;
let jeu: Awaited<ReturnType<typeof remplirAtelier>>;
const exporter = (atelier = source) =>
  exporterSauvegarde(atelier.depots, { ...OPTIONS, photos: new Map([[jeu.quad.id, PHOTO]]) });
const chemins = () => new Map([[jeu.quad.id, CHEMIN_PHOTO]]);
/** Exporte `source` puis l'importe dans une base neuve. */
async function transferer() {
  const sauvegarde = lireValide((await exporter()).contenu);
  const cible = await creerDepotsDeTest();
  await importerSauvegarde(cible.depots, sauvegarde, chemins());
  return cible;
}

beforeEach(async () => {
  source = await creerDepotsDeTest();
  jeu = await remplirAtelier(source.depots);
});

describe('aller-retour', () => {
  it('base remplie dans toutes les tables → fichier → base vide : bases identiques', async () => {
    const avant = await vider(source.base);
    expect(Object.keys(avant)).toHaveLength(12);
    for (const lignes of Object.values(avant)) expect(lignes.length).toBeGreaterThan(0);

    const { contenu, nomFichier, signalements, photosAbsentes } = await exporter();
    expect({ nomFichier, signalements, photosAbsentes }).toEqual({
      nomFichier: 'atelier-fpv-2026-12-25.atelierfpv.json',
      signalements: [],
      photosAbsentes: [],
    });
    const sauvegarde = lireValide(contenu);
    expect(sauvegarde.photos).toEqual({ [jeu.quad.id]: PHOTO });

    const cible = await creerDepotsDeTest();
    await importerSauvegarde(cible.depots, sauvegarde, chemins());
    expect(await vider(cible.base)).toEqual(avant);
    expect(await vider(source.base)).toEqual(avant);
    // Un second export rend exactement le même fichier.
    expect((await exporter(cible)).contenu).toBe(contenu);
  });

  it('garde l’ordre des pièces, même si les identifiants sont dans un autre ordre', async () => {
    const pieces = (await source.depots.builds.listerPieces(jeu.build.id)).map((p) => p.id);
    await source.base.executer("UPDATE build_piece SET id = 'zzz' WHERE id = ?", [pieces[0]]);
    const cible = await transferer();
    const relues = (await cible.depots.builds.listerPieces(jeu.build.id)).map((p) => p.id);
    expect(relues).toEqual(['zzz', ...pieces.slice(1)]);
  });

  it('base vide : fichier valable, qui vide la base cible', async () => {
    const vide = await creerDepotsDeTest();
    const { contenu } = await exporter(vide);
    await importerSauvegarde(source.depots, lireValide(contenu), new Map());
    for (const lignes of Object.values(await vider(source.base))) expect(lignes).toEqual([]);
  });

  it('remplace complètement les données en place, sans fusion', async () => {
    const { contenu } = await exporter();
    const attendu = await vider(source.base);
    await source.depots.builds.creer({ nom: 'Créé après la sauvegarde' });
    await source.depots.batteries.modifier(jeu.b1.id, { numero: 'B-999' });
    await importerSauvegarde(source.depots, lireValide(contenu), chemins());
    expect(await vider(source.base)).toEqual(attendu);
  });

  it('fonctionne aussi dans une transaction en cours, avec les dépôts reçus', async () => {
    const sauvegarde = lireValide((await exporter()).contenu);
    const cible = await creerDepotsDeTest();
    await cible.depots.enTransaction((depots) => importerSauvegarde(depots, sauvegarde, chemins()));
    expect(await vider(cible.base)).toEqual(await vider(source.base));
  });
});

describe('marque « chargée » (raccord avec le ticket 035)', () => {
  const evenements = async ({ base }: Atelier) =>
    (await vider(base)).evenement_batterie as Parameters<typeof chargeeDepuis>[0];

  it('l’événement « chargée » voyage avec la batterie : « +1 » puis « -1 » après l’import garde la date', async () => {
    const depuis = (await source.depots.batteries.lire(jeu.b1.id))?.chargee_depuis;
    expect(depuis).toEqual(expect.any(String));
    const avant = await evenements(source);
    expect(avant.filter((e) => e.type === 'chargee')).toHaveLength(1);

    // Réimport sur le même téléphone : l'horloge de test continue après la charge.
    await importerSauvegarde(source.depots, lireValide((await exporter()).contenu), chemins());
    const apres = await evenements(source);
    expect(apres).toEqual(avant);
    expect(chargeeDepuis(apres, [], jeu.b1.id)).toBe(depuis);

    await source.depots.cycles.ajouter(jeu.b1.id);
    await source.depots.cycles.annulerDernier(jeu.b1.id);
    expect((await source.depots.batteries.lire(jeu.b1.id))?.chargee_depuis).toBe(depuis);
  });

  it('à date égale, l’ordre d’enregistrement des événements et des cycles est gardé', async () => {
    const date = '2026-12-24T10:00:00.000Z';
    // Identifiants décroissants : un tri par identifiant ou par date se verrait.
    for (const [id, type] of [['z', 'stockage'], ['y', 'chargee'], ['x', 'stockage'], ['w', 'chargee']]) {
      await source.base.executer(
        'INSERT INTO evenement_batterie (id, batterie_id, date, type) VALUES (?, ?, ?, ?)', [id, jeu.b2.id, date, type],
      );
    }
    for (const [id, quand] of [['z', date], ['y', date], ['x', '2026-12-01T10:00:00.000Z']]) {
      await source.base.executer('INSERT INTO cycle (id, batterie_id, date) VALUES (?, ?, ?)', [id, jeu.b2.id, quand]);
    }
    const cible = await transferer();
    const contenu = await vider(cible.base);
    const ids = (table: string) => (contenu[table] as { id: string }[]).map((l) => l.id);
    expect(ids('evenement_batterie').slice(-4)).toEqual(['z', 'y', 'x', 'w']);
    expect(ids('cycle').slice(-3)).toEqual(['z', 'y', 'x']);
    expect(chargeeDepuis(await evenements(cible), [], jeu.b2.id)).toBe(date);
  });

  it('l’import ne recalcule rien, même si la fiche ne suit pas son historique', async () => {
    await source.base.executer('UPDATE batterie SET chargee_depuis = ? WHERE id = ?', ['2026-12-23T08:00:00.000Z', jeu.b2.id]);
    await source.base.executer('UPDATE batterie SET chargee_depuis = NULL WHERE id = ?', [jeu.b1.id]);
    const cible = await transferer();
    expect((await vider(cible.base)).batterie).toEqual((await vider(source.base)).batterie);
  });
});

describe('tout ou rien', () => {
  it('erreur sur la dernière table : la base garde ses données et reste utilisable', async () => {
    const sauvegarde = lireValide((await exporter()).contenu);
    const cible = await creerDepotsDeTest();
    await cible.depots.builds.creer({ nom: 'À garder' });
    await cible.depots.reglages.ecrire('jours_rappel_stockage', '5');
    await cible.base.executerScript(
      "CREATE TRIGGER panne BEFORE INSERT ON reglage BEGIN SELECT RAISE(ABORT, 'disque plein'); END",
    );
    const avant = await vider(cible.base);
    await expect(importerSauvegarde(cible.depots, sauvegarde, chemins())).rejects.toThrow('disque plein');
    expect(await vider(cible.base)).toEqual(avant);

    await cible.base.executerScript('DROP TRIGGER panne');
    await importerSauvegarde(cible.depots, sauvegarde, chemins());
    expect(await vider(cible.base)).toEqual(await vider(source.base));
  });

  it('photo du fichier oubliée par l’appelant : erreur avant toute écriture', async () => {
    const sauvegarde = lireValide((await exporter()).contenu);
    const avant = await vider(source.base);
    await expect(importerSauvegarde(source.depots, sauvegarde, new Map())).rejects.toThrow('Photo');
    expect(await vider(source.base)).toEqual(avant);
  });

  it('ne reprend jamais le chemin de photo écrit dans le fichier', async () => {
    const { contenu } = await exporter();
    const sauvegarde = lireValide(contenu.replace(CHEMIN_PHOTO, '../../databases/atelier.db'));
    await importerSauvegarde(source.depots, sauvegarde, new Map([[jeu.quad.id, null]]));
    expect((await source.depots.quads.lire(jeu.quad.id))?.photo_chemin).toBeNull();
  });
});

describe('export d’une base abîmée : tout est signalé', () => {
  const abimer = async (sql: string) => {
    await source.base.executerScript(`PRAGMA ignore_check_constraints = ON; PRAGMA foreign_keys = OFF; ${sql}`);
    const resultat = await exporter();
    return { ...resultat, donnees: lireValide(resultat.contenu).donnees };
  };

  it('pièce perso au JSON illisible : gardée sans ses caractéristiques, comme les pièces qui y renvoient', async () => {
    const { signalements, donnees } = await abimer(
      `UPDATE piece_perso SET caracteristiques = '{abîmé' WHERE id = '${jeu.moteur.id}'`,
    );
    expect(signalements).toEqual([
      { table: 'piecesPerso', id: jeu.moteur.id, champ: 'caracteristiques', effet: 'champ_vide' },
    ]);
    expect(donnees.piecesPerso[0]).toMatchObject({ nom: jeu.moteur.nom, poids_g: 32.5, caracteristiques: {} });
    expect(donnees.buildPieces).toHaveLength(4);
  });

  it('instantané illisible : ligne écartée et signalée', async () => {
    const { signalements, donnees } = await abimer("UPDATE quad_piece SET instantane = '{' WHERE role = 'chassis'");
    expect(signalements).toEqual([
      { table: 'quadPieces', id: expect.any(String), champ: 'instantane', effet: 'ligne_ecartee' },
    ]);
    expect(donnees.quadPieces.map((p) => p.role)).toEqual(['divers', 'moteur']);
  });

  it('historique : un instantané illisible sur deux est vidé, la ligne reste', async () => {
    const { signalements, donnees } = await abimer("UPDATE quad_historique SET piece_retiree = '{'");
    expect(signalements).toMatchObject([{ table: 'quadHistorique', champ: 'piece_retiree', effet: 'champ_vide' }]);
    expect(donnees.quadHistorique[0].piece_posee).toMatchObject({ nom: 'Neuf' });
  });

  it.each(['1e999', '-1e999'])('nombre infini (%s) : champ vidé, jamais écrit', async (infini) => {
    const { signalements, donnees } = await abimer(`UPDATE batterie SET poids_g = ${infini} WHERE id = '${jeu.b1.id}'`);
    expect(signalements).toEqual([{ table: 'batteries', id: jeu.b1.id, champ: 'poids_g', effet: 'champ_vide' }]);
    expect(donnees.batteries[0].poids_g).toBeNull();
  });

  it('nombre infini caché dans un instantané : ligne écartée', async () => {
    const { signalements } = await abimer(`UPDATE quad_piece SET instantane = '{"x":[1e999]}' WHERE role = 'divers'`);
    expect(signalements).toMatchObject([{ table: 'quadPieces', champ: 'instantane', effet: 'ligne_ecartee' }]);
  });

  it('état inconnu : la batterie et tout ce qui en dépend sont écartés et signalés un par un', async () => {
    const { signalements, donnees } = await abimer(`UPDATE batterie SET etat = 'neuve' WHERE id = '${jeu.b1.id}'`);
    expect(donnees.batteries.map((b) => b.id)).toEqual([jeu.b2.id]);
    expect(signalements[0]).toEqual({ table: 'batteries', id: jeu.b1.id, champ: 'etat', effet: 'ligne_ecartee' });
    const parTable = signalements.map((s) => s.table);
    expect(parTable.filter((t) => t === 'cycles')).toHaveLength(2);
    expect(parTable.filter((t) => t === 'resistancesInternes')).toHaveLength(2);
    expect(parTable.filter((t) => t === 'evenementsBatteries')).toHaveLength(1);
    expect(signalements).toContainEqual({
      table: 'batteriesQuads', id: `${jeu.b1.id}/${jeu.quad.id}`, champ: 'batterie_id', effet: 'ligne_ecartee',
    });
    expect(donnees.cycles).toEqual([]);
  });

  it('renvoi facultatif vers une ligne absente : le cycle reste compté', async () => {
    const { signalements, donnees } = await abimer("UPDATE cycle SET quad_id = 'disparu' WHERE quad_id IS NOT NULL");
    expect(signalements).toMatchObject([{ table: 'cycles', champ: 'quad_id', effet: 'champ_vide' }]);
    expect(donnees.cycles).toHaveLength(2);
  });

  it('photo absente ou abîmée : signalée', async () => {
    const sans = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map() });
    expect(sans.photosAbsentes).toEqual([jeu.quad.id]);
    const abimee = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map([[jeu.ancien.id, 'pas une photo']]) });
    expect(abimee.photosAbsentes).toEqual([jeu.quad.id, jeu.ancien.id]);
    expect(lireValide(abimee.contenu).photos).toEqual({});
  });

  it('refuse de rendre un fichier que l’import refuserait', async () => {
    const photos = new Map([[jeu.quad.id, PHOTO]]);
    await expect(exporterSauvegarde(source.depots, { ...OPTIONS, exporteLe: 'hier', photos })).rejects.toThrow('non relisible');
  });
});

describe('évolution du format', () => {
  it('toutes les tables et toutes leurs colonnes sont dans le format', () => {
    expect(new Set(Object.values(TABLES_PILOTE))).toEqual(new Set(Object.values(TABLES)));
    for (const [nom, table] of Object.entries(TABLES_PILOTE)) {
      const { shape } = SCHEMAS_LIGNES[nom as keyof typeof SCHEMAS_LIGNES];
      expect(Object.keys(shape)).toEqual(Object.keys(table.colonnes));
    }
  });

  /** Ne jamais régénérer ce fichier : c'est la sauvegarde d'un pilote restée sur l'ancienne version. */
  it('une sauvegarde de version 1 s’importe toujours', async () => {
    const sauvegarde = lireValide(JSON.stringify(reference));
    const cible = await creerDepotsDeTest();
    await importerSauvegarde(cible.depots, sauvegarde, new Map(Object.keys(sauvegarde.photos).map((id) => [id, 'p.jpg'])));
    expect(await compterLignes(cible.base, 'batterie')).toBe(2);
    expect(await cible.depots.batteries.trouverParCode('ABCDEFG2')).toMatchObject({ numero: 'B-001' });
  });
});
