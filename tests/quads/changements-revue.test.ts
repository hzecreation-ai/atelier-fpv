/** Revue du ticket 022 : gestes au hasard, totaux recalculés à part, panne à chaque écriture, ordre de l'historique après un import. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { CategoriePiece } from '@/catalogue/schema';
import { type BaseSql, creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import { corrigerPiece } from '@/pieces';
import { type Changement, corrigerDivers, demonter, monterDivers, monterNouvellePiece, monterPiece } from '@/quads/changements';
import { i18n } from '@/i18n';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { preparerFiche } from '@/ui/quads/fiche';
import { preparerHistorique, rangerParAnnee } from '@/ui/quads/historique';

import { creerMoteurSqlJs } from '../baseSqlJs';

const ROLES: CategoriePiece[] = ['chassis', 'moteur', 'helice', 'fc', 'esc', 'batterie', 'camera', 'vtx', 'recepteur'];
const { pieces: CATALOGUE } = chargerCatalogue();
let restantes: number;
let heure: number;

async function ouvrir() {
  const moteur = await creerMoteurSqlJs();
  const espion: MoteurSql = {
    ...moteur,
    async executer(sql, parametres) {
      restantes -= 1;
      if (restantes === 0) throw new Error('disque plein');
      return moteur.executer(sql, parametres);
    },
  };
  const base = creerBaseSql(espion);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  return { base, depots: creerDepots({ base, nouvelId: () => `id-${++ids}`, maintenant: () => new Date(heure).toISOString() }) };
}
let base: BaseSql;
let depots: ReturnType<typeof creerDepots>;
let id: string;
let voisin: string;

/** Suite pseudo-aléatoire fixe : un échec se rejoue. */
let graine: number;
const hasard = (n: number) => {
  graine = (graine * 1103515245 + 12345) % 2147483648;
  return Math.floor(graine / 65536) % n; // les bits de poids faible alternent
};

const TABLES = ['quad_piece', 'quad_historique', 'piece_perso', 'build', 'build_piece'];
/** Tout, rang compris, sauf l'heure de dernière modification de la fiche. */
const photo = async () =>
  Object.fromEntries(await Promise.all([
    ...TABLES.map(async (t) => [t, await base.lire(`SELECT rowid AS rang, * FROM ${t} ORDER BY rowid`)] as const),
    ['quad', (await base.lire<Record<string, unknown>>('SELECT * FROM quad ORDER BY rowid')).map((q) => ({ ...q, modifie_le: null }))] as const,
  ]));
const montees = async (quad = id) => (await depots.quads.listerPieces(quad)).lignes;
const auHasard = (role: CategoriePiece) => {
  const choix = CATALOGUE.filter((p) => p.categorie === role);
  return { ref_type: 'catalogue' as const, ref_id: choix[hasard(choix.length)].id };
};

beforeEach(async () => {
  restantes = Number.POSITIVE_INFINITY;
  heure = Date.UTC(2026, 11, 26, 12);
  graine = 22;
  ({ base, depots } = await ouvrir());
  ({ id } = await depots.quads.creer({ nom: 'Quad' }));
  ({ id: voisin } = await depots.quads.creer({ nom: 'Voisin' }));
  for (const role of ROLES) for (const quad of [id, voisin]) await monterPiece(depots, quad, role, auHasard(role));
});

