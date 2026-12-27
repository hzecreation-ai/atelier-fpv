/** Taux maximal d'une batterie (065) : correction du taux continu, quad, sauvegarde, et recherche « 150C ». */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { Role } from '@/donnees/types';
import { chargerPieces, corrigerPiece, lireBuildPret } from '@/pieces';
import { appliquerCorrection, extraireCorrection } from '@/pieces/correction';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const BATTERIE = 'batterie-tattu-r-line-v5-4s-850-150c';
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'],
  ['esc', 'esc-speedybee-bls-55a-30x30'], ['batterie', BATTERIE],
];
const OPTIONS = {
  versionAppli: '0.1.0', versionCatalogue: chargerCatalogue().versionCatalogue, exporteLe: '2026-12-27T12:00:00.000Z',
  momentLocal: { jour: Date.UTC(2026, 11, 27) / 864e5, heure_ms: 13 * 36e5 }, photos: new Map<string, string>(),
};
type Depots = Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];

let depots: Depots;
let build: string;
beforeEach(async () => {
  ({ depots } = await creerDepotsDeTest());
  build = (await depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' })).id;
  for (const [role, ref_id] of PIECES) await depots.builds.poserPiece(build, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
});

const decharge = async (d = depots) => {
  const { niveau, message, complements = [] } = controlerDecharge((await lireBuildPret(d, build))!.build);
  return { niveau, c: message.parametres.c, remarque: complements.some(({ cle }) => cle === 'cal.decharge.taux_max') };
};
/** 127,5 A au plus pour 4 × le courant de la XING2 en 4S. */
const ALERTE = { niveau: 'orange', c: 150, remarque: true };
const correction = async (d = depots) => JSON.parse((await exporterSauvegarde(d, OPTIONS)).contenu).donnees.piecesPerso as { caracteristiques: unknown }[];

it('taux continu corrigé : accepté et prioritaire ; vidé : l’alerte revient ; le maximum n’est jamais enregistré', async () => {
  // Moteur gourmand, pour que même le maximum ne suffise pas.
  await corrigerPiece(depots, 'moteur-iflight-xing2-2207-1855kv', { caracteristiques: { courant_max_a: 60 } });
  expect(await decharge()).toEqual(ALERTE);

  await corrigerPiece(depots, BATTERIE, { caracteristiques: { s: 4, c: 40, c_max: 150 } });
  expect(await decharge()).toEqual({ niveau: 'orange', c: 40, remarque: false });
  expect((await correction()).map((l) => l.caracteristiques)).toEqual(expect.arrayContaining([{ c: 40 }]));
  expect(JSON.stringify(await correction())).not.toContain('c_max');
  const prete = (await chargerPieces(depots)).lire('catalogue', BATTERIE)!;
  expect(prete).toMatchObject({ champsCorriges: ['c'], caracteristiquesRefusees: false, piece: { caracteristiques: { c: 40, c_max: 150 } } });

  await corrigerPiece(depots, BATTERIE, { caracteristiques: { s: 4 } });
  expect(await decharge()).toEqual(ALERTE);
  expect(await correction()).toHaveLength(1); // seule reste celle du moteur
});

it('maximum glissé dans une correction (fichier modifié à la main) : ignoré', () => {
  const origine = chargerCatalogue().pieceParId(BATTERIE)!;
  expect(extraireCorrection(origine, { caracteristiques: { c_max: 200 } }).caracteristiques).toEqual({});
  expect(appliquerCorrection(origine, { caracteristiques: { c_max: 200 } })).toMatchObject({ piece: origine, champsCorriges: [], caracteristiquesRefusees: false });
});

it('sauvegarde : aller-retour identique, avec un taux corrigé et un quad dont la batterie a un maximum', async () => {
  const copie = copierPieces((await lireBuildPret(depots, build))!);
  if (!copie.complet) throw new Error('pièces à régler');
  await depots.quads.creer({ nom: 'Quad', date_construction: null, style_vol: 'freestyle', build_origine_id: build }, copie.pieces);
  await corrigerPiece(depots, BATTERIE, { caracteristiques: { c: 40 } });
  const premier = await exporterSauvegarde(depots, OPTIONS);
  const analyse = analyserSauvegarde(premier.contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect([premier.manques, analyse.trouves]).toEqual([[], []]);
  const cible = (await creerDepotsDeTest()).depots;
  await importerSauvegarde(cible, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-27T13:00:00.000Z' });
  const second = await exporterSauvegarde(cible, OPTIONS);
  // L'import note la date de la sauvegarde ; rien d'autre ne change.
  const attendu = JSON.parse(premier.contenu);
  attendu.donnees.reglages = [{ cle: 'derniere_sauvegarde', valeur: OPTIONS.exporteLe }];
  expect(JSON.parse(second.contenu)).toEqual(attendu);
  expect(second.contenu.replaceAll('\\', '')).toContain('"c_max":150');
  expect(await decharge(cible)).toEqual(await decharge());
});

describe('recherche par taux, comme sur l’étiquette', () => {
  /** Batteries qui portaient ce taux dans leur nom avant le 064 : leur identifiant l'a gardé. */
  const avant = (taux: string, debut = '') =>
    chargerCatalogue().pieces.filter((p) => p.id.startsWith(`batterie-${debut}`) && new RegExp(`-${taux}(-|$)`).test(p.id)).map((p) => p.id);

  it.each([
    ['150c', avant('150c'), 42], ['r-line v5 150c', avant('150c', 'tattu-r-line-v5'), 10],
    ['fullsend 150c', avant('150c', 'iflight-fullsend'), 3], ['auline 120c', avant('120c', 'auline'), 2],
  ])('« %s » : au moins les batteries d’avant le 064, dans le catalogue et dans le choix d’une pièce', async (texte, attendues, nombre) => {
    expect(attendues).toHaveLength(nombre);
    const catalogue = chargerCatalogue().rechercher(texte).map((p) => p.id);
    const choix = (await chargerPieces(depots)).rechercher(texte, { categorie: 'batterie' }).map(({ piece }) => piece.id);
    expect(catalogue).toEqual(expect.arrayContaining(attendues));
    expect([...choix].sort()).toEqual([...catalogue].sort());
  });

  it('majuscules, décimale à virgule ou à point ; aucune batterie sans ce taux', async () => {
    const pieces = await chargerPieces(depots);
    const trouver = (texte: string) => pieces.rechercher(texte).map(({ piece }) => piece.id).sort();
    const FULLSEND = ['batterie-iflight-fullsend-6s-li-ion-4000', 'batterie-iflight-fullsend-6s-li-ion-8000'];
    expect([trouver('17,5C'), trouver('fullsend 17.5c')]).toEqual([FULLSEND, FULLSEND]);
    expect(trouver('r-line v5 120c')).toEqual([]);
    expect(trouver('undefined')).toEqual([]);
  });
});
