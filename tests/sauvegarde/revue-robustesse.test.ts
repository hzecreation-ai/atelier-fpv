/**
 * Sauvegarde (ticket 011, revue + QA) : bases au hasard, chaque champ abîmé, panne à chaque étape,
 * nom du fichier dans le fuseau de la machine, valeurs figées de la version 1. Graines fixes.
 */
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import { creerBaseSql, type BaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots, type Contexte, type Depots } from '@/donnees/depots';
import { type LigneBrute, NOMS_TABLES, type NomTable, TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import { appliquerMigrations } from '@/donnees/migrations';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest, creerMoteurSqlJs } from '../baseSqlJs';
import { PHOTO, remplirAtelier } from '../jeux/atelier';
import { donneesV1Converties } from '../jeux/sauvegardeV1';

import reference1 from './reference-v1.json';
import reference from './reference-v2.json';

const T0 = Date.UTC(2026, 11, 20, 8);
const HEURE_MS = 3_600_000;
const iso = (ms: number) => new Date(ms).toISOString();
const EXPORTE_LE = '2026-12-25T20:15:00.000Z';
const MAINTENANT = '2026-12-26T08:00:00.000Z';
const OPTIONS = { versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: EXPORTE_LE, momentLocal: { jour: 20_812, heure_ms: 0 } };

/** Générateur pseudo-aléatoire à graine (mulberry32). */
function creerHasard(graine: number) {
  let a = graine;
  const reel = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const entier = (n: number) => Math.floor(reel() * n);
  const parmi = <T>(liste: readonly T[]): T => liste[entier(liste.length)]!;
  return { reel, entier, parmi, ou: <T>(valeur: T): T | null => (reel() < 0.35 ? null : valeur) };
}
type Hasard = ReturnType<typeof creerHasard>;

const TEXTES = [
  'Été à l’œuvre', '\u{1F681}\u{1F469}\u200D\u{1F527}', '"guillemets" \'simples\' «fr»', 'ligne 1\nligne 2\r\n\tfin', '\\"\\\\', '__proto__',
  "'); DROP TABLE batterie; --", '\u2028\u2029', 'null', ' ', '{"a":1,"a":2}', '日本語', '\u0001',
];
const ROLES = ['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur'] as const;