it('400 gestes au hasard : totaux exacts, « Annuler » remet tout à l’identique, le quad voisin ne bouge pas', async () => {
  const temoin = await montees(voisin);
  const catalogueAvant = JSON.stringify(CATALOGUE);
  let annules = 0;
  for (let n = 0; n < 400; n += 1) {
    heure += [0, 60_000, 90_000_000][hasard(3)];
    const avant = await photo();
    const lignes = await montees();
    const cible = lignes[hasard(lignes.length)];
    const role = ROLES[hasard(ROLES.length)];
    const geste = hasard(6);
    const divers = { nom: ['', 'Vis', 'Sangle'][hasard(3)], poids_g: (1 + hasard(400)) / 10, prix_centimes: hasard(3) ? hasard(900) : null };
    let fait: Changement | undefined;
    if (geste === 0 && lignes.length > 3) fait = await demonter(depots, cible.id, cible.role);
    else if (geste === 1) fait = await monterDivers(depots, id, divers, cible?.role === 'divers' ? cible.id : undefined);
    else if (geste === 2 && cible) {
      if (cible.role === 'divers') await corrigerDivers(depots, cible.id, divers);
      else await depots.quads.corrigerPiece(cible.id, { poids_g: divers.poids_g, prix_centimes: divers.prix_centimes });
      expect((await photo()).quad_historique).toEqual(avant.quad_historique);
    } else fait = await monterPiece(depots, id, role, auHasard(role));

    if (fait) {
      expect((await photo()).quad_historique).toHaveLength(avant.quad_historique.length + 1);
      if (hasard(2)) {
        await depots.quads.annulerChangement(fait.annulation!);
        expect(await photo()).toEqual(avant);
        annules += 1;
      }
    }

    // Calcul séparé, en milligrammes et en centimes.
    const quad = (await depots.quads.lire(id))!;
    const copies = await montees();
    const total = (choisies: typeof copies) => choisies.reduce((mg, { role, quantite, instantane }) => mg + Math.round(Number(instantane.poids_g) * 1000) * (role === 'moteur' || role === 'helice' ? 4 : quantite), 0);
    const { totaux } = preparerFiche(quad, { lignes: copies, illisibles: [] });
    const { sansBatterie, avecBatterie } = totaux!.poids;
    const presents = new Set(copies.flatMap((l) => [l.role, ...((l.instantane.caracteristiques as { roles_integres?: string[] } | undefined)?.roles_integres ?? [])]));
    const complet = ['chassis', 'moteur', 'helice'].every((r) => presents.has(r)) && (presents.has('esc') || presents.has('fc'));
    const pese = (choisies: typeof copies) => choisies.every(({ instantane }) => Number(instantane.poids_g) > 0);
    const sans = copies.filter((l) => l.role !== 'batterie');
    if (complet && pese(sans)) expect(sansBatterie.valeur).toBeCloseTo(total(sans) / 1000, 2);
    else expect(sansBatterie.valeur).toBeUndefined();
    if (complet && pese(copies) && presents.has('batterie')) expect(avecBatterie.valeur).toBeCloseTo(total(copies) / 1000, 2);
    else expect(avecBatterie.valeur).toBeUndefined();
    const connus = copies.filter((l) => typeof l.instantane.prix_centimes === 'number');
    if (connus.length > 0) {
      expect(totaux!.prix.valeur).toBe(connus.reduce((c, { role, quantite, instantane }) => c + Number(instantane.prix_centimes) * (role === 'moteur' || role === 'helice' ? 4 : quantite), 0));
      expect(totaux!.prix.incomplet).toBe(copies.some((l) => l.role !== 'divers' && typeof l.instantane.prix_centimes !== 'number'));
    } else expect(totaux!.prix.valeur).toBeUndefined();
    // Jamais deux pièces dans un rôle.
    const seuls = copies.filter((l) => l.role !== 'divers').map((l) => l.role);
    expect(new Set(seuls).size).toBe(seuls.length);
  }
  expect(annules).toBeGreaterThan(80);
  expect(await montees(voisin)).toEqual(temoin);
  expect(JSON.stringify(CATALOGUE)).toBe(catalogueAvant);
}, 60_000);

it('panne à chacune des écritures de chaque geste, « Annuler » compris : tout, ou rien', async () => {
  const { id: divers } = (await monterDivers(depots, id, { nom: 'Vis', poids_g: 2, prix_centimes: 10 })) && (await montees()).at(-1)!;
  const esc = (await montees()).find((l) => l.role === 'esc')!.id;
  const gestes: [string, number, () => Promise<unknown>][] = [
    ['remplacer', 4, () => monterPiece(depots, id, 'moteur', auHasard('moteur'))],
    ['ajouter à « Mes pièces » et monter', 5, () => monterNouvellePiece(depots, id, { categorie: 'vtx', nom: 'V', marque: null, poids_g: 9, prix_centimes: null, caracteristiques: {} })],
    ['remplacer un divers', 4, () => monterDivers(depots, id, { nom: 'S', poids_g: 1, prix_centimes: null }, divers)],
    ['retirer', 3, () => demonter(depots, esc, 'esc')],
    ['corriger', 2, async () => depots.quads.corrigerPiece((await montees())[0].id, { poids_g: 1 })],
  ];
  const casser = async (nom: string, attendues: number, geste: () => Promise<unknown>) => {
    const avant = await photo();
    let pannes = 0;
    let rendu: unknown;
    for (let n = 1; ; n += 1) {
      restantes = n;
      const erreur = await geste().then((r) => void (rendu = r), (e: Error) => e);
      restantes = Number.POSITIVE_INFINITY;
      if (!erreur) break;
      expect(String(erreur)).toContain('disque plein');
      expect(await photo()).toEqual(avant);
      pannes += 1;
    }
    expect([nom, pannes]).toEqual([nom, attendues]);
    return { avant, rendu };
  };
  for (const [nom, attendues, geste] of gestes) {
    const { avant, rendu } = await casser(nom, attendues, geste);
    const annulation = (rendu as Changement | undefined)?.annulation;
    if (!annulation) continue;
    await casser(`annuler ${nom}`, nom === 'retirer' ? 3 : 4, () => depots.quads.annulerChangement(annulation));
    const apres = await photo();
    // La pièce ajoutée reste dans « Mes pièces », comme dans un build.
    expect({ ...apres, piece_perso: null }).toEqual({ ...avant, piece_perso: null });
  }
});

