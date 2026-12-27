/** Ce que le pilote va perdre à l'import (ticket 031b), comparé au fichier après son tri. */
import { type LigneBrute, NOMS_TABLES } from '@/donnees/depots/sauvegarde';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import { PHOTO, remplirAtelier } from '../jeux/atelier';
import { creerTelephone, type Donnees, lireFichier, retirerBatterie, type Telephone } from '../jeux/sauvegardes';
import reference from './reference-v1.json';

const { donnees: D } = reference;
const B = D.batteries.find((b) => D.cycles.some((c) => c.batterie_id === b.id && c.annule === 0))!;
const CYCLE = D.cycles.find((c) => c.batterie_id === B.id && c.annule === 0)!;
const AUCUNE = { batteries: [], quads: [], photos: [], builds: [], pieces: [], cycles: 0, autres: false };
const SANS_ETAT = { gardes: [], gonfleesDuFichier: [], illisibles: [], gonfleesDisparues: [], illisiblesDisparues: [] };

/** Téléphone rempli avec le fichier de référence, modifié en SQL, puis comparé à un fichier. */
async function comparer(
  { fichier, sql, telephone: rempli }: { fichier?: (d: Donnees) => void; sql?: string; telephone?: (d: Donnees) => void },
) {
  const telephone: Telephone = await creerTelephone(lireFichier(rempli));
  if (sql) await telephone.base.executerScript(`PRAGMA foreign_keys = OFF; PRAGMA ignore_check_constraints = ON; ${sql}`);
  const resultat = comparerSauvegarde(await telephone.depots.sauvegarde.lireTout(), lireFichier(fichier));
  if (resultat.situation === 'base_illisible') throw new Error('base illisible');
  return resultat;
}
const sans = (table: keyof Donnees, id: string) => (d: Donnees) => void (d[table] = d[table].filter((l) => l.id !== id));

describe('aucune perte', () => {
  it('export puis comparaison immédiate, avec une photo', async () => {
    const { depots } = await creerDepotsDeTest();
    const { quad } = await remplirAtelier(depots);
    const { contenu } = await exporterSauvegarde(depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: reference.exporteLe,
      momentLocal: { jour: 20_812, heure_ms: 0 }, photos: new Map([[quad.id, PHOTO]]),
    });
    // Notée après l'export, donc différente dans le fichier : ce n'est pas une perte.
    await depots.reglages.ecrire('derniere_sauvegarde', '2026-12-26T08:00:00.000Z');
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    expect(comparerSauvegarde(await depots.sauvegarde.lireTout(), analyse)).toEqual({
      situation: 'aucune_perte', etats: SANS_ETAT, pertes: AUCUNE,
    });
  });

  it('ce que le fichier a en plus n’en est pas une', async () => {
    const resultat = await comparer({ telephone: (d) => retirerBatterie(d, B.id) });
    expect(resultat).toEqual({ situation: 'aucune_perte', etats: SANS_ETAT, pertes: AUCUNE });
  });
});

describe('trois situations à ne pas confondre', () => {
  it('téléphone vide, même avec des réglages identiques', async () => {
    const vide = await creerTelephone(null);
    const attendu = { situation: 'telephone_vide', etats: SANS_ETAT, pertes: AUCUNE };
    expect(comparerSauvegarde(await vide.depots.sauvegarde.lireTout(), lireFichier())).toEqual(attendu);
    await vide.depots.reglages.ecrire('derniere_sauvegarde', '2026-01-01T00:00:00.000Z');
    expect(comparerSauvegarde(await vide.depots.sauvegarde.lireTout(), lireFichier())).toEqual(attendu);
  });

  it('un réglage changé sur un téléphone sans autre donnée est une perte', async () => {
    const vide = await creerTelephone(null);
    await vide.depots.reglages.ecrire('jours_rappel_stockage', '9');
    expect(comparerSauvegarde(await vide.depots.sauvegarde.lireTout(), lireFichier())).toMatchObject({
      situation: 'pertes', pertes: { autres: true },
    });
  });

  it('base illisible', () => expect(comparerSauvegarde(null, lireFichier())).toEqual({ situation: 'base_illisible' }));
});

