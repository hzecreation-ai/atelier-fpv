/** Fichier lisible dont certaines données sont abîmées : le reste est importé, chaque manque est rendu (réponse 2 du PO). */
import type { NomTable } from '@/donnees/depots/sauvegarde';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';
import { donneesV1Converties } from '../jeux/sauvegardeV1';

import reference from './reference-v1.json';
import reference2 from './reference-v2.json';

type Fichier = typeof reference;
type Donnees = Fichier['donnees'];
const D = donneesV1Converties(reference.donnees);
const QUAD = D.quads[0].id;
const [B1, B2] = D.batteries.map((b) => b.id);
const TABLES = Object.keys(D) as NomTable[];

/** Analyse du fichier de référence après une modification ; il doit rester importable. */
function analyserApres(modifier: (donnees: Donnees, fichier: Fichier) => unknown) {
  const fichier = structuredClone(reference);
  modifier(fichier.donnees, fichier);
  const analyse = analyserSauvegarde(JSON.stringify(fichier));
  if (!analyse.valide) throw new Error(analyse.refus);
  const { donnees } = analyse.sauvegarde;
  /** Nombre de lignes perdues, par table touchée. */
  const pertes: Partial<Record<NomTable, number>> = {};
  for (const table of TABLES) {
    const perdues = fichier.donnees[table].length - donnees[table].length;
    if (perdues > 0) pertes[table] = perdues;
  }
  return { ...analyse, donnees, pertes };
}
const resume = (manques: { table: string | null; champ: string; effet: string }[]) =>
  manques.map(({ table, champ, effet }) => `${table}.${champ} ${effet}`);

describe('une donnée abîmée dans chaque table', () => {
  /** Une valeur indispensable, dans une ligne dont aucune autre ne dépend (sauf pertes indiquées). */
  it.each<[NomTable, number, string, unknown, string | null, Partial<Record<NomTable, number>>]>([
    ['piecesPerso', 1, 'categorie', 'aile', 'Châssis corrigé', {}],
    ['builds', 1, 'cree_le', 'hier', null, {}],
    ['buildPieces', 0, 'quantite', 0, 'Hibou', {}],
    ['quads', 1, 'archive', 2, 'Ancien', {}],
    ['quadPieces', 0, 'quantite', 0, 'Hibou', {}],
    ['quadHistorique', 0, 'role', 'aile', 'Hibou', {}],
    ['cycles', 0, 'annule', true, 'B-001', {}],
    ['batteriesQuads', 0, 'quad_id', 'absent', 'B-001', {}],
    ['resistancesInternes', 0, 'valeur_totale_mohm', -1, 'B-001', {}],
    ['evenementsBatteries', 0, 'type', 'vol', 'B-001', {}],
    ['reglages', 0, 'valeur', 3, null, {}],
    ['batteries', 1, 'capacite_mah', '300', 'B-001', { evenementsBatteries: 2, batteriesQuads: 1 }],
  ])('%s : ligne écartée et nommée', (table, index, champ, valeur, nom, enPlus) => {
    const { trouves, pertes } = analyserApres((d) => Object.assign(d[table][index], { [champ]: valeur }));
    expect(trouves[0]).toMatchObject({ table, nom, champ, effet: 'ligne_ecartee' });
    expect(pertes).toEqual({ [table]: 1, ...enPlus });
    expect(trouves).toHaveLength(Object.values(pertes).reduce((a, b) => a + b, 0));
  });

  it.each<[NomTable, string]>([
    ['piecesPerso', 'marque'], ['piecesPerso', 'prix_centimes'], ['builds', 'poussee_saisie_g'], ['builds', 'style_vol'],
    ['buildPieces', 'poids_divers_g'], ['quads', 'poids_pese_g'], ['quads', 'date_construction'],
    ['quadHistorique', 'piece_retiree'], ['quadHistorique', 'note'], ['batteries', 'chargee_depuis'], ['batteries', 'c'],
    ['cycles', 'duree_vol_s'], ['cycles', 'quad_id'], ['resistancesInternes', 'valeurs_par_element_mohm'],
    ['evenementsBatteries', 'valeur'],
  ])('%s.%s : champ facultatif vidé, ligne gardée', (table, champ) => {
    const { trouves, pertes, donnees } = analyserApres((d) => Object.assign(d[table][0], { [champ]: [{ toString: 1 }] }));
    expect(resume(trouves)).toEqual([`${table}.${champ} champ_vide`]);
    expect(pertes).toEqual({});
    expect((donnees[table][0] as unknown as Record<string, unknown>)[champ]).toBeNull();
  });

  it.each<[string, unknown]>([
    ['poids en texte', { nom: 'X', poids_g: '12' }], ['texte', 'x'], ['liste', []], ['null', null], ['absente', undefined],
    ['clé `toString`', { nom: { toString: 1 } }],
  ])('copie d’une pièce de quad (%s) : vidée, la ligne garde tout le reste (BUG-013)', (_cas, instantane) => {
    for (const [i, ligne] of D.quadPieces.entries()) {
      const { trouves, pertes, donnees } = analyserApres((d) => Object.assign(d.quadPieces[i], { instantane }));
      expect(trouves).toEqual([{ table: 'quadPieces', id: ligne.id, nom: 'Hibou', champ: 'instantane', effet: 'champ_vide' }]);
      expect(pertes).toEqual({});
      expect(donnees.quadPieces).toEqual(D.quadPieces.map((l, j) => (j === i ? { ...l, instantane: {} } : l)));
    }
  });

  it.each(TABLES)('%s : ligne qui n’est pas un objet, ou aux valeurs piégées', (table) => {
    const { trouves, pertes } = analyserApres((d) => {
      const piege = { id: { toString: 1 }, cle: [], batterie_id: { toString: 1 }, quad_id: null, build_id: 3, nom: {}, numero: [] };
      (d[table] as unknown[]).push(null, 3, [], piege);
    });
    expect(pertes).toEqual({ [table]: 4 });
    expect(trouves).toHaveLength(4);
    expect(trouves.every((m) => m.table === table && m.id === null && m.nom === null)).toBe(true);
  });

  it('champ inconnu ou absent : la ligne est gardée si elle peut s’en passer', () => {
    const inconnu = analyserApres((d) => Object.assign(d.builds[0], { '<b>x</b>': 1 }));
    expect(resume(inconnu.trouves)).toEqual(['builds.? champ_vide']);
    expect(inconnu.donnees.builds).toEqual(D.builds);
    const absent = analyserApres((d) => Reflect.deleteProperty(d.quads[0], 'notes'));
    expect(resume(absent.trouves)).toEqual(['quads.notes champ_vide']);
  });
});