/** Une base au hasard, écrite en SQL direct : le code testé ne sert pas à la remplir. */
async function remplirAuHasard(base: BaseSql, h: Hasard) {
  let n = 0;
  // Identifiants sans ordre : un tri par identifiant se verrait.
  const id = () => `${h.entier(1e9).toString(36)}-${++n}`;
  const texte = () => h.parmi(TEXTES);
  // Peu de dates différentes : beaucoup d'égalités.
  const date = () => iso(T0 + h.entier(6) * HEURE_MS);
  const reel = () => h.reel() * 1000 + 0.001;
  const nombre = (min: number, max: number) => min + h.entier(max - min + 1);
  const liste = <T>(max: number, f: () => T) => Array.from({ length: nombre(1, max) }, f);
  const ecrire = async (table: string, ligne: Record<string, string | number | null>) => {
    const colonnes = Object.keys(ligne);
    await base.executer(`INSERT INTO ${table} (${colonnes}) VALUES (${colonnes.map(() => '?')})`, Object.values(ligne));
  };
  const instantane = () => JSON.stringify({ nom: h.ou(texte()), poids_g: h.ou(reel()), libre: [texte(), { x: [null, true, 1e-7] }] });

  const pieces: string[] = [];
  for (const categorie of liste(4, () => h.parmi(ROLES))) {
    pieces.push(id());
    const origine = h.ou('mot-exemple');
    await ecrire('piece_perso', {
      id: pieces.at(-1)!, categorie, nom: texte(), marque: h.ou(texte()), poids_g: origine === null ? reel() : h.ou(reel()),
      prix_centimes: h.ou(h.entier(1e6)), caracteristiques: categorie === 'moteur' ? '{"kv":1950.5}' : '{}', source_texte: h.ou(texte()),
      id_catalogue_origine: origine, cree_le: date(), modifie_le: date(), archive: h.entier(2),
    });
  }
  const reference_ = () => h.parmi([{ ref_type: 'perso', ref_id: h.parmi(pieces) }, { ref_type: 'catalogue', ref_id: 'cat-1' }]);
  const poses = () => {
    const roles = ROLES.filter(() => h.reel() < 0.4).map((role) => ({ role: role as string, ...reference_() as { ref_type: string | null; ref_id: string | null } }));
    return [{ role: 'divers', ref_type: null, ref_id: null }, ...roles, { role: 'divers', ...reference_() }, { role: 'divers', ref_type: null, ref_id: null }];
  };

  const builds = liste(3, id);
  for (const build of builds) {
    await ecrire('build', {
      id: build, nom: h.parmi(['', ...TEXTES]), notes: h.ou(texte()), style_vol: h.ou(h.parmi(['calme', 'freestyle', 'course'])),
      poussee_saisie_g: h.ou(reel()), poussee_saisie_pour: h.ou(texte()), cree_le: date(), modifie_le: date(),
    });
  }
  const quads = liste(3, id);
  for (const quad of quads) {
    await ecrire('quad', {
      id: quad, nom: h.parmi(['', ...TEXTES]), photo_chemin: h.ou(`photos/${quad}.jpg`), build_origine_id: h.ou(h.parmi(builds)),
      date_construction: h.ou(h.parmi(['2024-02-29', date()])), poids_pese_g: h.ou(reel()), poids_pese_le: h.ou(date()), notes: h.ou(texte()),
      style_vol: h.ou('calme'), cree_le: date(), modifie_le: date(), archive: h.entier(2),
    });
  }
  for (const build_id of builds) {
    for (const pose of poses()) {
      await ecrire('build_piece', { id: id(), build_id, ...pose, quantite: nombre(1, 9), libelle_divers: h.ou(texte()), poids_divers_g: h.ou(reel()) });
    }
  }
  for (const quad_id of quads) {
    for (const pose of poses()) await ecrire('quad_piece', { id: id(), quad_id, ...pose, quantite: nombre(1, 9), instantane: instantane() });
    for (const role of liste(3, () => h.parmi(ROLES))) {
      await ecrire('quad_historique', {
        id: id(), quad_id, date: date(), role, piece_retiree: h.ou(instantane()), piece_posee: instantane(), note: h.ou(texte()),
      });
    }
  }
  const batteries = liste(4, id);
  for (const [i, batterie] of batteries.entries()) {
    await ecrire('batterie', {
      id: batterie, code: `CDEFGH${'ABCDEFGH'[h.entier(8)]}${'JKLMNPQR'[i]}`, numero: texte(), nom: h.ou(texte()), s: nombre(1, 8), capacite_mah: nombre(1, 9000),
      c: h.ou(reel()), chimie: h.ou(h.parmi(['lipo', 'lihv', 'li_ion'])), marque: h.ou(texte()), date_achat: h.ou('2026-11-02'), prix_centimes: h.ou(h.entier(1e6)), poids_g: h.ou(reel()),
      etat: h.parmi(['bonne', 'bonne', 'a_surveiller', 'gonflee', 'retiree']), chargee_depuis: h.ou(date()), cree_le: date(), modifie_le: date(),
    });
    for (const quad of quads) if (h.reel() < 0.5) await ecrire('batterie_quad', { batterie_id: batterie, quad_id: quad });
  }
  // Historiques entremêlés entre batteries.
  for (let i = 0; i < 25; i += 1) {
    const batterie_id = h.parmi(batteries);
    const commun = { id: id(), batterie_id, date: date() };
    const sorte = i < 3 ? i : h.entier(3);
    if (sorte === 0) {
      await ecrire('cycle', { ...commun, quad_id: h.ou(h.parmi(quads)), duree_vol_s: h.ou(h.entier(900)), tension_repos_mv_par_element: h.ou(nombre(3000, 4350)), annule: h.entier(2) });
    } else if (sorte === 1) {
      const type = h.parmi(['chargee', 'chargee', 'stockage', 'etat']);
      await ecrire('evenement_batterie', { ...commun, type, valeur: type === 'etat' ? h.ou('gonflee') : null });
    } else await ecrire('resistance_interne', { ...commun, valeur_totale_mohm: reel(), valeurs_par_element_mohm: h.ou('[2.1,0.30000000000000004]') });
  }
  // Comme dans l'appli : une gonflée l'a toujours dans son historique, sinon l'import l'y remet (BUG-020).
  await base.executer(
    `INSERT INTO evenement_batterie (id, batterie_id, date, type, valeur)
     SELECT 'gonfle-' || rowid, id, ?, 'etat', 'gonflee' FROM batterie WHERE etat = 'gonflee'
       AND id NOT IN (SELECT batterie_id FROM evenement_batterie WHERE valeur = 'gonflee')`,
    [iso(T0)],
  );
  if (h.reel() < 0.9) await ecrire('reglage', { cle: 'jours_rappel_stockage', valeur: h.parmi(['1', '3', '7']) });
  if (h.reel() < 0.5) await ecrire('reglage', { cle: 'derniere_sauvegarde', valeur: iso(T0) });
  if (h.reel() < 0.5) await ecrire('reglage', { cle: 'rappel_sauvegarde', valeur: texte() });
  return { batteries, quads };
}