describe('pertes nommées', () => {
  const bonne = (d: Donnees) => void d.batteries.forEach((b) => (b.etat = 'bonne'));

  it('batterie, avec son historique : ni cycles, ni « autres changements » en plus', async () => {
    const resultat = await comparer({ telephone: bonne, fichier: (d) => { bonne(d); retirerBatterie(d, B.id); } });
    expect(resultat).toEqual({
      situation: 'pertes', etats: SANS_ETAT, pertes: { ...AUCUNE, batteries: [{ id: B.id, nom: B.numero }] },
    });
  });

  it('batterie écartée par le tri du fichier', async () => {
    const { pertes } = await comparer({
      telephone: bonne, fichier: (d) => { bonne(d); d.batteries.find((b) => b.id === B.id)!.etat = 'Gonflée'; },
    });
    expect(pertes.batteries).toEqual([{ id: B.id, nom: B.numero }]);
  });

  it('batterie gonflée seule perdue : la situation est bien une perte', async () => {
    const resultat = await comparer({
      telephone: (d) => { bonne(d); d.batteries.find((b) => b.id === B.id)!.etat = 'gonflee'; },
      fichier: (d) => { bonne(d); retirerBatterie(d, B.id); },
    });
    expect(resultat).toMatchObject({ situation: 'pertes', pertes: AUCUNE });
  });

  it('quads, archivés compris', async () => {
    const { pertes } = await comparer({ fichier: (d) => { d.quads = []; } });
    expect(pertes.quads).toEqual(D.quads.map(({ id, nom }) => ({ id, nom })));
    expect(D.quads.some((q) => q.archive === 1)).toBe(true);
  });

  it('builds ; un nom vide vaut `null`', async () => {
    const { pertes } = await comparer({ fichier: (d) => { d.builds = []; } });
    expect(pertes.builds).toEqual(D.builds.map(({ id, nom }) => ({ id, nom: nom === '' ? null : nom })));
    expect(D.builds.some((b) => b.nom === '')).toBe(true);
  });

  it('pièces non archivées ; une pièce archivée compte dans les « autres changements »', async () => {
    const [active, archivee] = [0, 1].map((archive) => D.piecesPerso.find((p) => p.archive === archive)!);
    const seule = await comparer({ sql: `UPDATE piece_perso SET id = 'x' WHERE id = '${active.id}'` });
    expect(seule.pertes).toMatchObject({ pieces: [{ id: 'x', nom: active.nom }] });
    const { pertes } = await comparer({ fichier: sans('piecesPerso', archivee.id) });
    expect(pertes).toEqual({ ...AUCUNE, autres: true });
  });
});

describe('cycles perdus sur une batterie gardée', () => {
  it('un cycle non annulé absent est compté', async () => {
    const { pertes } = await comparer({ fichier: sans('cycles', CYCLE.id) });
    expect(pertes).toEqual({ ...AUCUNE, cycles: 1 });
  });

  it('un cycle annulé ne l’est pas', async () => {
    const annule = (d: Donnees) => void (d.cycles.find((c) => c.id === CYCLE.id)!.annule = 1);
    const { pertes } = await comparer({ telephone: annule, fichier: sans('cycles', CYCLE.id) });
    expect(pertes).toEqual({ ...AUCUNE, autres: true });
  });

  it('batterie retrouvée par son code : ses cycles absents comptent', async () => {
    const { pertes } = await comparer({
      sql: `UPDATE batterie SET id = 'x' WHERE id = '${B.id}'; UPDATE cycle SET batterie_id = 'x' WHERE batterie_id = '${B.id}'`,
      fichier: sans('cycles', CYCLE.id),
    });
    expect(pertes).toMatchObject({ batteries: [], cycles: 1 });
  });
});

