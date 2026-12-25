/** Batteries en double et identifiants réservés (BUG-004) : une batterie gonflée ne doit jamais devenir « Bonne ». */
import { type LigneBrute, NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import { PHOTO } from '../jeux/atelier';
import { donneesV1Converties } from '../jeux/sauvegardeV1';

import reference from './reference-v1.json';

type Fichier = Omit<typeof reference, 'donnees' | 'photos'> & {
  donnees: Record<NomTable, LigneBrute[]>;
  photos: Record<string, string>;
};
const copier = () => structuredClone(reference) as unknown as Fichier;

/** B a un historique (2 cycles, 1 événement, 2 mesures, 1 quad) ; TEMOIN est une autre batterie, sans doublon. */
const [B, TEMOIN] = donneesV1Converties(copier().donnees).batteries;
const CODE_2 = 'HJKLMNP2';
const CODE_3 = 'HJKLMNP3';
const MAINTENANT = '2026-12-26T08:00:00.000Z';
const ENFANTS = ['cycles', 'evenementsBatteries', 'resistancesInternes', 'batteriesQuads'] as const;

function lireValide(fichier: Fichier) {
  const analyse = analyserSauvegarde(JSON.stringify(fichier));
  if (!analyse.valide) throw new Error(analyse.refus);
  return { ...analyse, donnees: analyse.sauvegarde.donnees as unknown as Record<NomTable, LigneBrute[]> };
}

/** Importe des lignes de batterie mises à la place de B, et contrôle ce qui vaut dans tous les cas. */
async function importerBatteries(lignes: LigneBrute[]) {
  const fichier = copier();
  const { donnees: d } = fichier;
  d.batteries.splice(0, 1, ...lignes);
  // Un historique aussi pour les identifiants « b2 », « b3 »…
  for (const id of new Set(lignes.map((l) => l.id).filter((x): x is string => typeof x === 'string' && x !== B.id))) {
    for (const table of ENFANTS) {
      const modele = d[table].find((l) => l.batterie_id === B.id)!;
      const { id: _id, ...reste } = modele;
      d[table].push({ ...reste, ...(table !== 'batteriesQuads' && { id: `${table}-${id}` }), batterie_id: id });
    }
  }

  const analyse = lireValide(fichier);
  const { donnees, trouves } = analyse;
  // Chaque ligne perdue est comptée, une fois.
  for (const table of NOMS_TABLES) {
    const notees = trouves.filter((m) => m.table === table && m.effet === 'ligne_ecartee').length;
    expect([table, fichier.donnees[table].length - donnees[table].length]).toEqual([table, notees]);
  }
  // Aucun lien orphelin, et l'autre batterie est intacte avec son historique.
  const ids = new Set(donnees.batteries.map((b) => b.id));
  for (const table of ENFANTS) {
    expect(donnees[table].every((l) => ids.has(l.batterie_id))).toBe(true);
    const duTemoin = (liste: LigneBrute[]) => liste.filter((l) => l.batterie_id === TEMOIN.id);
    expect(duTemoin(donnees[table])).toEqual(duTemoin(copier().donnees[table]));
  }
  expect(donnees.batteries).toContainEqual(TEMOIN);

  const { base, depots } = await creerDepotsDeTest();
  await depots.reglages.ecrire('derniere_sauvegarde', '2025-01-01T00:00:00.000Z');
  await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map([['id-9', 'p.jpg']]), maintenant: MAINTENANT });
  expect(await base.lire('PRAGMA foreign_key_check')).toEqual([]);
  expect(await depots.reglages.lire('derniere_sauvegarde')).toBeNull();

  return {
    gardees: donnees.batteries.filter((b) => b.id !== TEMOIN.id),
    manques: trouves.filter((m) => m.table === 'batteries'),
    historique: ENFANTS.flatMap((table) => donnees[table].filter((l) => l.batterie_id !== TEMOIN.id)),
  };
}

function permutations<T>(liste: T[]): T[][] {
  if (liste.length <= 1) return [liste];
  return liste.flatMap((x, i) => permutations([...liste.slice(0, i), ...liste.slice(i + 1)]).map((p) => [x, ...p]));
}
const sansEtat = (): LigneBrute => {
  const { etat: _etat, ...reste } = B;
  return reste;
};

