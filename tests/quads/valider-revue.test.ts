/** Revue du ticket 020 : créer une fiche est tout ou rien, à chaque écriture, et la copie vient d'un seul état du build. */
import { type BaseSql, creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import { validerBuild } from '@/quads/validation';

import { creerMoteurSqlJs } from '../baseSqlJs';

const PIECES = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  esc: 'esc-speedybee-bls-55a-30x30', camera: 'camera-foxeer-micro-toothless-3',
} as const;
const FICHE = { nom: 'Q', date_construction: '2026-12-26' };

let base: BaseSql;
let depots: ReturnType<typeof creerDepots>;
let restantes: number;
let buildId: string;
/** Appelé avant chaque lecture. */
let avantLecture: (sql: string) => void;

beforeEach(async () => {
  restantes = Number.POSITIVE_INFINITY;
  avantLecture = () => {};
  const moteur = await creerMoteurSqlJs();
  const espion: MoteurSql = {
    ...moteur,
    async executer(sql, parametres) {
      restantes -= 1;
      if (restantes === 0) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
    async lire(sql, parametres) {
      avantLecture(sql);
      return moteur.lire(sql, parametres);
    },
  };
  base = creerBaseSql(espion);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  depots = creerDepots({ base, nouvelId: () => `id-${++ids}`, maintenant: () => '2026-12-26T12:00:00.000Z' });
  buildId = (await depots.builds.creer({ nom: 'B', style_vol: 'freestyle' })).id;
  for (const [role, ref_id] of Object.entries(PIECES)) {
    await depots.builds.poserPiece(buildId, { role: role as keyof typeof PIECES, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
});

const tout = async () => Object.fromEntries(await Promise.all(['quad', 'quad_piece', 'quad_historique', 'build', 'build_piece'].map(async (t) => [t, await base.lire(`SELECT * FROM ${t}`)])));

it('une panne à n’importe quelle écriture ne laisse rien, et ne touche pas au build', async () => {
  const avant = await tout();
  let pannes = 0;
  for (let n = 1; n < 20; n += 1) {
    restantes = n;
    const id = await validerBuild(depots, buildId, FICHE).catch(() => undefined);
    restantes = Number.POSITIVE_INFINITY;
    if (id !== undefined) break;
    pannes += 1;
    expect(await tout()).toEqual(avant);
  }
  expect(pannes).toBe(6); // le quad et ses cinq pièces
  const apres = await tout();
  expect([apres.quad.length, apres.quad_piece.length]).toEqual([1, 5]);
  expect([apres.build, apres.build_piece]).toEqual([avant.build, avant.build_piece]);
});

it('un changement du build pendant la validation passe après : la copie ne mélange pas deux états', async () => {
  let changement: Promise<unknown> | undefined;
  avantLecture = (sql) => {
    // Pendant la lecture du build, avant celle de ses pièces.
    if (changement || !/FROM build\b/.test(sql)) return;
    changement = depots.builds.supprimer(buildId);
  };
  const id = await validerBuild(depots, buildId, FICHE);
  await changement;
  expect(changement).toBeDefined();
  expect((await depots.quads.listerPieces(id!)).lignes).toHaveLength(5);
  expect(await depots.builds.lire(buildId)).toBeNull();
});