describe('autres changements', () => {
  const AUTRES = { situation: 'pertes', pertes: { ...AUCUNE, autres: true } };

  it.each(NOMS_TABLES)('%s : chaque champ modifié dans le fichier, un par un', async (table) => {
    const ici = await (await creerTelephone()).depots.sauvegarde.lireTout();
    const analyse = lireFichier();
    let essais = 0;
    for (const [i, ligne] of (analyse.sauvegarde.donnees[table] as unknown as LigneBrute[]).entries()) {
      if (ligne.cle === 'derniere_sauvegarde') continue;
      for (const champ of Object.keys(ligne)) {
        // Identifiants et code changent la correspondance, vérifiée ailleurs ; la valeur d'un chemin est ignorée.
        if (['id', 'code', 'cle', 'batterie_id', 'quad_id', 'photo_chemin'].includes(champ)) continue;
        const copie = structuredClone(analyse);
        (copie.sauvegarde.donnees[table] as unknown as LigneBrute[])[i][champ] = { change: true };
        expect([champ, comparerSauvegarde(ici, copie)]).toMatchObject([champ, AUTRES]);
        essais += 1;
      }
    }
    // `batteriesQuads` n'a que ses deux identifiants.
    expect(essais > 0).toBe(table !== 'batteriesQuads');
  });

  it.each(['resistancesInternes', 'evenementsBatteries', 'batteriesQuads', 'buildPieces', 'quadPieces', 'quadHistorique', 'reglages'] as const)(
    '%s : une ligne absente du fichier', async (table) => {
      expect(await comparer({ fichier: (d) => void d[table].shift() })).toMatchObject(AUTRES);
    },
  );

  it('l’ordre des clés d’un objet JSON ne compte pas', async () => {
    const inverser = (v: unknown) => Object.fromEntries(Object.entries(v as object).reverse());
    const { pertes } = await comparer({ fichier: (d) => d.piecesPerso.forEach((p) => (p.caracteristiques = inverser(p.caracteristiques))) });
    expect(pertes).toEqual(AUCUNE);
  });
});

describe('photos perdues (053)', () => {
  const [Q, ANCIEN] = D.quads;
  const AUTRE_PHOTO = '/9j/4AAQSkZJRgABAQAAAQABAAA=';
  const HIBOU = { id: Q.id, nom: Q.nom };
  const RIEN = { situation: 'aucune_perte', pertes: AUCUNE };
  const PHOTO_SEULE = { situation: 'pertes', pertes: { ...AUCUNE, photos: [HIBOU] } };
  const AUTRES = { situation: 'pertes', pertes: { ...AUCUNE, autres: true } };

  /** `ici` et `fichier` : photos par quad. `sql` : ce qui a changé sur le téléphone depuis la sauvegarde. */
  async function comparerPhotos({ ici, fichier = {}, sql, donnees }: {
    ici: Record<string, string>; fichier?: Record<string, string>; sql?: string; donnees?: (d: Donnees) => void;
  }) {
    const { base, depots } = await creerTelephone();
    if (sql) await base.executerScript(sql);
    const analyse = lireFichier(donnees);
    analyse.sauvegarde.photos = fichier;
    const resultat = comparerSauvegarde(await depots.sauvegarde.lireTout(), analyse, new Map(Object.entries(ici)));
    if (resultat.situation === 'base_illisible') throw new Error('base illisible');
    return { situation: resultat.situation, pertes: resultat.pertes };
  }
  const change = (champs = '') => `UPDATE quad SET modifie_le = '2026-12-26T09:00:00.000Z' ${champs} WHERE id = '${Q.id}'`;

  it.each<[string, Record<string, string>]>([['ajoutée', {}], ['remplacée', { [Q.id]: PHOTO }]])(
    '%s depuis la sauvegarde : seule la photo est annoncée, malgré `modifie_le`', async (_, fichier) => {
      expect(await comparerPhotos({ ici: { [Q.id]: AUTRE_PHOTO }, fichier, sql: change() })).toEqual(PHOTO_SEULE);
      expect(await comparerPhotos({ ici: { [Q.id]: AUTRE_PHOTO }, fichier })).toEqual(PHOTO_SEULE);
    },
  );

  it.each(["nom = 'Chouette'", "notes = 'x'", 'poids_pese_g = 1', 'archive = 1', "style_vol = 'course'", "date_construction = '2026-01-01'"])(
    'remplacée, et %s : la photo et les autres changements', async (champ) => {
      const { pertes } = await comparerPhotos({ ici: { [Q.id]: AUTRE_PHOTO }, fichier: { [Q.id]: PHOTO }, sql: change(`, ${champ}`) });
      expect(pertes).toMatchObject({ photos: [{ id: Q.id }], autres: true });
    },
  );

  it.each(["UPDATE batterie SET marque = 'x'", `UPDATE quad SET modifie_le = 'x' WHERE id = '${ANCIEN.id}'`])(
    'remplacée, et un changement ailleurs (%s) : les autres changements restent', async (sql) => {
      const { pertes } = await comparerPhotos({ ici: { [Q.id]: AUTRE_PHOTO }, fichier: { [Q.id]: PHOTO }, sql: `${change()}; ${sql}` });
      expect(pertes).toEqual({ ...AUCUNE, photos: [HIBOU], autres: true });
    },
  );

  it('même photo des deux côtés : rien ; `modifie_le` seul compte alors comme avant', async () => {
    const memes = { ici: { [Q.id]: PHOTO }, fichier: { [Q.id]: PHOTO } };
    expect(await comparerPhotos(memes)).toEqual(RIEN);
    expect(await comparerPhotos({ ...memes, sql: change() })).toEqual(AUTRES);
  });

  it('quad absent du fichier : seul le quad est nommé', async () => {
    const sansQuad = (d: Donnees) => {
      d.quads = d.quads.filter(({ id }) => id !== Q.id);
      for (const table of ['quadPieces', 'quadHistorique', 'batteriesQuads'] as const) d[table] = d[table].filter((l) => l.quad_id !== Q.id);
      d.cycles.forEach((c) => { if (c.quad_id === Q.id) c.quad_id = null; });
    };
    const { pertes } = await comparerPhotos({ ici: { [Q.id]: PHOTO }, donnees: sansQuad, sql: `UPDATE cycle SET quad_id = NULL WHERE quad_id = '${Q.id}'` });
    expect(pertes).toEqual({ ...AUCUNE, quads: [HIBOU] });
  });

  it('plusieurs quads, archivés compris : seuls ceux dont la photo change', async () => {
    const ici = { [Q.id]: AUTRE_PHOTO, [ANCIEN.id]: PHOTO };
    expect((await comparerPhotos({ ici })).pertes).toEqual({ ...AUCUNE, photos: [HIBOU, { id: ANCIEN.id, nom: ANCIEN.nom }] });
    expect((await comparerPhotos({ ici, fichier: { [ANCIEN.id]: PHOTO } })).pertes).toEqual({ ...AUCUNE, photos: [HIBOU] });
  });

  it('règle 4 : retirée ici, présente dans le fichier : pas nommée', async () => {
    const retiree = await comparerPhotos({ ici: {}, fichier: { [Q.id]: PHOTO }, sql: change(', photo_chemin = NULL') });
    expect(retiree).toEqual(AUTRES);
  });

  it('règle 5 : notée ici, mais illisible : pas nommée', async () => {
    expect(await comparerPhotos({ ici: {} })).toEqual(AUTRES);
    expect(await comparerPhotos({ ici: {}, fichier: { [Q.id]: PHOTO } })).toEqual(RIEN);
  });
});