describe('batteries', () => {
  it('état inconnu : batterie écartée avec son historique et nommée, jamais reclassée ; les autres intactes', () => {
    const { trouves, pertes, donnees } = analyserApres((d) => {
      Object.assign(d.batteries[0], { numero: 'B-07', etat: 'Gonflée' });
    });
    expect(trouves[0]).toEqual({ table: 'batteries', id: B1, nom: 'B-07', champ: 'etat', effet: 'ligne_ecartee' });
    expect(trouves.every((m) => m.nom === 'B-07' && m.effet === 'ligne_ecartee')).toBe(true);
    expect(pertes).toEqual({ batteries: 1, cycles: 2, evenementsBatteries: 1, resistancesInternes: 2, batteriesQuads: 1 });
    expect(donnees.batteries).toEqual([D.batteries[1]]);
    expect(donnees.evenementsBatteries).toEqual(D.evenementsBatteries.filter((e) => e.batterie_id === B2));
  });

  it.each(['ABC', 'ABCDEFG0', 'abcdefg2', null])('code non valable (%s) : batterie écartée', (code) => {
    const { trouves, donnees } = analyserApres((d) => Object.assign(d.batteries[0], { code }));
    expect(trouves[0]).toMatchObject({ table: 'batteries', champ: 'code', effet: 'ligne_ecartee' });
    expect(donnees.batteries).toHaveLength(1);
  });

  it('numéro illisible : batterie écartée, sans nom', () => {
    const { trouves } = analyserApres((d) => Object.assign(d.batteries[0], { numero: '' }));
    expect(trouves[0]).toMatchObject({ id: B1, nom: null, champ: 'numero' });
  });
});

