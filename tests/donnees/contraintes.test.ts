/** Contraintes des migrations : figées une fois livrées, donc vérifiées une par une, en SQL direct. */
import { CHIMIES_BATTERIE } from '@/domaine/modele/batterie';
import type { BaseSql, ValeurSql } from '@/donnees/base';
import { appliquerMigrations } from '@/donnees/migrations';

import { creerBaseVide } from '../baseSqlJs';

type Ligne = Record<string, ValeurSql>;
const D = '2026-01-01T12:00:00.000Z';
const DATES = { cree_le: D, modifie_le: D };

/** Une ligne valable par table, dans l'ordre des clés étrangères. */
const VALABLES: Record<string, Ligne> = {
  piece_perso: { id: 'p', categorie: 'esc', nom: 'E', poids_g: 0, prix_centimes: 0, caracteristiques: '{}', ...DATES },
  build: { id: 'b', nom: 'B', ...DATES },
  build_piece: { id: 'bp', build_id: 'b', role: 'esc', ref_type: 'perso', ref_id: 'p', quantite: 1 },
  quad: { id: 'q', nom: 'Q', build_origine_id: 'b', ...DATES },
  quad_piece: { id: 'qp', quad_id: 'q', role: 'esc', ref_type: 'perso', ref_id: 'p', quantite: 1, instantane: '{}' },
  quad_historique: { id: 'qh', quad_id: 'q', date: D, role: 'esc', piece_posee: '{}' },
  batterie: { id: 'a', code: 'AAAAAAAA', numero: 'B-001', s: 6, capacite_mah: 1100, etat: 'bonne', ...DATES },
  cycle: { id: 'c', batterie_id: 'a', date: D, quad_id: 'q', duree_vol_s: 0 },
  batterie_quad: { batterie_id: 'a', quad_id: 'q' },
  resistance_interne: { id: 'r', batterie_id: 'a', date: D, valeur_totale_mohm: 12.5 },
  evenement_batterie: { id: 'e', batterie_id: 'a', date: D, type: 'etat', valeur: 'bonne' },
  reglage: { cle: 'jours_rappel_stockage', valeur: '2' },
};

function inserer(base: BaseSql, table: string, ligne: Ligne) {
  const colonnes = Object.keys(ligne);
  return base.executer(
    `INSERT INTO ${table} (${colonnes.join(', ')}) VALUES (${colonnes.map(() => '?').join(', ')})`,
    Object.values(ligne),
  );
}

let base: BaseSql;
beforeEach(async () => {
  base = await creerBaseVide();
  await appliquerMigrations(base);
  for (const [table, ligne] of Object.entries(VALABLES)) await inserer(base, table, ligne);
});

