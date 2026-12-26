import { chargeeDepuis } from '@/domaine/batteries/charge';
import { MS_PAR_HEURE, MS_PAR_JOUR } from '@/domaine/batteries/fuseau';
import type { BaseSql } from '@/donnees/base';
import { TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import { TABLES } from '@/donnees/tables';
import { ErreurExportTropGros, exporterSauvegarde } from '@/sauvegarde/export';
import { SCHEMAS_LIGNES } from '@/sauvegarde/format';
import { i18n } from '@/i18n';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';
import { CHEMIN_PHOTO, PHOTO, remplirAtelier } from '../jeux/atelier';

import reference from './reference-v1.json';
import reference2 from './reference-v2.json';

type Atelier = Awaited<ReturnType<typeof creerDepotsDeTest>>;

const EXPORTE_LE = '2026-12-25T20:15:00.000Z';
/** 21 h 15 à Paris. */
const MOMENT_LOCAL = { jour: Date.UTC(2026, 11, 25) / MS_PAR_JOUR, heure_ms: 21.25 * MS_PAR_HEURE };
const OPTIONS = { versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: EXPORTE_LE, momentLocal: MOMENT_LOCAL };
const MAINTENANT = '2026-12-26T08:00:00.000Z';

/** Contenu brut de toutes les tables réellement présentes, dans l'ordre d'enregistrement. */
async function vider(base: BaseSql) {
  const tables = await base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name");
  const contenu: Record<string, unknown[]> = {};
  for (const { name } of tables) contenu[name] = await base.lire(`SELECT * FROM ${name} ORDER BY rowid`);
  return contenu;
}

/** Contenu attendu après l'import d'un fichier complet : tout est identique, sauf la date de dernière sauvegarde. */
async function attenduApresImport(base: BaseSql) {
  const contenu = await vider(base);
  const reglages = (contenu.reglage as { cle: string }[]).filter((r) => r.cle !== 'derniere_sauvegarde');
  return { ...contenu, reglage: [...reglages, { cle: 'derniere_sauvegarde', valeur: EXPORTE_LE }] };
}

function lireValide(contenu: string) {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

let source: Atelier;
let jeu: Awaited<ReturnType<typeof remplirAtelier>>;
const exporter = (atelier = source) =>
  exporterSauvegarde(atelier.depots, { ...OPTIONS, photos: new Map([[jeu.quad.id, PHOTO]]) });
const chemins = () => ({ cheminsPhotos: new Map([[jeu.quad.id, CHEMIN_PHOTO]]), maintenant: MAINTENANT });
const AUCUNE_PHOTO = { cheminsPhotos: new Map(), maintenant: MAINTENANT };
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

    const { contenu, nomFichier, manques } = await exporter();
    expect(nomFichier).toBe('atelier-fpv-2026-12-25-2115.atelierfpv.json');
    expect(manques).toEqual([]);
    const analyse = lireValide(contenu);
    expect(analyse).toMatchObject({ dejaNotes: [], trouves: [] });
    expect(analyse.sauvegarde.photos).toEqual({ [jeu.quad.id]: PHOTO });

    const cible = await creerDepotsDeTest();
    await importerSauvegarde(cible.depots, analyse, chemins());
    expect(await vider(cible.base)).toEqual(await attenduApresImport(source.base));
    expect(await vider(source.base)).toEqual(avant);
    // Un second aller-retour ne change plus rien.
    const second = lireValide((await exporter(cible)).contenu);
    await importerSauvegarde(source.depots, second, chemins());
    expect(await vider(source.base)).toEqual(await vider(cible.base));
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
    const analyse = lireValide(contenu);
    expect(analyse).toMatchObject({ dejaNotes: [], trouves: [] });
    await importerSauvegarde(source.depots, analyse, AUCUNE_PHOTO);
    const { reglage, ...autres } = await vider(source.base);
    for (const lignes of Object.values(autres)) expect(lignes).toEqual([]);
    expect(reglage).toEqual([{ cle: 'derniere_sauvegarde', valeur: EXPORTE_LE }]);
  });

  it('remplace complètement les données en place, sans fusion', async () => {
    const { contenu } = await exporter();
    const attendu = await attenduApresImport(source.base);
    await source.depots.builds.creer({ nom: 'Créé après la sauvegarde' });
    await source.depots.batteries.modifier(jeu.b1.id, { numero: 'B-999' });
    await importerSauvegarde(source.depots, lireValide(contenu), chemins());
    expect(await vider(source.base)).toEqual(attendu);
  });

  it('fonctionne aussi dans une transaction en cours, avec les dépôts reçus', async () => {
    const sauvegarde = lireValide((await exporter()).contenu);
    const cible = await creerDepotsDeTest();
    await cible.depots.enTransaction((depots) => importerSauvegarde(depots, sauvegarde, chemins()));
    expect(await vider(cible.base)).toEqual(await attenduApresImport(source.base));
  });
});