const TABLES_SQL = NOMS_TABLES.map((nom) => TABLES_PILOTE[nom].nom);
/** Lignes brutes de chaque table, dans l'ordre d'enregistrement, sans la date de dernière sauvegarde. */
async function vider(base: BaseSql, tables = TABLES_SQL) {
  const contenu: Record<string, unknown[]> = {};
  for (const table of tables) {
    contenu[table] = await base.lire(`SELECT * FROM ${table} ${table === 'reglage' ? "WHERE cle <> 'derniere_sauvegarde'" : ''} ORDER BY rowid`);
  }
  return contenu;
}

/** Tables qu'écrivent « +1 », « -1 », « chargée » et « stockage ». */
const TABLES_ACTIONS = ['batterie', 'cycle', 'evenement_batterie'];

/** Comme `toEqual`, en bien plus rapide quand tout est égal : la comparaison détaillée ne sert qu'à montrer un écart. */
function verifierEgal(obtenu: unknown, attendu: unknown) {
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu)) expect(obtenu).toEqual(attendu);
}

function lireValide(contenu: string) {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

const UTC = {
  versLocal: (ms: number) => ({ jour: Math.floor(ms / 86_400_000), heure_ms: ms % 86_400_000 }),
  versInstant: ({ jour, heure_ms }: { jour: number; heure_ms: number }) => jour * 86_400_000 + heure_ms,
};

describe('aller-retour de bases au hasard', () => {
  it('150 bases : identiques ligne à ligne, puis mêmes effets de « +1 », « -1 », « chargée », « stockage » et mêmes rappels', async () => {
    const h = creerHasard(11);
    const vues = { photos: 0, rappels: 0, gonflees: 0, actions: 0 };
    for (let essai = 0; essai < 150; essai += 1) {
      const source = await creerDepotsDeTest();
      const { batteries, quads } = await remplirAuHasard(source.base, h);
      const avant = await vider(source.base);
      for (const table of TABLES_SQL.filter((t) => !['reglage', 'batterie_quad'].includes(t))) {
        expect([table, avant[table].length > 0]).toEqual([table, true]);
      }
      const chemins = new Map(
        (await source.base.lire<{ id: string; photo_chemin: string }>('SELECT id, photo_chemin FROM quad WHERE photo_chemin IS NOT NULL')).map((q) => [q.id, q.photo_chemin]),
      );
      const photos = new Map([...chemins.keys()].map((id) => [id, PHOTO]));
      const { contenu, manques } = await exporterSauvegarde(source.depots, { ...OPTIONS, photos });
      expect(manques).toEqual([]);
      const analyse = lireValide(contenu);
      expect([analyse.dejaNotes, analyse.trouves]).toEqual([[], []]);

      const cible = await creerCible();
      await remplirAuHasard(cible.base, h); // données d'avant, à remplacer
      // D'autres batteries que celles du fichier : l'état le plus prudent a ses propres tests (031b).
      await cible.base.executer("UPDATE batterie SET code = 'Z' || substr(code, 2)");
      await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: chemins, maintenant: MAINTENANT });
      verifierEgal(await vider(cible.base), avant);
      verifierEgal(await vider(source.base), avant);
      expect(await cible.depots.reglages.lire('derniere_sauvegarde')).toBe(EXPORTE_LE);
      expect(await cible.base.lire('PRAGMA foreign_key_check')).toEqual([]);

      // Mêmes actions, à la même heure, avec les mêmes identifiants, des deux côtés.
      let horloge = T0;
      let ids = 0;
      const [a, b] = [source, cible].map(({ base }) =>
        creerDepots({ base, nouvelId: () => `n-${ids}`, maintenant: () => iso(horloge) }),
      );
      const comparerRappels = async () => {
        const [r1, r2] = await Promise.all(
          [a, b].map(async (d) => {
            const { lignes, illisibles } = await d.batteries.lister();
            expect(illisibles).toEqual([]);
            const jours = await d.reglages.lire('jours_rappel_stockage');
            return planifierRappels({ batteries: lignes, maintenant: new Date(horloge), joursAvantRappel: jours === null ? null : Number(jours), fuseau: UTC });
          }),
        );
        verifierEgal(r2, r1);
        vues.rappels += r1.length;
        vues.gonflees += r1.filter((r) => r.type === 'gonflee').length;
      };
      await comparerRappels();
      for (let i = 0; i < 8; i += 1) {
        horloge += h.entier(3) * HEURE_MS;
        ids += 1;
        const id = h.parmi(batteries);
        const agir = h.parmi<(d: Depots) => Promise<unknown>>([
          (d) => d.cycles.ajouter(id, { quad_id: quads[0] }), (d) => d.cycles.annulerDernier(id),
          (d) => d.batteries.marquerChargee(id), (d) => d.batteries.marquerEnStockage(id),
        ]);
        await agir(a);
        await agir(b);
        verifierEgal(await vider(cible.base, TABLES_ACTIONS), await vider(source.base, TABLES_ACTIONS));
        await comparerRappels();
        vues.actions += 1;
      }
      // Les 12 tables une seule fois, à la fin : une écriture ailleurs y resterait visible (BUG-010).
      verifierEgal(await vider(cible.base), await vider(source.base));
      vues.photos += photos.size;

    }
    for (const total of Object.values(vues)) expect(total).toBeGreaterThan(50);
    // Délai long : tirage au hasard, 300 bases remplies ; environ 6 s seul, plus du double sur un poste chargé.
  }, 60_000);
});