describe('colonnes de la version 2 (ticket 047)', () => {
  const analyserV2 = (table: 'builds' | 'quads' | 'batteries', champ: string, valeur: unknown) => {
    const fichier = structuredClone(reference2);
    if (valeur === undefined) Reflect.deleteProperty(fichier.donnees[table][0], champ);
    else Object.assign(fichier.donnees[table][0], { [champ]: valeur });
    const analyse = analyserSauvegarde(JSON.stringify(fichier));
    if (!analyse.valide) throw new Error(analyse.refus);
    return analyse;
  };

  it.each<['builds' | 'quads' | 'batteries', string, unknown]>([
    ['batteries', 'chimie', 'nimh'], ['batteries', 'chimie', 'LiPo'], ['batteries', 'chimie', ''], ['batteries', 'chimie', undefined],
    ['quads', 'poids_pese_le', 'hier'], ['quads', 'poids_pese_le', '2026-12-21'], ['quads', 'poids_pese_le', undefined],
    ['builds', 'poussee_saisie_pour', 6], ['builds', 'poussee_saisie_pour', undefined],
  ])('%s.%s = %j : vidé et signalé, le reste de la ligne et du fichier est gardé', (table, champ, valeur) => {
    const { trouves, sauvegarde } = analyserV2(table, champ, valeur);
    const [ligne] = reference2.donnees[table];
    const nom = 'numero' in ligne ? ligne.numero : ligne.nom;
    expect(trouves).toEqual([{ table, id: ligne.id, nom, champ, effet: 'champ_vide' }]);
    const attendu = structuredClone(reference2.donnees);
    Object.assign(attendu[table][0], { [champ]: null });
    expect(sauvegarde.donnees).toEqual(attendu);
  });
});

describe('liens cassés en cascade', () => {
  it('quad écarté : pièces, historique et liens aussi ; les cycles de ses batteries restent, sans quad', () => {
    const { trouves, pertes, donnees } = analyserApres((d) => Object.assign(d.quads[0], { cree_le: null }));
    expect(trouves[0]).toEqual({ table: 'quads', id: QUAD, nom: 'Hibou', champ: 'cree_le', effet: 'ligne_ecartee' });
    expect(pertes).toEqual({ quads: 1, quadPieces: 3, quadHistorique: 1, batteriesQuads: 2 });
    expect(donnees.cycles).toEqual(D.cycles.map((c) => ({ ...c, quad_id: null })));
    expect(resume(trouves)).toContain('cycles.quad_id champ_vide');
    // Sa photo est ignorée : le quad entier est déjà signalé.
    expect(trouves.some((m) => m.champ === 'photo')).toBe(false);
  });

  it('build écarté : ses pièces aussi ; le quad qui en vient reste, sans build d’origine', () => {
    const { trouves, pertes, donnees } = analyserApres((d) => Object.assign(d.builds[0], { id: '../x' }));
    expect(pertes).toEqual({ builds: 1, buildPieces: 4 });
    expect(donnees.quads[0].build_origine_id).toBeNull();
    expect(resume(trouves)).toContain('quads.build_origine_id champ_vide');
  });

  it('pièce ajoutée écartée : les lignes qui y renvoient aussi, au nom de leur build', () => {
    const { trouves, pertes } = analyserApres((d) => Object.assign(d.piecesPerso[0], { nom: '' }));
    expect(pertes).toEqual({ piecesPerso: 1, buildPieces: 1 });
    expect(trouves[1]).toMatchObject({ table: 'buildPieces', nom: 'Hibou', champ: 'ref_id' });
  });

  it('caractéristiques illisibles : la pièce garde son nom et son poids, rien n’est écarté', () => {
    const { trouves, pertes, donnees } = analyserApres((d) => Object.assign(d.piecesPerso[0].caracteristiques, { kv: 'vite' }));
    expect(resume(trouves)).toEqual(['piecesPerso.caracteristiques champ_vide']);
    expect(pertes).toEqual({});
    expect(donnees.piecesPerso[0]).toMatchObject({ poids_g: 32.5, caracteristiques: {} });
  });

  it.each([
    ['buildPieces', 'build_id'], ['quadPieces', 'quad_id'], ['quadHistorique', 'quad_id'], ['cycles', 'batterie_id'],
    ['batteriesQuads', 'batterie_id'], ['resistancesInternes', 'batterie_id'], ['evenementsBatteries', 'batterie_id'],
  ] as const)('%s.%s vers une ligne absente : ligne écartée, sans nom', (table, champ) => {
    const { trouves, pertes } = analyserApres((d) => Object.assign(d[table][0], { [champ]: 'absent' }));
    expect(trouves).toMatchObject([{ table, nom: null, champ, effet: 'ligne_ecartee' }]);
    expect(pertes).toEqual({ [table]: 1 });
  });

  it('build vers une pièce ajoutée absente : ligne écartée, il n’en a pas de copie', () => {
    const { pertes } = analyserApres((d) => Object.assign(d.buildPieces[1], { ref_type: 'perso', ref_id: 'absente' }));
    expect(pertes).toEqual({ buildPieces: 1 });
  });

  it('quad vers une pièce ajoutée absente : ligne gardée telle quelle, rien à signaler (BUG-014)', () => {
    const absente = { ref_type: 'perso', ref_id: 'absente' } as const;
    const { trouves, donnees } = analyserApres((d) => Object.assign(d.quadPieces[1], absente));
    expect(trouves).toEqual([]);
    expect(donnees.quadPieces).toEqual(D.quadPieces.map((l, i) => (i === 1 ? { ...l, ...absente } : l)));
  });

  it('pièce du catalogue inconnue : acceptée, elle peut venir d’un catalogue plus récent', () => {
    expect(analyserApres((d) => Object.assign(d.quadPieces[1], { ref_type: 'catalogue', ref_id: 'future' })).trouves).toEqual([]);
  });
});

