/**
 * Revue du BUG-011 : téléphone du pilote avant le retrait des 9 courants, puis sauvegarde et import avec le catalogue
 * livré. Rien ne doit se perdre, ni les pièces, ni le courant entré par le pilote, ni l'instantané d'un quad, ni une
 * alerte : le courant annoncé la garde (066).
 */
import { chargerCatalogue, creerCatalogue, FICHIERS_CATALOGUE } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Role } from '@/donnees/types';
import { corrigerPiece, lireBuildPret } from '@/pieces';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

/** Courants d'avant le retrait. */
const RETIRES: Readonly<Record<string, number>> = {
  'fc-geprc-taker-f722-aio-35a-32bit': 35,
  'fc-geprc-taker-f722-aio-45a-32bit': 45,
  'fc-geprc-gep-f722-aio-45a-v2': 45,
  'fc-geprc-taker-g4-aio-45a-8bit': 45,
  'fc-iflight-blitz-whoop-f7-aio-55a': 55,
  'fc-axisflying-argus-aio-f745-40a': 40,
  'fc-iflight-borg-g4-1s': 12,
  'fc-iflight-blitz-f411-1s-whoop': 5,
  'fc-geprc-taker-f405-20a-elrs': 20,
};
const CARTE = 'fc-geprc-taker-f405-20a-elrs';

type FichierBrut = { pieces: { id: string; caracteristiques: Record<string, unknown>; source: { reserves?: string[] } }[] };
/** Catalogue d'avant : courant présent, sans la réserve. */
const AVANT = creerCatalogue(
  Object.values(structuredClone(FICHIERS_CATALOGUE) as unknown as Record<string, FichierBrut>).map((fichier) => {
    for (const { id, caracteristiques, source } of fichier.pieces) {
      if (RETIRES[id] === undefined) continue;
      caracteristiques.courant_continu_a = RETIRES[id];
      const autres = source.reserves?.filter((r) => r !== 'courant_esc_ambigu') ?? [];
      if (autres.length > 0) source.reserves = autres;
      else delete source.reserves;
    }
    return fichier;
  }),
);

// Moteur de 7 A au plus : « ok » avec 20 A, rouge avec 5 A.
const COMMUN: [Role, string][] = [
  ['moteur', 'moteur-rcinpower-gts-v3-1003-10000kv'], ['helice', 'helice-gemfan-45mm-3'], ['batterie', 'batterie-gnb-hv-2s-350-70c'],
];
const OPTIONS = {
  versionAppli: '0.1.0', versionCatalogue: chargerCatalogue().versionCatalogue, exporteLe: '2026-12-27T12:00:00.000Z',
  momentLocal: { jour: Date.UTC(2026, 11, 27) / 864e5, heure_ms: 13 * 36e5 }, photos: new Map<string, string>(),
};
type Depots = Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];

async function controleEsc(depots: Depots, build: string, catalogue = chargerCatalogue()) {
  const pret = (await lireBuildPret(depots, build, catalogue))!;
  const carte = pret.build.lignes.find((l) => l.role === 'fc') as { piece?: { id?: string } };
  return { id: carte.piece?.id, introuvables: pret.introuvables, niveau: controlerCompatibilite(pret.build).find((r) => r.controle === 'esc')!.niveau };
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

async function creerBuild(depots: Depots, carte: string) {
  const { id } = await depots.builds.creer({ nom: carte, style_vol: 'freestyle' });
  for (const [role, ref_id] of [...COMMUN, ['fc', carte] as [Role, string]]) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}

it('les 9 cartes : build gardé, sauvegarde comprise ; « ok » devient « non vérifié », le rouge reste', async () => {
  const { depots } = await creerDepotsDeTest();
  const builds: [string, string][] = [];
  for (const id of Object.keys(RETIRES)) builds.push([await creerBuild(depots, id), id]);
  const cible = await transferer(depots);
  for (const [build, id] of builds) {
    const niveau = RETIRES[id] === 5 ? 'rouge' : 'non_verifie';
    expect((await controleEsc(depots, build, AVANT)).niveau).toBe(RETIRES[id] === 5 ? 'rouge' : 'ok');
    expect(await controleEsc(depots, build)).toEqual({ id, introuvables: [], niveau });
    expect(await controleEsc(cible, build)).toEqual({ id, introuvables: [], niveau });
  }
});

it.each([[22, 'ok'], [5, 'rouge']])('courant entré par le pilote avant le retrait (%i A) : gardé, sauvegardé et utilisé', async (courant_continu_a, niveau) => {
  const { depots } = await creerDepotsDeTest();
  const build = await creerBuild(depots, CARTE);
  await corrigerPiece(depots, CARTE, { caracteristiques: { courant_continu_a } }, AVANT);
  expect((await controleEsc(depots, build)).niveau).toBe(niveau);
  expect((await controleEsc(await transferer(depots), build)).niveau).toBe(niveau);
});

it('quad construit avant le retrait : l’instantané garde l’ancien courant, sauvegarde comprise', async () => {
  const { depots } = await creerDepotsDeTest();
  const build = await creerBuild(depots, CARTE);
  const copie = copierPieces((await lireBuildPret(depots, build, AVANT))!);
  if (!copie.complet) throw new Error('build incomplet');
  const quad = await depots.quads.creer({ nom: 'Quad', date_construction: null, style_vol: 'freestyle', build_origine_id: build }, copie.pieces);
  for (const base of [depots, await transferer(depots)]) {
    const { lignes } = await base.quads.listerPieces(quad.id);
    expect(lignes.find((l) => l.role === 'fc')?.instantane).toMatchObject({ id: CARTE, caracteristiques: { courant_continu_a: 20 } });
  }
});