it('« Annuler » après une correction de la nouvelle pièce, ou de l’ancienne avant : l’ancienne revient avec ses valeurs', async () => {
  const chassis = async () => (await montees()).find((l) => l.role === 'chassis')!;
  await depots.quads.corrigerPiece((await chassis()).id, { poids_g: 99.9, prix_centimes: 123 });
  const avant = await photo();
  const { annulation } = await monterPiece(depots, id, 'chassis', auHasard('chassis'));
  await depots.quads.corrigerPiece((await chassis()).id, { poids_g: 1 });
  await corrigerPiece(depots, CATALOGUE.find((p) => p.categorie === 'chassis')!.id, { poids_g: 7 });
  await depots.quads.annulerChangement(annulation!);
  expect((await photo()).quad_piece).toEqual(avant.quad_piece);
});

it('quad supprimé pendant le choix : refusé, rien n’est écrit, pas même dans « Mes pièces »', async () => {
  await depots.quads.supprimer(id);
  const avant = await photo();
  await expect(monterPiece(depots, id, 'esc', auHasard('esc'))).rejects.toThrow();
  await expect(monterDivers(depots, id, { nom: 'Vis', poids_g: 1, prix_centimes: null })).rejects.toThrow();
  await expect(monterNouvellePiece(depots, id, { categorie: 'vtx', nom: 'V', marque: null, poids_g: 9, prix_centimes: null, caracteristiques: {} })).rejects.toThrow();
  expect(await photo()).toEqual(avant);
});

it('exporté puis importé : pièces, copies et historique dans le même ordre, même à la même milliseconde', async () => {
  for (const role of ['esc', 'vtx', 'esc', 'fc'] as const) await monterPiece(depots, id, role, auHasard(role));
  heure += 1000;
  await demonter(depots, (await montees()).find((l) => l.role === 'camera')!.id, 'camera');
  await monterDivers(depots, id, { nom: '', poids_g: 2, prix_centimes: null });
  const lire = async () => ({ historique: await depots.quads.listerHistorique(id), pieces: await depots.quads.listerPieces(id), trois: await depots.quads.listerHistorique(id, 3) });
  const avant = await lire();
  // Le dernier geste d'abord, puis le précédent.
  expect(avant.historique.lignes.slice(0, 7).map((l) => l.role)).toEqual(['divers', 'camera', 'fc', 'esc', 'vtx', 'esc', 'recepteur']);
  const { contenu } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.24', exporteLe: '2026-12-26T20:15:00.000Z', momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse.trouves).toEqual([]);
  ({ base, depots } = await ouvrir());
  await importerSauvegarde(depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T21:00:00.000Z' });
  expect(await lire()).toEqual(avant);
  expect(avant.trois.lignes).toHaveLength(3);
});

/** Heure du téléphone à Paris en 2026, quel que soit le fuseau du PC : + 2 h entre les deux changements d'heure, + 1 h sinon. */
function mettreAParis() {
  const aParis = (date: Date) => {
    const ms = date.valueOf();
    return new Date(ms + (ms >= Date.UTC(2026, 2, 29, 1) && ms < Date.UTC(2026, 9, 25, 1) ? 2 : 1) * 3_600_000);
  };
  jest.spyOn(Date.prototype, 'getFullYear').mockImplementation(function (this: Date) { return aParis(this).getUTCFullYear(); });
  jest.spyOn(Date.prototype, 'getMonth').mockImplementation(function (this: Date) { return aParis(this).getUTCMonth(); });
  jest.spyOn(Date.prototype, 'getDate').mockImplementation(function (this: Date) { return aParis(this).getUTCDate(); });
}

it('dates : jour et année du téléphone, au changement d’heure et au nouvel an', () => {
  mettreAParis();
  const instants = ['2026-12-31T23:30:00.000Z', '2026-12-31T22:59:00.000Z', '2026-10-24T22:00:00.000Z', '2026-10-24T21:59:00.000Z', '2026-03-29T21:59:00.000Z', '2026-03-28T23:00:00.000Z', '2026-03-28T22:59:00.000Z'];
  const { lignes } = preparerHistorique(i18n.t, {
    lignes: instants.map((date, n) => ({ id: `${n}`, quad_id: id, date, role: 'moteur' as const, piece_retiree: null, piece_posee: { nom: 'M' }, note: null })),
    illisibles: [],
  });
  expect(lignes.map(({ date }) => date?.replace(/\s/g, ' '))).toEqual(['1er janv. 2027', '31 déc. 2026', '25 oct. 2026', '24 oct. 2026', '29 mars 2026', '29 mars 2026', '28 mars 2026']);
  expect(rangerParAnnee(lignes)).toHaveLength(2);
});

afterEach(() => jest.restoreAllMocks());