describe('réglages', () => {
  const derniere = (atelier: Atelier) => atelier.depots.reglages.lire('derniere_sauvegarde');
  beforeEach(() => source.depots.reglages.ecrire('derniere_sauvegarde', '2025-01-01T00:00:00.000Z'));

  it('dernière sauvegarde = date du fichier, les autres réglages sont repris', async () => {
    const cible = await transferer();
    expect(await derniere(cible)).toBe(EXPORTE_LE);
    expect(await cible.depots.reglages.lire('jours_rappel_stockage')).toBe('3');
    expect(await cible.depots.reglages.lire('rappel_sauvegarde')).toBe('mensuel');
  });

  it('fichier daté du futur : heure de l’import', async () => {
    const analyse = lireValide((await exporter()).contenu);
    await importerSauvegarde(source.depots, analyse, { ...chemins(), maintenant: '2026-12-25T20:14:59.999Z' });
    expect(await derniere(source)).toBe('2026-12-25T20:14:59.999Z');
  });

  it('un manque, trouvé ou déjà noté : date effacée', async () => {
    const { contenu } = await exporter();
    await importerSauvegarde(source.depots, lireValide(contenu.replace('"poids_pese_g":612.3', '"poids_pese_g":"?"')), chemins());
    expect(await derniere(source)).toBeNull();

    await source.depots.reglages.ecrire('derniere_sauvegarde', '2025-01-01T00:00:00.000Z');
    const incomplet = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map() });
    await importerSauvegarde(source.depots, lireValide(incomplet.contenu), AUCUNE_PHOTO);
    expect(await derniere(source)).toBeNull();
  });
});

describe('nom du fichier', () => {
  it('suit l’heure du téléphone : le 26 à 0 h 30 à Paris, encore le 25 en UTC', async () => {
    const { nomFichier } = await exporterSauvegarde(source.depots, {
      ...OPTIONS,
      exporteLe: '2026-12-25T23:30:00.000Z',
      momentLocal: { jour: Date.UTC(2026, 11, 26) / MS_PAR_JOUR, heure_ms: MS_PAR_HEURE / 2 },
      photos: new Map(),
    });
    expect(nomFichier).toBe('atelier-fpv-2026-12-26-0030.atelierfpv.json');
  });
});