type FichierBrut = Omit<typeof reference, 'donnees'> & { donnees: Record<NomTable, LigneBrute[]> };
const copier = () => structuredClone(reference) as unknown as FichierBrut;

const ABSENT = Symbol('champ absent');
const VALEURS: unknown[] = [
  ABSENT, null, '', 'absent', 'x\u0000y', 'Gonflée', 'gonflee ', 'BONNE', '2026-13-45T00:00:00Z', '2026-12-25T10:00:00+02:00',
  "x'; DROP TABLE batterie; --", -1, 0, 1.5, 7, 1e300, true, [], ['bonne'], {}, { toString: 1 }, 'perso', 'catalogue', 'divers',
];

const COLONNES_TRIEES = Object.fromEntries(NOMS_TABLES.map((table) => [table, Object.keys(TABLES_PILOTE[table].colonnes).sort().join()]));

/**
 * Compare le fichier abîmé à ce qui est gardé, sans rien reprendre du tri : toute différence doit
 * être notée, tout ce qui est noté doit être une différence, et aucun lien n'est orphelin.
 */
function controlerPertes(fichier: FichierBrut) {
  const analyse = lireValide(JSON.stringify(fichier));
  const { sauvegarde, trouves } = analyse;
  const gardees = sauvegarde.donnees as unknown as Record<NomTable, LigneBrute[]>;
  const attendus: string[] = [];
  for (const table of NOMS_TABLES) {
    const ecartees = trouves.filter((m) => m.table === table && m.effet === 'ligne_ecartee').length;
    verifierEgal([table, fichier.donnees[table].length - gardees[table].length], [table, ecartees]);
    // Les lignes gardées le sont dans le même ordre : on avance dans les deux listes à la fois.
    let i = 0;
    const cle = (l: LigneBrute) => JSON.stringify(table === 'batteriesQuads' ? [l.batterie_id, l.quad_id] : (l.id ?? l.cle));
    for (const gardee of gardees[table]) {
      while (cle(fichier.donnees[table][i]!) !== cle(gardee)) i += 1;
      const brute = fichier.donnees[table][i]!;
      i += 1;
      const colonnes = Object.keys(gardee).sort().join();
      if (colonnes !== COLONNES_TRIEES[table]) expect(colonnes).toBe(COLONNES_TRIEES[table]);
      for (const [champ, valeur] of Object.entries(gardee)) {
        if (JSON.stringify(valeur) === JSON.stringify(brute[champ])) continue;
        // Vidé, jamais remplacé par une autre valeur.
        verifierEgal([champ, valeur], [champ, ['caracteristiques', 'instantane'].includes(champ) ? {} : null]);
        attendus.push(`${table} ${cle(gardee)} ${champ === 'photo_chemin' && typeof brute[champ] === 'string' ? 'photo' : champ}`);
      }
      if (table === 'batteries' && gardee.etat !== brute.etat) expect(gardee.etat).toBe(brute.etat);
    }
  }
  const vides = trouves.filter((m) => m.effet === 'champ_vide').map((m) => `${m.table} ${JSON.stringify(m.id)} ${m.champ}`);
  // Un chemin de photo vidé peut être noté comme champ, comme photo, ou les deux.
  const sansPhoto = (l: string[]) => l.filter((x) => !/ photo(_chemin)?$/.test(x)).sort();
  verifierEgal(sansPhoto(vides), sansPhoto(attendus));
  if (attendus.some((x) => / photo(_chemin)?$/.test(x))) expect(vides.some((x) => / photo(_chemin)?$/.test(x))).toBe(true);

  const ids = (table: NomTable) => new Set(gardees[table].map((l) => l.id));
  const lien = (table: NomTable, champ: string, cible: NomTable) => {
    const cibles = ids(cible);
    verifierEgal(gardees[table].filter((l) => l[champ] !== null && !cibles.has(l[champ])), []);
  };
  lien('buildPieces', 'build_id', 'builds');
  lien('quads', 'build_origine_id', 'builds');
  for (const t of ['quadPieces', 'quadHistorique', 'cycles', 'batteriesQuads'] as const) lien(t, 'quad_id', 'quads');
  for (const t of ['cycles', 'batteriesQuads', 'resistancesInternes', 'evenementsBatteries'] as const) lien(t, 'batterie_id', 'batteries');
  const perso = ids('piecesPerso');
  // Pas `quadPieces` : sa copie suffit, la pièce d'origine peut manquer (BUG-014).
  verifierEgal(gardees.buildPieces.filter((l) => l.ref_type === 'perso' && !perso.has(l.ref_id)), []);
  return analyse;
}

