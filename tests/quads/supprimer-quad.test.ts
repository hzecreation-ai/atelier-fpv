/** Suppression réelle d'un quad (D28) : rien n'en reste, ni en base ni dans une sauvegarde ; batteries et cycles gardés. */
import { type BaseSql, creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import { exporterSauvegarde } from '@/sauvegarde/export';

import { creerMoteurSqlJs } from '../baseSqlJs';

let base: BaseSql;
let depots: ReturnType<typeof creerDepots>;
let restantes: number;
let quadId: string;
let batterieId: string;

beforeEach(async () => {
  restantes = Number.POSITIVE_INFINITY;
  const moteur = await creerMoteurSqlJs();
  const avecPanne: MoteurSql = {
    ...moteur,
    async executer(sql, parametres) {
      restantes -= 1;
      if (restantes === 0) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
  };
  base = creerBaseSql(avecPanne);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  let secondes = 0;
  depots = creerDepots({ base, nouvelId: () => `id-${++ids}`, maintenant: () => new Date(Date.UTC(2026, 0, 1, 12, 0, secondes++)).toISOString() });

  const esc = (nom: string) => ({ role: 'esc', ref_type: 'catalogue', ref_id: nom, quantite: 1, instantane: { nom, poids_g: 10 } }) as const;
  const build = await depots.builds.creer({ nom: 'Hibou' });
  quadId = (await depots.quads.creer({ nom: 'Quad à effacer', notes: 'secret', build_origine_id: build.id }, [esc('ESC-A')])).id;
  const [monte] = (await depots.quads.listerPieces(quadId)).lignes;
  await depots.quads.remplacerPiece(monte.id, esc('ESC-B'));
  await depots.quads.creer({ nom: 'Voisin' }, [esc('ESC-C')]);
  batterieId = (await depots.batteries.creer({ code: 'ABCDEFG2', numero: 'B-01', s: 6, capacite_mah: 1300 })).id;
  await depots.batteriesQuads.associer(batterieId, quadId);
  await depots.cycles.ajouter(batterieId, { quad_id: quadId, duree_vol_s: 200 });
  await depots.cycles.ajouter(batterieId, { quad_id: quadId });
});

const TABLES = ['quad', 'quad_piece', 'quad_historique', 'batterie_quad', 'cycle', 'batterie', 'build', 'evenement_batterie'];
const tout = async () => Object.fromEntries(await Promise.all(TABLES.map(async (table) => [table, await base.lire(`SELECT * FROM ${table}`)])));
const sauvegarder = async () =>
  (
    await exporterSauvegarde(depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:15:00.000Z',
      momentLocal: { jour: 20447, heure_ms: 0 }, photos: new Map(),
    })
  ).contenu;

it('efface fiche, pièces, historique et lien ; la batterie garde ses deux cycles, sans quad', async () => {
  const avant = await tout();
  expect(await sauvegarder()).toContain(quadId);
  await depots.quads.supprimer(quadId);

  const apres = await tout();
  expect(JSON.stringify(apres)).not.toContain(quadId);
  expect(await sauvegarder()).not.toMatch(new RegExp(`${quadId}"|Quad à effacer|secret|ESC-[AB]`));
  expect(apres.quad).toMatchObject([{ nom: 'Voisin' }]);
  expect(apres.quad_piece).toHaveLength(1);
  expect(apres.cycle).toEqual(avant.cycle.map((cycle: object) => ({ ...cycle, quad_id: null })));
  for (const table of ['batterie', 'build', 'evenement_batterie']) expect(apres[table]).toEqual(avant[table]);
  expect((await depots.batteries.lister()).lignes[0].nombre_cycles).toBe(2);
});

it('une panne à n’importe quelle écriture n’efface rien', async () => {
  const avant = await tout();
  let pannes = 0;
  for (let n = 1; n < 10; n += 1) {
    restantes = n;
    const reussi = await depots.quads.supprimer(quadId).then(() => true, () => false);
    restantes = Number.POSITIVE_INFINITY;
    if (reussi) break;
    pannes += 1;
    expect(await tout()).toEqual(avant);
  }
  expect(pannes).toBe(2);
});

it('pièces de tous les quads en une lecture : une ligne abîmée reste avec son quad', async () => {
  const [piece] = (await depots.quads.listerPieces(quadId)).lignes;
  await base.executerScript('PRAGMA ignore_check_constraints = ON');
  await base.executer("UPDATE quad_piece SET instantane = '{abîmé' WHERE id = ?", [piece.id]);
  const toutes = await depots.quads.listerToutesPieces();
  for (const { id } of await depots.quads.lister()) expect(toutes.get(id)).toEqual(await depots.quads.listerPieces(id));
  expect(toutes.get(quadId)).toMatchObject({ lignes: [], illisibles: [{ role: 'esc' }] });
});