describe('états différents ou illisibles : toutes les lignes écartées, dans n’importe quel ordre', () => {
  it.each<[string, LigneBrute[]]>([
    ['« bonne » et « gonflee »', [{ ...B, etat: 'bonne' }, { ...B, etat: 'gonflee' }]],
    ['« Gonflée » (illisible) et « bonne »', [{ ...B, etat: 'Gonflée' }, { ...B, etat: 'bonne' }]],
    ['« bonne » et état absent', [{ ...B, etat: 'bonne' }, sansEtat()]],
    ['deux états illisibles identiques', [{ ...B, etat: 'neuve' }, { ...B, etat: 'neuve' }]],
    ['deux états illisibles identiques, une capacité aussi', [{ ...B, etat: 'neuve', capacite_mah: 'x' }, { ...B, etat: 'neuve' }]],
    ['deux états absents', [sansEtat(), sansEtat()]],
    ['« gonflee » et « retiree »', [{ ...B, etat: 'gonflee' }, { ...B, etat: 'retiree' }]],
    ['même code, identifiants différents', [{ ...B, etat: 'bonne' }, { ...B, id: 'b2', etat: 'gonflee' }]],
    ['même identifiant, codes différents', [{ ...B, etat: 'bonne' }, { ...B, code: CODE_2, etat: 'a_surveiller' }]],
    ['même code, un identifiant illisible', [{ ...B, etat: 'bonne' }, { ...B, id: null, etat: 'gonflee' }]],
    ['même identifiant, un code illisible', [{ ...B, etat: 'bonne' }, { ...B, code: 'abc', etat: 'gonflee' }]],
    ['« gonflee » à la capacité illisible', [{ ...B, etat: 'gonflee', capacite_mah: 'x' }, { ...B, etat: 'bonne' }]],
    ['trois fois la même', [{ ...B, etat: 'bonne' }, { ...B, etat: 'bonne' }, { ...B, etat: 'gonflee' }]],
    ['trois codes identiques', [{ ...B, etat: 'bonne' }, { ...B, id: 'b2', etat: 'bonne' }, { ...B, id: 'b3', etat: 'gonflee' }]],
    [
      'de proche en proche : A et B par l’identifiant, B et C par le code',
      [{ ...B, etat: 'bonne' }, { ...B, code: CODE_2, etat: 'bonne' }, { ...B, id: 'b2', code: CODE_2, etat: 'gonflee' }],
    ],
    [
      'quatre lignes, deux paires reliées par une ligne',
      [
        { ...B, etat: 'gonflee' }, { ...B, id: 'b2', code: CODE_2, etat: 'bonne' },
        { ...B, id: 'b2', code: CODE_3, etat: 'bonne' }, { ...B, code: CODE_3, etat: 'bonne' },
      ],
    ],
  ])('%s', async (_cas, lignes) => {
    for (const ordre of permutations(lignes.map((ligne, i): LigneBrute => ({ ...ligne, numero: `B-0${i}` })))) {
      const { gardees, manques, historique } = await importerBatteries(ordre);
      expect(gardees).toEqual([]);
      expect(historique).toEqual([]);
      expect(manques).toEqual(
        ordre.map(({ id, numero }) => ({ table: 'batteries', id, nom: numero, champ: 'etat', effet: 'ligne_ecartee' })),
      );
    }
  });

  it('chaîne de 3 000 lignes reliées une à une, la dernière gonflée', () => {
    const fichier = copier();
    const code = (n: number) => `HJKLM${[n >> 10, n >> 5, n].map((x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x & 31]).join('')}`;
    const lignes = Array.from({ length: 3000 }, (_, i) => ({
      ...B, id: `c-${i >> 1}`, code: code((i + 1) >> 1), etat: i === 2999 ? 'gonflee' : 'bonne',
    }));
    fichier.donnees.batteries.splice(0, 1, ...lignes);
    expect(lireValide(fichier).donnees.batteries).toEqual([TEMOIN]);
  });
});