/** Comme sur un téléphone, un nouvel identifiant ne heurte jamais ceux du fichier (`id-1`, `id-2`…). */
async function creerCible() {
  const { base, contexte } = await creerDepotsDeTest();
  let n = 0;
  return { base, contexte, depots: creerDepots({ ...contexte, nouvelId: () => `neuf-${++n}` }) };
}

describe('fichier abîmé : rien de perdu sans être noté, et la base accepte toujours le reste', () => {
  const importer = async (cible: Awaited<ReturnType<typeof creerDepotsDeTest>>, analyse: ReturnType<typeof lireValide>) => {
    const cheminsPhotos = new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, 'p.jpg']));
    // Une contrainte de la base refusée ici bloquerait tout l'import.
    await importerSauvegarde(cible.depots, analyse, { cheminsPhotos, maintenant: MAINTENANT });
    expect(await cible.base.lire('PRAGMA foreign_key_check')).toEqual([]);
    // Relu en SQL direct : une ligne perdue ou changée à l'écriture, sans erreur, se verrait ici.
    const enBase = await vider(cible.base);
    const donnees = analyse.sauvegarde.donnees as unknown as Record<NomTable, LigneBrute[]>;
    for (const table of NOMS_TABLES) {
      const { nom, colonnes } = TABLES_PILOTE[table];
      const attendues = donnees[table]
        .filter((l) => table !== 'reglages' || l.cle !== 'derniere_sauvegarde')
        .map((l) =>
          Object.fromEntries(
            Object.entries<string>(colonnes).map(([colonne, codage]) => {
              if (colonne === 'photo_chemin') return [colonne, cheminsPhotos.get(String(l.id)) ?? null];
              return [colonne, codage === 'json' && l[colonne] !== null ? JSON.stringify(l[colonne]) : l[colonne]];
            }),
          ),
        );
      if (table !== 'evenementsBatteries') verifierEgal(enBase[nom], attendues);
      else {
        // En plus du fichier, et après : une trace par batterie « Gonflée » dont l'historique ne le dit pas (BUG-020).
        const dites = new Set(attendues.filter((e) => e.valeur === 'gonflee').map((e) => e.batterie_id));
        const muettes = donnees.batteries.filter((b) => b.etat === 'gonflee' && !dites.has(b.id)).map((b) => [b.id, 'etat', 'gonflee']);
        verifierEgal(enBase[nom].slice(0, attendues.length), attendues);
        const ajoutees = enBase[nom].slice(attendues.length) as LigneBrute[];
        verifierEgal(ajoutees.map((e) => [e.batterie_id, e.type, e.valeur]), muettes);
      }
    }
  };

  it.each(NOMS_TABLES)('%s : chaque champ de chaque ligne, avec 24 valeurs', async (table) => {
    const cible = await creerCible();
    // Beaucoup de valeurs abîmées donnent exactement les mêmes données à écrire : une seule écriture suffit.
    const dejaImportees = new Set<string>();
    for (const [i, ligne] of copier().donnees[table].entries()) {
      for (const champ of Object.keys(ligne)) {
        for (const valeur of VALEURS) {
          const fichier = copier();
          if (valeur === ABSENT) Reflect.deleteProperty(fichier.donnees[table][i]!, champ);
          else fichier.donnees[table][i]![champ] = valeur;
          const analyse = controlerPertes(fichier);
          const aEcrire = JSON.stringify([analyse.sauvegarde.donnees, Object.keys(analyse.sauvegarde.photos), analyse.trouves.length > 0]);
          if (dejaImportees.has(aEcrire)) continue;
          dejaImportees.add(aEcrire);
          await importer(cible, analyse);
        }
      }
    }
    // Sans quoi une boucle vide passerait en silence.
    expect(dejaImportees.size).toBeGreaterThan(1);
  }, 60_000);

  it('500 fichiers avec 2 à 9 défauts à la fois', async () => {
    const h = creerHasard(1100);
    const cible = await creerCible();
    let pertes = 0;
    for (let essai = 0; essai < 500; essai += 1) {
      const fichier = copier();
      for (let n = 2 + h.entier(8); n > 0; n -= 1) {
        const lignes = fichier.donnees[h.parmi(NOMS_TABLES)];
        const ligne = h.parmi(lignes);
        const champ = h.parmi(Object.keys(ligne));
        const valeur = h.parmi(VALEURS);
        if (valeur === ABSENT) Reflect.deleteProperty(ligne, champ);
        else ligne[champ] = valeur;
      }
      const analyse = controlerPertes(fichier);
      pertes += analyse.trouves.length;
      await importer(cible, analyse);
    }
    expect(pertes).toBeGreaterThan(1000);
    // Délai long : tirage au hasard.
  }, 60_000);

  it('l’analyse ne modifie rien et rend deux fois le même résultat', () => {
    const texte = JSON.stringify(reference).replace('"etat":"bonne"', '"etat":"neuve"');
    expect(analyserSauvegarde(texte)).toEqual(analyserSauvegarde(texte));
  });
});