describe('taille : les données d’abord, puis les photos', () => {
  const photo = (taille: number) => `/9j/${'A'.repeat(taille)}`;

  it('quads non archivés d’abord, puis les plus récents ; les autres photos sont notées', async () => {
    const vieux = await source.depots.quads.creer({ nom: 'Vieux' });
    const recent = await source.depots.quads.creer({ nom: 'Récent' });
    await source.depots.quads.archiver(jeu.ancien.id); // archivé, et le dernier modifié
    const photos = new Map([jeu.ancien.id, vieux.id, jeu.quad.id, recent.id].map((id) => [id, photo(4000)]));
    const seules = (await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map() })).contenu.length;

    const gardees = async (tailleMax: number) => {
      const { contenu, manques } = await exporterSauvegarde(source.depots, { ...OPTIONS, photos }, { tailleMax });
      expect(contenu.length).toBeLessThanOrEqual(tailleMax);
      const { sauvegarde, trouves } = lireValide(contenu);
      expect(trouves).toEqual([]);
      expect(sauvegarde.donnees.quads).toHaveLength(4);
      expect(sauvegarde.donnees.cycles).toHaveLength(2);
      expect(manques.every((m) => m.champ === 'photo' && m.effet === 'champ_vide')).toBe(true);
      expect(manques).toHaveLength(4 - Object.keys(sauvegarde.photos).length);
      return new Set(Object.keys(sauvegarde.photos));
    };
    expect(await gardees(seules + 5000)).toEqual(new Set([recent.id]));
    expect(await gardees(seules + 9000)).toEqual(new Set([recent.id, vieux.id]));
    expect(await gardees(seules + 13500)).toEqual(new Set([recent.id, vieux.id, jeu.quad.id]));
    expect(await gardees(seules + 20000)).toHaveProperty('size', 4);
  });

  it('une photo trop grosse n’empêche pas les suivantes', async () => {
    const recent = await source.depots.quads.creer({ nom: 'Récent' });
    const photos = new Map([[recent.id, photo(8000)], [jeu.quad.id, PHOTO]]);
    const { contenu, manques } = await exporterSauvegarde(source.depots, { ...OPTIONS, photos }, { tailleMax: 12_000 });
    expect(Object.keys(lireValide(contenu).sauvegarde.photos)).toEqual([jeu.quad.id]);
    expect(manques).toEqual([{ table: 'quads', id: recent.id, nom: 'Récent', champ: 'photo', effet: 'champ_vide' }]);
  });

  it('données seules trop grosses : échec, avec son texte', async () => {
    const erreur = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map() }, { tailleMax: 1000 }).catch((e) => e);
    expect(erreur).toBeInstanceOf(ErreurExportTropGros);
    expect(i18n.t((erreur as ErreurExportTropGros).cle)).toMatch(/^Sauvegarde impossible/);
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
    expect(await vider(cible.base)).toEqual(await attenduApresImport(source.base));
  });

  it('photo du fichier oubliée par l’appelant : erreur avant toute écriture', async () => {
    const sauvegarde = lireValide((await exporter()).contenu);
    const avant = await vider(source.base);
    await expect(importerSauvegarde(source.depots, sauvegarde, AUCUNE_PHOTO)).rejects.toThrow('Photo');
    expect(await vider(source.base)).toEqual(avant);
  });

  it('ne reprend jamais le chemin de photo écrit dans le fichier', async () => {
    const { contenu } = await exporter();
    const sauvegarde = lireValide(contenu.replace(CHEMIN_PHOTO, '../../databases/atelier.db'));
    await importerSauvegarde(source.depots, sauvegarde, { ...chemins(), cheminsPhotos: new Map([[jeu.quad.id, null]]) });
    expect((await source.depots.quads.lire(jeu.quad.id))?.photo_chemin).toBeNull();
  });
});