describe('états lisibles et identiques : la première ligne valable est gardée', () => {
  it.each(['bonne', 'gonflee'])('« %s » deux ou trois fois, avec son historique', async (etat) => {
    for (const nombre of [2, 3]) {
      const lignes = Array.from({ length: nombre }, (_, i): LigneBrute => ({ ...B, etat, numero: `B-0${i}` }));
      const { gardees, manques, historique } = await importerBatteries(lignes);
      expect(gardees).toEqual([lignes[0]]);
      expect(historique).toHaveLength(6);
      expect(manques.map((m) => m.nom)).toEqual(lignes.slice(1).map((l) => l.numero));
    }
  });

  it('première ligne non valable : la suivante est gardée', async () => {
    const { gardees, manques } = await importerBatteries([{ ...B, capacite_mah: 0 }, B]);
    expect(gardees).toEqual([B]);
    expect(manques).toMatchObject([{ champ: 'capacite_mah' }]);
  });

  it('même code, identifiants différents : l’historique de la ligne écartée l’est aussi', async () => {
    const { gardees, manques, historique } = await importerBatteries([B, { ...B, id: 'b2' }]);
    expect(gardees).toEqual([B]);
    expect(manques).toMatchObject([{ id: 'b2', champ: 'code' }]);
    expect(historique.every((l) => l.batterie_id === B.id)).toBe(true);
  });
});

it('codes ou identifiants illisibles identiques : pas la même batterie, chacune est jugée seule', async () => {
  const codes = await importerBatteries([{ ...B, code: 'abc' }, { ...B, id: 'b2', code: 'abc', etat: 'gonflee' }]);
  expect(codes.manques.map((m) => m.champ)).toEqual(['code', 'code']);
  const ids = await importerBatteries([
    { ...B, id: '../x' }, { ...B, id: '../x', code: CODE_2, etat: 'gonflee' }, { ...B, id: '__proto__', code: CODE_3 },
  ]);
  expect(ids.manques.map((m) => m.champ)).toEqual(['id', 'id', 'id']);
});

describe('identifiants réservés de JavaScript', () => {
  /** Donne un autre identifiant au quad de référence, et à tout ce qui y renvoie. */
  function renommerQuad(nouveau: string) {
    const fichier = copier();
    const { donnees: d } = fichier;
    d.quads[0].id = nouveau;
    for (const table of ['quadPieces', 'quadHistorique', 'cycles', 'batteriesQuads'] as const) {
      for (const ligne of d[table]) if (ligne.quad_id === 'id-9') ligne.quad_id = nouveau;
    }
    fichier.photos = nouveau === '__proto__' ? {} : { [nouveau]: PHOTO };
    return fichier;
  }
  const OPTIONS = {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: reference.exporteLe, momentLocal: { jour: 20_812, heure_ms: 0 },
  };

  it('`__proto__` : quad, pièces et historique écartés, cycle gardé sans quad, et l’export suivant réussit', async () => {
    const analyse = lireValide(renommerQuad('__proto__'));
    const { donnees, trouves } = analyse;
    expect(trouves[0]).toEqual({ table: 'quads', id: null, nom: 'Hibou', champ: 'id', effet: 'ligne_ecartee' });
    expect(donnees.quads).toHaveLength(1);
    expect([donnees.quadPieces, donnees.quadHistorique, donnees.batteriesQuads]).toEqual([[], [], []]);
    expect(trouves.filter((m) => m.table === 'batteriesQuads').map((m) => m.id)).toEqual([null, null]);
    expect(donnees.cycles).toEqual(copier().donnees.cycles.map((c) => ({ ...c, quad_id: null })));

    const { depots } = await creerDepotsDeTest();
    await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(), maintenant: MAINTENANT });
    const { manques } = await exporterSauvegarde(depots, { ...OPTIONS, photos: new Map([['__proto__', PHOTO]]) });
    expect(manques).toEqual([]);
  });

  it.each(['constructor', 'toString', 'hasOwnProperty', 'toJSON', 'prototype'])('`%s` : identifiant ordinaire, photo comprise', async (id) => {
    const fichier = renommerQuad(id);
    const analyse = lireValide(fichier);
    expect(analyse.trouves).toEqual([]);
    const { depots } = await creerDepotsDeTest();
    await importerSauvegarde(depots, analyse, {
      cheminsPhotos: new Map([[id, String(fichier.donnees.quads[0].photo_chemin)]]),
      maintenant: MAINTENANT,
    });
    const { contenu, manques } = await exporterSauvegarde(depots, { ...OPTIONS, photos: new Map([[id, PHOTO]]) });
    expect(manques).toEqual([]);
    const relu = JSON.parse(contenu) as Fichier;
    const { reglages, ...autres } = relu.donnees;
    const { reglages: avant, ...attendus } = fichier.donnees;
    expect(autres).toEqual(donneesV1Converties(attendus));
    expect(reglages.slice(0, -1)).toEqual(avant);
    expect(relu.photos[id]).toBe(PHOTO);
  });
});