it('copie d’une pièce de quad abîmée ici : une perte annoncée ; déjà vide des deux côtés, aucune (BUG-013)', async () => {
  const vider = (valeur: unknown) => (d: Donnees) => void (d.quadPieces[0].instantane = valeur);
  const abimee = await comparer({ sql: "UPDATE quad_piece SET instantane = '{' WHERE rowid = 1", fichier: vider('x') });
  expect(abimee).toMatchObject({ situation: 'pertes', pertes: { ...AUCUNE, autres: true } });
  expect(await comparer({ telephone: vider('x'), fichier: vider({}) })).toMatchObject({ situation: 'aucune_perte', pertes: AUCUNE });
});

it('pièce de quad dont la pièce ajoutée n’existe plus, des deux côtés : aucune perte (BUG-014)', async () => {
  const orpheline = (d: Donnees) => void Object.assign(d.quadPieces[1], { ref_type: 'perso', ref_id: 'absente' });
  expect(await comparer({ telephone: orpheline, fichier: orpheline })).toMatchObject({ situation: 'aucune_perte', pertes: AUCUNE });
});

it('ligne d’ici abîmée : la comparaison aboutit, un nom illisible vaut `null`', async () => {
  const { situation, pertes, etats } = await comparer({
    sql: `UPDATE piece_perso SET caracteristiques = '{abîmé'; UPDATE quad_piece SET instantane = 'x';
      UPDATE cycle SET batterie_id = 'orpheline'; UPDATE batterie SET numero = ' ', etat = 'x', code = 'abc', id = 'x' WHERE id = '${B.id}'`,
  });
  expect(situation).toBe('pertes');
  expect(pertes).toMatchObject({ batteries: [], autres: true, cycles: 0 });
  expect(etats).toMatchObject({ gonfleesDisparues: [], illisiblesDisparues: [{ id: 'x', nom: null }] });
});