describe('export d’une base abîmée : tout est signalé', () => {
  /** Le fichier porte les mêmes manques que l'export, et la relecture n'en trouve pas d'autre. */
  const relireSansNouveauManque = ({ contenu, manques }: { contenu: string; manques: unknown[] }) => {
    const { sauvegarde, dejaNotes, trouves } = lireValide(contenu);
    expect(manques.length).toBeGreaterThan(0);
    expect(dejaNotes).toEqual(manques);
    expect(trouves).toEqual([]);
    return sauvegarde;
  };
  const abimer = async (sql: string) => {
    await source.base.executerScript(`PRAGMA ignore_check_constraints = ON; PRAGMA foreign_keys = OFF; ${sql}`);
    const resultat = await exporter();
    return { ...resultat, donnees: relireSansNouveauManque(resultat).donnees };
  };

  it('pièce perso au JSON illisible : gardée sans ses caractéristiques, comme les pièces qui y renvoient', async () => {
    const { manques, donnees } = await abimer(
      `UPDATE piece_perso SET caracteristiques = '{abîmé' WHERE id = '${jeu.moteur.id}'`,
    );
    expect(manques).toEqual([
      { table: 'piecesPerso', id: jeu.moteur.id, nom: jeu.moteur.nom, champ: 'caracteristiques', effet: 'champ_vide' },
    ]);
    expect(donnees.piecesPerso[0]).toMatchObject({ nom: jeu.moteur.nom, poids_g: 32.5, caracteristiques: {} });
    expect(donnees.buildPieces).toHaveLength(4);
  });

  it('instantané illisible : copie vidée et signalée, la ligne garde son rôle (BUG-013)', async () => {
    const { manques, donnees } = await abimer("UPDATE quad_piece SET instantane = '{' WHERE role = 'chassis'");
    expect(manques).toEqual([
      { table: 'quadPieces', id: expect.any(String), nom: 'Hibou', champ: 'instantane', effet: 'champ_vide' },
    ]);
    expect(donnees.quadPieces.map((p) => p.role)).toEqual(['divers', 'chassis', 'moteur']);
    expect(donnees.quadPieces[1].instantane).toEqual({});
  });

  it('historique : un instantané illisible sur deux est vidé, la ligne reste', async () => {
    const { manques, donnees } = await abimer("UPDATE quad_historique SET piece_retiree = '{'");
    expect(manques).toMatchObject([{ table: 'quadHistorique', champ: 'piece_retiree', effet: 'champ_vide' }]);
    expect(donnees.quadHistorique[0].piece_posee).toMatchObject({ nom: 'Neuf' });
  });

  it.each(['1e999', '-1e999'])('nombre infini (%s) : champ vidé, jamais écrit', async (infini) => {
    const { manques, donnees } = await abimer(`UPDATE batterie SET poids_g = ${infini} WHERE id = '${jeu.b1.id}'`);
    expect(manques).toEqual([{ table: 'batteries', id: jeu.b1.id, nom: 'B-001', champ: 'poids_g', effet: 'champ_vide' }]);
    expect(donnees.batteries[0].poids_g).toBeNull();
  });

  it('nombre infini caché dans un instantané : copie vidée', async () => {
    const { manques } = await abimer(`UPDATE quad_piece SET instantane = '{"x":[1e999]}' WHERE role = 'divers'`);
    expect(manques).toMatchObject([{ table: 'quadPieces', champ: 'instantane', effet: 'champ_vide' }]);
  });

  it('état inconnu : la batterie et tout ce qui en dépend sont écartés et signalés un par un', async () => {
    const { manques, donnees } = await abimer(`UPDATE batterie SET etat = 'neuve' WHERE id = '${jeu.b1.id}'`);
    expect(donnees.batteries.map((b) => b.id)).toEqual([jeu.b2.id]);
    expect(manques[0]).toEqual({ table: 'batteries', id: jeu.b1.id, nom: 'B-001', champ: 'etat', effet: 'ligne_ecartee' });
    const parTable = manques.map((s) => s.table);
    expect(parTable.filter((t) => t === 'cycles')).toHaveLength(2);
    expect(parTable.filter((t) => t === 'resistancesInternes')).toHaveLength(2);
    expect(parTable.filter((t) => t === 'evenementsBatteries')).toHaveLength(1);
    expect(manques).toContainEqual({
      table: 'batteriesQuads', id: `${jeu.b1.id}/${jeu.quad.id}`, nom: 'B-001', champ: 'batterie_id', effet: 'ligne_ecartee',
    });
    expect(donnees.cycles).toEqual([]);
  });

  it('renvoi facultatif vers une ligne absente : le cycle reste compté', async () => {
    const { manques, donnees } = await abimer("UPDATE cycle SET quad_id = 'disparu' WHERE quad_id IS NOT NULL");
    expect(manques).toMatchObject([{ table: 'cycles', champ: 'quad_id', effet: 'champ_vide' }]);
    expect(donnees.cycles).toHaveLength(2);
  });

  it('photo absente ou abîmée : notée, quad gardé sans photo', async () => {
    const manque = (id: string, nom: string) => ({ table: 'quads', id, nom, champ: 'photo', effet: 'champ_vide' });
    const sans = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map() });
    expect(sans.manques).toEqual([manque(jeu.quad.id, 'Hibou')]);
    const abimee = await exporterSauvegarde(source.depots, { ...OPTIONS, photos: new Map([[jeu.ancien.id, 'pas une photo']]) });
    expect(abimee.manques).toEqual([manque(jeu.quad.id, 'Hibou'), manque(jeu.ancien.id, 'Ancien')]);
    expect(relireSansNouveauManque(abimee).photos).toEqual({});
  });

  it('nom très long : coupé à 100 caractères, sans casser un émoji', async () => {
    const { manques } = await abimer(`UPDATE quad SET nom = '${'\u{1F681}'.repeat(300)}', poids_pese_g = 1e999 WHERE id = '${jeu.quad.id}'`);
    expect(manques[0].nom).toBe('\u{1F681}'.repeat(100));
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
    const analyse = lireValide(JSON.stringify(reference));
    expect(analyse).toMatchObject({ dejaNotes: [], trouves: [] });
    const cheminsPhotos = new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, 'p.jpg']));
    const cible = await creerDepotsDeTest();
    await importerSauvegarde(cible.depots, analyse, { cheminsPhotos, maintenant: MAINTENANT });
    expect(await compterLignes(cible.base, 'batterie')).toBe(2);
    expect(await cible.depots.batteries.trouverParCode('ABCDEFG2')).toMatchObject({ numero: 'B-001', chimie: null });
    expect(await cible.depots.builds.lire('id-3')).toMatchObject({ poussee_saisie_g: 1500.5, poussee_saisie_pour: null });
    expect(await cible.depots.quads.lire('id-9')).toMatchObject({ poids_pese_g: 612.3, poids_pese_le: null });
  });

  /** Ne jamais régénérer ce fichier non plus : un échec demande une version 3. */
  it('une sauvegarde de version 2 s’importe, et son nouvel export est identique', async () => {
    const analyse = lireValide(JSON.stringify(reference2));
    expect(analyse).toMatchObject({ dejaNotes: [], trouves: [] });
    const cible = await creerDepotsDeTest();
    await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map([['id-9', CHEMIN_PHOTO]]), maintenant: MAINTENANT });
    expect((await cible.depots.batteries.lister()).lignes.map((b) => b.chimie)).toEqual(['li_ion', null, 'lipo', 'lihv']);
    const { contenu } = await exporterSauvegarde(cible.depots, {
      ...OPTIONS, versionCatalogue: reference2.versionCatalogue, photos: new Map([['id-9', PHOTO]]),
    });
    // L'ordre des lignes compte, celui des champs non.
    expect(JSON.parse(contenu)).toEqual(reference2);
  });

  it('version 1 → 2 : ce qui n’a pas la forme attendue n’est pas masqué par la conversion', () => {
    const analyser = (modifier: (donnees: Record<string, unknown>) => unknown) => {
      const fichier = structuredClone(reference) as unknown as { donnees: Record<string, unknown> };
      modifier(fichier.donnees);
      return analyserSauvegarde(JSON.stringify(fichier));
    };
    for (const table of ['builds', 'quads', 'batteries']) {
      expect(analyser((d) => Object.assign(d, { [table]: { 0: {} } }))).toEqual({ valide: false, refus: 'sauvegarde.refus.illisible' });
      expect(analyser((d) => Reflect.deleteProperty(d, table))).toEqual({ valide: false, refus: 'sauvegarde.refus.illisible' });
    }
    // Colonne que la version 1 n'avait pas : une valeur abîmée reste signalée.
    expect(analyser((d) => Object.assign((d.batteries as object[])[0], { chimie: 'nimh' }))).toMatchObject({
      valide: true, trouves: [{ table: 'batteries', champ: 'chimie', effet: 'champ_vide' }],
    });
  });
});