const CAS: [table: string, changements: Ligne, erreur: RegExp][] = [
  ['piece_perso', { categorie: '' }, /CHECK/],
  ['piece_perso', { nom: '' }, /CHECK/],
  ['piece_perso', { poids_g: -1 }, /CHECK/],
  ['piece_perso', { poids_g: null }, /CHECK/],
  ['piece_perso', { prix_centimes: -1 }, /CHECK/],
  ['piece_perso', { prix_centimes: 12.5 }, /cannot store REAL/],
  ['piece_perso', { caracteristiques: null }, /NOT NULL/],
  ['piece_perso', { caracteristiques: '{' }, /CHECK/],
  ['piece_perso', { archive: 2 }, /CHECK/],
  ['build', { style_vol: 'autre' }, /CHECK/],
  ['build', { poussee_saisie_g: 0 }, /CHECK/],
  ['build_piece', { build_id: 'absent', role: 'fc' }, /FOREIGN KEY/],
  ['build_piece', {}, /UNIQUE/],
  ['build_piece', { role: 'autre' }, /CHECK/],
  ['build_piece', { role: 'fc', ref_type: 'autre' }, /CHECK/],
  ['build_piece', { role: 'divers', ref_type: null }, /CHECK/],
  ['build_piece', { role: 'fc', quantite: 0 }, /CHECK/],
  ['build_piece', { role: 'divers', poids_divers_g: -1 }, /CHECK/],
  ['quad', { build_origine_id: 'absent' }, /FOREIGN KEY/],
  ['quad', { poids_pese_g: 0 }, /CHECK/],
  ['quad', { style_vol: 'autre' }, /CHECK/],
  ['quad', { archive: 2 }, /CHECK/],
  ['quad_piece', { quad_id: 'absent', role: 'fc' }, /FOREIGN KEY/],
  ['quad_piece', {}, /UNIQUE/],
  ['quad_piece', { role: 'autre' }, /CHECK/],
  ['quad_piece', { role: 'fc', ref_type: 'autre' }, /CHECK/],
  ['quad_piece', { role: 'divers', ref_type: null }, /CHECK/],
  ['quad_piece', { role: 'fc', quantite: 0 }, /CHECK/],
  ['quad_piece', { role: 'fc', ref_type: null, ref_id: null }, /CHECK/],
  ['quad_piece', { role: 'fc', instantane: null }, /NOT NULL/],
  ['quad_piece', { role: 'fc', instantane: '{' }, /CHECK/],
  ['quad_historique', { piece_retiree: '{' }, /CHECK/],
  ['quad_historique', { piece_posee: '{' }, /CHECK/],
  ['quad_historique', { quad_id: 'absent' }, /FOREIGN KEY/],
  ['quad_historique', { role: 'autre' }, /CHECK/],
  ['quad_historique', { piece_posee: null }, /CHECK/],
  ['batterie', {}, /UNIQUE.*batterie\.code/],
  ['batterie', { code: 'BBBBBBBB', numero: '' }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', s: 0 }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', capacite_mah: 0 }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', c: 0 }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', prix_centimes: -1 }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', poids_g: -1 }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', etat: 'autre' }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', chimie: 'nimh' }, /CHECK/],
  ['batterie', { code: 'BBBBBBBB', chimie: '' }, /CHECK/],
  ['cycle', { batterie_id: 'absente' }, /FOREIGN KEY/],
  ['cycle', { quad_id: 'absent' }, /FOREIGN KEY/],
  ['cycle', { duree_vol_s: -1 }, /CHECK/],
  ['cycle', { tension_repos_mv_par_element: 0 }, /CHECK/],
  ['cycle', { annule: 2 }, /CHECK/],
  ['batterie_quad', {}, /UNIQUE/],
  ['batterie_quad', { batterie_id: 'absente' }, /FOREIGN KEY/],
  ['batterie_quad', { quad_id: 'absent' }, /FOREIGN KEY/],
  ['resistance_interne', { batterie_id: 'absente' }, /FOREIGN KEY/],
  ['resistance_interne', { valeur_totale_mohm: 0 }, /CHECK/],
  ['resistance_interne', { valeurs_par_element_mohm: '[2.3,' }, /CHECK/],
  ['evenement_batterie', { batterie_id: 'absente' }, /FOREIGN KEY/],
  ['evenement_batterie', { type: 'autre' }, /CHECK/],
  ['reglage', {}, /UNIQUE/],
];

describe('contraintes des migrations', () => {
  it.each(CAS)('%s refuse %j', async (table, changements, erreur) => {
    const ligne = { ...VALABLES[table], ...changements };
    // Identifiant neuf : seule la contrainte visée peut faire échouer l'insertion.
    if ('id' in ligne) ligne.id = 'nouveau';
    await expect(inserer(base, table, ligne)).rejects.toThrow(erreur);
  });

  it.each([...CHIMIES_BATTERIE, null])('type de batterie %s : accepté', async (chimie) => {
    await inserer(base, 'batterie', { ...VALABLES.batterie, id: 'nouveau', code: 'BBBBBBBB', chimie });
  });

  it.each([
    ['cycle', "DELETE FROM quad WHERE id = 'q'"],
    ['cycle ou mesure', "DELETE FROM batterie WHERE id = 'a'"],
  ])('%s : bloque la suppression de ce à quoi il renvoie', async (_, sql) => {
    await expect(base.executer(sql)).rejects.toThrow(/FOREIGN KEY/);
  });

  // Un index partiel (`WHERE role <> 'divers'`) ne compte pas : SQLite ne peut pas s'en servir ici.
  it('chaque clé étrangère est servie par un index complet', async () => {
    for (const table of Object.keys(VALABLES)) {
      const cles = await base.lire<{ from: string }>(`PRAGMA foreign_key_list(${table})`);
      const premieres = await base.lire<{ name: string }>(
        `SELECT ii.name FROM pragma_index_list('${table}') il, pragma_index_info(il.name) ii WHERE ii.seqno = 0 AND il.partial = 0`,
      );
      for (const cle of cles) expect(premieres.map((c) => c.name)).toContain(cle.from);
    }
  });

  it('les recherches par pièce ont leur index', async () => {
    const index = await base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'index'");
    expect(index.map((i) => i.name)).toEqual(
      expect.arrayContaining(['idx_piece_perso_origine', 'idx_build_piece_ref', 'idx_quad_piece_ref']),
    );
  });
});
