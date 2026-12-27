/**
 * Revue du 064 : téléphone du pilote avant le retrait des taux, puis sauvegarde et import avec le catalogue livré.
 * Rien ne doit se perdre, ni les pièces, ni le taux du pilote, ni l'instantané d'un quad.
 */
import { chargerCatalogue, creerCatalogue, FICHIERS_CATALOGUE } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Role } from '@/donnees/types';
import { corrigerPiece, lireBuildPret } from '@/pieces';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

/** Batteries au taux non saisi mais encore écrit dans l'identifiant : celles du 064. */
const tauxRetire = (p: { id: string; caracteristiques: object }) => (p.id.startsWith('batterie-') && !('c' in p.caracteristiques) ? /-(\d+)c$/.exec(p.id)?.[1] : undefined);
const RETIREES = chargerCatalogue().pieces.filter((p) => tauxRetire(p) !== undefined);

/** Catalogue d'avant : taux dans le nom et dans les caractéristiques. */
const AVANT = creerCatalogue(
  Object.values(structuredClone(FICHIERS_CATALOGUE) as Record<string, { pieces: { id: string; nom: string; caracteristiques: Record<string, unknown> }[] }>).map((fichier) => {
    for (const piece of fichier.pieces) {
      const taux = tauxRetire(piece);
      if (taux === undefined) continue;
      piece.nom += ` ${taux}C`;
      piece.caracteristiques.c = Number(taux);
      delete piece.caracteristiques.c_max; // ajouté ensuite (065)
    }
    return fichier;
  }),
);

const COMMUN: [Role, string][] = [
  ['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'], ['esc', 'esc-speedybee-bls-55a-30x30'],
];
const OPTIONS = {
  versionAppli: '0.1.0', versionCatalogue: chargerCatalogue().versionCatalogue, exporteLe: '2026-12-27T12:00:00.000Z',
  momentLocal: { jour: Date.UTC(2026, 11, 27) / 864e5, heure_ms: 13 * 36e5 }, photos: new Map<string, string>(),
};
type Depots = Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];

async function decharge(depots: Depots, build: string, catalogue = chargerCatalogue()) {
  const pret = (await lireBuildPret(depots, build, catalogue))!;
  const batterie = pret.build.lignes.find((l) => l.role === 'batterie') as { piece?: { id?: string } };
  return { id: batterie.piece?.id, introuvables: pret.introuvables, niveau: controlerCompatibilite(pret.build).find((r) => r.controle === 'decharge')!.niveau };
}

async function transferer(depots: Depots) {
  const { contenu, manques } = await exporterSauvegarde(depots, OPTIONS);
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect([manques, analyse.trouves]).toEqual([[], []]);
  const cible = (await creerDepotsDeTest()).depots;
  await importerSauvegarde(cible, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-27T13:00:00.000Z' });
  return cible;
}

async function creerBuild(depots: Depots, batterie: string) {
  const { id } = await depots.builds.creer({ nom: batterie, style_vol: 'freestyle' });
  for (const [role, ref_id] of [...COMMUN, ['batterie', batterie] as [Role, string]]) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}

it('les 25 batteries : build sauvegardé puis importé, aucune pièce perdue, décharge jamais « ok »', async () => {
  expect(RETIREES).toHaveLength(25);
  const { depots } = await creerDepotsDeTest();
  const builds: [string, string][] = [];
  for (const { id } of RETIREES) builds.push([await creerBuild(depots, id), id]);
  const cible = await transferer(depots);
  // 140,32 A demandés : orange si même le taux maximal n'en donne pas 80 % (065).
  for (const [build, id] of builds) {
    const { capacite_mah, c_max } = chargerCatalogue().pieceParId(id)!.caracteristiques as { capacite_mah: number; c_max: number };
    const niveau = (capacite_mah * c_max) / 1000 < 0.8 * 140.32 ? 'orange' : 'non_verifie';
    expect(await decharge(cible, build)).toEqual({ id, introuvables: [], niveau });
  }
});

it('taux entré par le pilote avant le retrait, différent de celui du catalogue : gardé, sauvegardé et utilisé', async () => {
  const { depots } = await creerDepotsDeTest();
  const id = 'batterie-tattu-r-line-v5-6s-1400-150c';
  const build = await creerBuild(depots, id);
  expect((await decharge(depots, build, AVANT)).niveau).toBe('ok');
  await corrigerPiece(depots, id, { caracteristiques: { c: 60 } }, AVANT);
  expect((await decharge(depots, build)).niveau).toBe('orange'); // 84 A
  expect((await decharge(await transferer(depots), build)).niveau).toBe('orange');
});

it('quad construit avant le retrait : l’instantané garde l’ancien nom et l’ancien taux, sauvegarde comprise', async () => {
  const { depots } = await creerDepotsDeTest();
  const build = await creerBuild(depots, 'batterie-tattu-r-line-v5-6s-1400-150c');
  const copie = copierPieces((await lireBuildPret(depots, build, AVANT))!);
  if (!copie.complet) throw new Error('pièces à régler');
  await depots.quads.creer({ nom: 'Ancien', date_construction: null, style_vol: 'freestyle', build_origine_id: build }, copie.pieces);
  const { donnees } = JSON.parse((await exporterSauvegarde(await transferer(depots), OPTIONS)).contenu);
  expect(JSON.stringify(donnees)).toMatch(/R-Line V5 6S 1400 mAh 150C/);
  expect(JSON.stringify(donnees).replaceAll('\\', '')).toMatch(/"c":150/);
});