describe('tout ou rien : panne à chaque étape', () => {
  async function creerFragile() {
    const moteur = await creerMoteurSqlJs();
    let restantes = Infinity;
    let faites = 0;
    const compter = () => {
      faites += 1;
      restantes -= 1;
      if (restantes === 0) throw new Error('panne');
    };
    const fragile: MoteurSql = {
      executer: async (sql, p) => (compter(), moteur.executer(sql, p)),
      lire: async (sql, p) => (compter(), moteur.lire(sql, p)),
      executerScript: async (sql) => {
        if (!sql.startsWith('ROLLBACK')) compter();
        await moteur.executerScript(sql);
      },
    };
    const base = creerBaseSql(fragile);
    await base.executerScript('PRAGMA foreign_keys = ON');
    await appliquerMigrations(base);
    let ids = 0;
    const contexte: Contexte = { base, nouvelId: () => `f-${++ids}`, maintenant: () => iso(T0 + 1000 * ids) };
    return { base, depots: creerDepots(contexte), preparerPanne: (n: number) => void (restantes = n), etapes: () => faites };
  }

  it('import : de l’ouverture à la validation, la base garde toutes ses données', async () => {
    const { base, depots, preparerPanne, etapes } = await creerFragile();
    await remplirAtelier(depots);
    await depots.reglages.ecrire('derniere_sauvegarde', '2025-01-01T00:00:00.000Z');
    const tout = async () => [await vider(base), await depots.reglages.lire('derniere_sauvegarde')];
    const avant = await tout();
    const analyse = lireValide(JSON.stringify(reference));
    const importer = () =>
      importerSauvegarde(depots, analyse, { cheminsPhotos: new Map([['id-9', 'autre.jpg']]), maintenant: MAINTENANT });

    const lignes = NOMS_TABLES.reduce((n, t) => n + reference.donnees[t].length, 0);
    expect(reference.donnees.reglages.map((r) => r.cle)).toContain('derniere_sauvegarde');
    // Ouverture, lecture des états (031b) et des gonflements (BUG-020), 12 effacements, une insertion par ligne (`derniere_sauvegarde` est remplacée), validation.
    const attendues = 1 + 2 + 12 + lignes + 1;
    for (let n = 1; n <= attendues; n += 1) {
      preparerPanne(n);
      await expect(importer()).rejects.toThrow('panne');
      preparerPanne(Infinity);
      expect([n, await tout()]).toEqual([n, avant]);
    }
    const debut = etapes();
    await importer();
    expect(etapes() - debut).toBe(attendues);
    expect(await tout()).not.toEqual(avant);
  });

  it('import et export ne passent que par la base de leur transaction', async () => {
    const { base, contexte } = await creerDepotsDeTest();
    const interdit = () => Promise.reject(new Error('base globale utilisée'));
    const gardee = { executer: interdit, lire: interdit, executerScript: interdit, transaction: base.transaction };
    const depots = creerDepots({ ...contexte, base: gardee });
    const analyse = lireValide(JSON.stringify(reference));
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map([['id-9', 'p']]), maintenant: MAINTENANT });
    const { manques } = await exporterSauvegarde(depots, { ...OPTIONS, photos: new Map([['id-9', PHOTO]]) });
    expect(manques).toEqual([]);
  });
});