describe('doublons et règles entre champs', () => {
  it.each<[string, (d: Donnees) => unknown, string]>([
    ['code de batterie', (d) => d.batteries.push({ ...d.batteries[0], id: 'autre' }), 'batteries.code'],
    ['identifiant', (d) => d.cycles.push(d.cycles[0]), 'cycles.id'],
    ['association', (d) => d.batteriesQuads.push(d.batteriesQuads[0]), 'batteriesQuads.quad_id'],
    ['réglage', (d) => d.reglages.push({ ...d.reglages[0], valeur: 'x' }), 'reglages.cle'],
    ['deux moteurs dans un build', (d) => d.buildPieces.push({ ...d.buildPieces[1], id: 'autre' }), 'buildPieces.role'],
    ['deux moteurs dans un quad', (d) => d.quadPieces.push({ ...d.quadPieces[2], id: 'autre' }), 'quadPieces.role'],
  ])('%s : le premier est gardé', (_cas, modifier, champ) => {
    const { trouves, donnees } = analyserApres(modifier);
    expect(resume(trouves)).toEqual([`${champ} ligne_ecartee`]);
    expect(donnees).toEqual(D);
  });

  it.each<[string, (d: Donnees) => unknown, string]>([
    ['pièce sans poids ni origine', (d) => Object.assign(d.piecesPerso[0], { poids_g: null }), 'piecesPerso.poids_g'],
    ['référence à moitié remplie', (d) => Object.assign(d.buildPieces[1], { ref_type: null }), 'buildPieces.ref_id'],
    ['pièce sans référence', (d) => Object.assign(d.quadPieces[1], { ref_type: null, ref_id: null }), 'quadPieces.ref_id'],
    ['historique vide', (d) => Object.assign(d.quadHistorique[0], { piece_retiree: null, piece_posee: null }), 'quadHistorique.piece_posee'],
  ])('%s : ligne écartée', (_cas, modifier, champ) => {
    expect(resume(analyserApres(modifier).trouves)).toContain(`${champ} ligne_ecartee`);
  });
});

describe('photos', () => {
  const manque = [{ table: 'quads', id: QUAD, nom: 'Hibou', champ: 'photo', effet: 'champ_vide' }];

  it.each(['PHN2Zz4=', '/9j/@@@@', '', 3, null])('abîmée (%s) : quad gardé sans photo', (photo) => {
    const { trouves, sauvegarde, pertes } = analyserApres((_d, f) => Object.assign(f.photos, { [QUAD]: photo }));
    expect(trouves).toEqual(manque);
    expect(sauvegarde.photos).toEqual({});
    expect(pertes).toEqual({});
    expect(sauvegarde.donnees.quads[0].photo_chemin).toBeNull();
  });

  it('disparue du fichier sans y être notée : signalée', () => {
    expect(analyserApres((_d, f) => Reflect.deleteProperty(f.photos, QUAD)).trouves).toEqual(manque);
  });

  it('sans quad, ou dont la clé est un chemin : ignorée', () => {
    const photo = Object.values(reference.photos)[0];
    const { trouves, sauvegarde } = analyserApres((_d, f) => Object.assign(f.photos, { inconnu: photo, '../../x': photo }));
    expect(trouves).toEqual([]);
    expect(sauvegarde.photos).toEqual(reference.photos);
  });
});