describe('fichiers hostiles', () => {
  const TEXTE = JSON.stringify(reference);
  const refus = (texte: string) => {
    const analyse = analyserSauvegarde(texte);
    return analyse.valide ? null : analyse.refus;
  };

  it('un million de niveaux, dans une valeur ou à la racine : refus, sans exception', () => {
    const profond = '['.repeat(1e6) + ']'.repeat(1e6);
    expect(refus(TEXTE.replace('"ligne 1\\nligne 2"', profond))).toBe('sauvegarde.refus.illisible');
    expect(refus(profond)).toMatch(/^sauvegarde\.refus\./);
  });

  it('SQL dans un nom de table ou de champ : jamais exécuté', async () => {
    const piege = 'batterie; DROP TABLE batterie; --';
    expect(refus(TEXTE.replace('"cycles":[', `"${piege}":[],"cycles":[`))).toBe('sauvegarde.refus.illisible');
    const fichier = copier();
    fichier.donnees.batteries[0]![piege] = 1;
    const analyse = lireValide(JSON.stringify(fichier));
    expect(analyse.trouves).toEqual([{ table: 'batteries', id: 'id-16', nom: 'B-001', champ: '?', effet: 'champ_vide' }]);
    const { base, depots } = await creerDepotsDeTest();
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map([['id-9', 'p']]), maintenant: MAINTENANT });
    expect((await vider(base)).batterie).toHaveLength(reference.donnees.batteries.length);
  });

  it('photo de 40 millions de caractères, abîmée à la fin : quad gardé sans photo', () => {
    const photo = `/9j/${'A'.repeat(40e6 - 5)}@`;
    const { trouves, sauvegarde } = lireValide(JSON.stringify({ ...reference, photos: { 'id-9': photo } }));
    expect(trouves).toMatchObject([{ id: 'id-9', champ: 'photo' }]);
    expect(sauvegarde.photos).toEqual({});
  });
});

/** À rejouer sous plusieurs fuseaux : voir `docs/tests.md`. */
it('nom du fichier : heure affichée par le téléphone, changements d’heure compris', async () => {
  const { depots } = await creerDepotsDeTest();
  const instants = [
    '2026-03-29T00:59:00Z', '2026-03-29T01:00:00Z', '2026-10-25T00:30:00Z', '2026-10-25T01:30:00Z', '2026-03-08T09:59:00Z', '2026-03-08T10:00:00Z',
    '2026-11-01T08:30:00Z', '2026-11-01T09:30:00Z', '2026-12-25T23:30:00Z', '2026-12-31T23:59:59Z', '2027-01-01T00:00:00Z', '2028-02-29T12:00:00Z',
  ];
  for (const exporteLe of instants) {
    const momentLocal = fuseauDuTelephone.versLocal(Date.parse(exporteLe));
    const { nomFichier } = await exporterSauvegarde(depots, { ...OPTIONS, exporteLe, momentLocal, photos: new Map() });
    // « 2026-03-29 01:59 » : calculé par Intl, sans passer par `fuseau.ts`.
    const affiche = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(exporteLe));
    expect(nomFichier).toBe(`atelier-fpv-${affiche.replace(' ', '-').replace(':', '')}.atelierfpv.json`);
  }
});

/**
 * Complète `reference-v1.json`, qui n'a que deux catégories et deux états : une sauvegarde de version 1
 * peut contenir chacune de ces valeurs. **Ne jamais en retirer** ; un échec demande une version 2.
 */
describe('valeurs figées de la version 1', () => {
  const E = [30.5, 30.5];
  const CARACTERISTIQUES: Record<string, object> = {
    chassis: { helice_max_po: 5.1, helice_conseillee_po: 5, entraxe_moteur_mm: E, autres_entraxes_moteur_mm: [E], entraxes_pile_mm: [E], formats_camera: ['nano', 'micro', '20mm', 'mini', 'standard'] },
    moteur: { taille: '1303.5', kv: 1950, entraxe_mm: E, autres_entraxes_mm: [E], courant_max_a: 40, s_min: 4, s_max: 6, poussee: [{ helice: { diametre_po: 5, pas_po: 4, pales: 3 }, s: 6, tension_v: 24, points: [{ gaz_pct: 100, poussee_g: 1, courant_a: 1 }] }] },
    helice: { diametre_po: 5, pas_po: 4.3, pales: 3 },
    esc: { courant_continu_a: 45, s_min: 3, s_max: 6, entraxe_mm: E, autres_entraxes_mm: [E] },
    fc: { s_min: 1, s_max: 2, entraxe_mm: E, autres_entraxes_mm: [E], roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 12 },
    batterie: { s: 6, capacite_mah: 1100, c: 120 },
    camera: { format: 'micro', s_min: 1, s_max: 6, tension_min_v: 5, tension_max_v: 26 },
    vtx: { s_min: 1, s_max: 6, tension_min_v: 5, tension_max_v: 26, entraxe_mm: E, autres_entraxes_mm: [E], roles_integres: ['camera'], format: 'nano' },
    recepteur: {},
  };

  it('catégories et caractéristiques, rôles, styles, états, événements', () => {
    const fichier = structuredClone(reference1) as unknown as FichierBrut;
    const { donnees: d } = fichier;
    Object.entries(CARACTERISTIQUES).forEach(([categorie, caracteristiques], i) => {
      d.piecesPerso.push({ ...d.piecesPerso[0]!, id: `p-${i}`, categorie, caracteristiques });
      d.buildPieces.push({ ...d.buildPieces[1]!, id: `bp-${i}`, build_id: 'id-4', role: categorie, ref_id: `p-${i}` });
      d.quadPieces.push({ ...d.quadPieces[2]!, id: `qp-${i}`, quad_id: 'id-15', role: categorie });
      d.quadHistorique.push({ ...d.quadHistorique[0]!, id: `h-${i}`, role: categorie });
    });
    ['calme', 'freestyle', 'course'].forEach((style_vol, i) => {
      d.builds.push({ ...d.builds[0]!, id: `b-${i}`, style_vol });
      d.quads.push({ ...d.quads[1]!, id: `q-${i}`, style_vol });
    });
    ['bonne', 'a_surveiller', 'gonflee', 'retiree'].forEach((etat, i) => {
      d.batteries.push({ ...d.batteries[1]!, id: `e-${i}`, code: `HJKLMNP${i + 2}`, etat });
      d.evenementsBatteries.push({ ...d.evenementsBatteries[2]!, id: `ev-${i}`, valeur: etat });
    });
    const { sauvegarde, trouves } = lireValide(JSON.stringify(fichier));
    expect(trouves).toEqual([]);
    expect(sauvegarde.donnees).toEqual(donneesV1Converties(d));
  });
});

/** Remarques I1 et M1 de la revue du 011, corrigées par BUG-004 ; tous les cas : `doublons-batteries.test.ts`. */
describe('remarques de la revue', () => {
  it.each([
    ['bonne', 'gonflee'], ['Gonflée', 'bonne'],
  ])('I1 : même batterie deux fois, « %s » puis « %s » : elle ne doit jamais être gardée « bonne »', (premier, second) => {
    const fichier = copier();
    const [batterie] = fichier.donnees.batteries;
    fichier.donnees.batteries.splice(0, 1, { ...batterie!, etat: premier }, { ...batterie!, etat: second });
    const { sauvegarde } = lireValide(JSON.stringify(fichier));
    expect(sauvegarde.donnees.batteries.filter((b) => b.id === 'id-16' && b.etat === 'bonne')).toEqual([]);
  });

  it('M1 : un quad d’identifiant « __proto__ » ne doit pas empêcher les sauvegardes suivantes', async () => {
    const fichier = copier();
    fichier.donnees.quads[1]!.id = '__proto__';
    const { depots } = await creerDepotsDeTest();
    await importerSauvegarde(depots, lireValide(JSON.stringify(fichier)), { cheminsPhotos: new Map([['id-9', 'p']]), maintenant: MAINTENANT });
    await exporterSauvegarde(depots, { ...OPTIONS, photos: new Map([['__proto__', PHOTO]]) });
  });
});