describe('manques notés dans le fichier', () => {
  const note = { table: 'batteries', id: 'b', nom: 'B-07', champ: 'etat', effet: 'ligne_ecartee' };

  it('rendus à part de ceux trouvés à la lecture', () => {
    const { dejaNotes, trouves } = analyserApres((d, f) => {
      Object.assign(f, { manques: [note] });
      Object.assign(d.quads[0], { poids_pese_g: 'lourd' });
    });
    expect(dejaNotes).toEqual([note]);
    expect(resume(trouves)).toEqual(['quads.poids_pese_g champ_vide']);
  });

  it.each([null, 3, {}, { ...note, table: 'vols' }, { ...note, nom: 'x'.repeat(101) }, { ...note, champ: '<b>' }, { ...note, plus: 1 }])(
    'entrée abîmée (%j) : comptée comme un manque sans nom',
    (entree) => {
      const { dejaNotes } = analyserApres((_d, f) => Object.assign(f, { manques: [entree, note] }));
      expect(dejaNotes).toEqual([{ table: null, id: null, nom: null, champ: '?', effet: 'champ_vide' }, note]);
    },
  );
});

describe('plus rien à garder', () => {
  it('toutes les lignes abîmées : refus', () => {
    const fichier = structuredClone(reference) as unknown as { donnees: Record<string, unknown[]> };
    for (const table of TABLES) fichier.donnees[table] = fichier.donnees[table].map(() => ({}));
    expect(analyserSauvegarde(JSON.stringify(fichier))).toEqual({ valide: false, refus: 'sauvegarde.refus.illisible' });
  });

  it('aucune ligne : sauvegarde vide mais valable', () => {
    const vide = { ...reference, photos: {}, donnees: Object.fromEntries(TABLES.map((t) => [t, []])) };
    expect(analyserSauvegarde(JSON.stringify(vide))).toMatchObject({ valide: true, dejaNotes: [], trouves: [] });
  });
});

it('ce qui reste s’importe vraiment, même avec une ligne abîmée dans chaque table', async () => {
  const analyse = analyserApres((d) => {
    for (const table of TABLES) (d[table] as unknown[]).unshift({ id: `abime-${table}` });
    Object.assign(d.batteries[1], { etat: 'neuve' });
    Object.assign(d.quads[1], { nom: null });
  });
  const cheminsPhotos = new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, 'p.jpg']));
  const { base, depots } = await creerDepotsDeTest();
  await importerSauvegarde(depots, analyse, { cheminsPhotos, maintenant: '2026-12-26T08:00:00.000Z' });
  expect(await compterLignes(base, 'batterie')).toBe(1);
  expect(await compterLignes(base, 'quad')).toBe(1);
  expect(await compterLignes(base, 'cycle')).toBe(0);
  expect(await base.lire('PRAGMA foreign_key_check')).toEqual([]);
});

describe('hélice de vol 3D et type de batterie dans une sauvegarde de version 1 (tickets 048 et 041-14b)', () => {
  /** Pièce de référence changée en hélice ou en batterie : ajoutée par le pilote, ou correction d'une pièce du catalogue. */
  const importee = (categorie: string, origine: string | null, caracteristiques: object) => {
    const { trouves, donnees } = analyserApres((d) => {
      d.buildPieces = d.buildPieces.filter(({ ref_type }) => ref_type !== 'perso');
      Object.assign(d.piecesPerso[0], { categorie, id_catalogue_origine: origine, caracteristiques });
    });
    return [donnees.piecesPerso[0].caracteristiques, resume(trouves)];
  };
  const VIDE = [{}, ['piecesPerso.caracteristiques champ_vide']];

  it('case cochée : gardée, dans une hélice ajoutée comme dans une correction', () => {
    expect(importee('helice', null, { profil_3d: true })).toEqual([{ profil_3d: true }, []]);
    expect(importee('helice', 'helice-gemfan-d90s-5', { profil_3d: true })).toEqual([{ profil_3d: true }, []]);
  });

  it('case décochée : gardée dans la correction d’une hélice, refusée partout ailleurs', () => {
    expect(importee('helice', 'helice-gemfan-353d', { profil_3d: false })).toEqual([{ profil_3d: false }, []]);
    expect(importee('helice', null, { profil_3d: false })).toEqual(VIDE);
    expect(importee('batterie', 'batterie-x', { profil_3d: false })).toEqual(VIDE);
    expect(importee('helice', 'helice-gemfan-353d', { profil_3d: 'non' })).toEqual(VIDE);
  });

  it('type de batterie : gardé dans une pièce ajoutée et dans une correction, refusé s’il est inconnu', () => {
    expect(importee('batterie', null, { chimie: 'li_ion' })).toEqual([{ chimie: 'li_ion' }, []]);
    expect(importee('batterie', 'batterie-x', { chimie: 'lihv' })).toEqual([{ chimie: 'lihv' }, []]);
    expect(importee('batterie', null, { chimie: 'nimh' })).toEqual(VIDE);
  });
});
