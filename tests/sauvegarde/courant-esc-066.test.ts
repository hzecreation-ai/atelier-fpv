/** Courant annoncé d'un ESC (066) : correction du courant continu, copie dans un quad, sauvegarde et import. */
import { readFileSync } from 'node:fs';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { Role } from '@/donnees/types';
import { chargerPieces, corrigerPiece, lireBuildPret } from '@/pieces';
import { appliquerCorrection, extraireCorrection } from '@/pieces/correction';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const CARTE = 'fc-geprc-taker-f722-aio-35a-32bit';
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-51433-3'],
  ['fc', CARTE], ['batterie', 'batterie-tattu-r-line-v6-6s-1300-160c-st'],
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

const esc = async (d = depots) => {
  const { niveau, message } = controlerEsc((await lireBuildPret(d, build))!.build);
  return { niveau, cle: message.cle, esc: message.parametres.esc };
};
const ALERTE = { niveau: 'rouge', cle: 'cal.esc.rouge_annonce', esc: 35 };
const corrections = async () => JSON.parse((await exporterSauvegarde(depots, OPTIONS)).contenu).donnees.piecesPerso as { caracteristiques: unknown }[];

it('courant continu corrigé : accepté et prioritaire ; vidé : l’alerte revient ; le courant annoncé n’est jamais enregistré', async () => {
  expect(await esc()).toEqual(ALERTE);

  await corrigerPiece(depots, CARTE, { caracteristiques: { courant_continu_a: 45, courant_annonce_a: 35 } });
  expect(await esc()).toEqual({ niveau: 'ok', cle: 'cal.esc.ok', esc: 45 });
  expect((await corrections()).map((l) => l.caracteristiques)).toEqual([{ courant_continu_a: 45 }]);
  const prete = (await chargerPieces(depots)).lire('catalogue', CARTE)!;
  expect(prete).toMatchObject({
    champsCorriges: ['courant_continu_a'], caracteristiquesRefusees: false, piece: { caracteristiques: { courant_continu_a: 45, courant_annonce_a: 35 } },
  });
  // Plus bas que le chiffre annoncé : la valeur du pilote compte aussi, avec le texte d'origine.
  await corrigerPiece(depots, CARTE, { caracteristiques: { courant_continu_a: 20 } });
  expect(await esc()).toEqual({ niveau: 'rouge', cle: 'cal.esc.rouge', esc: 20 });

  await corrigerPiece(depots, CARTE, { caracteristiques: {} });
  expect(await esc()).toEqual(ALERTE);
  expect(await corrections()).toEqual([]);
});

it.each([CARTE, 'esc-speedybee-bls-35a-mini-v2-4-en-1'])('%s : courant annoncé glissé dans une correction (fichier modifié à la main), ignoré', (id) => {
  const origine = chargerCatalogue().pieceParId(id)!;
  expect(extraireCorrection(origine, { caracteristiques: { courant_annonce_a: 100 } }).caracteristiques).toEqual({});
  expect(appliquerCorrection(origine, { caracteristiques: { courant_annonce_a: 100 } })).toMatchObject({ piece: origine, champsCorriges: [], caracteristiquesRefusees: false });
});

it('sauvegarde : aller-retour identique, avec un courant corrigé et un quad dont la carte a un courant annoncé', async () => {
  const copie = copierPieces((await lireBuildPret(depots, build))!);
  if (!copie.complet) throw new Error('pièces à régler');
  await depots.quads.creer({ nom: 'Quad', date_construction: null, style_vol: 'freestyle', build_origine_id: build }, copie.pieces);
  await corrigerPiece(depots, CARTE, { caracteristiques: { courant_continu_a: 45 } });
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
  expect(second.contenu.replaceAll('\\', '')).toContain('"courant_annonce_a":35');
  expect(await esc(cible)).toEqual(await esc());
  await corrigerPiece(cible, CARTE, { caracteristiques: {} });
  expect(await esc(cible)).toEqual(ALERTE);
});

it.each(['v1', 'v2'])('sauvegarde de référence %s : importée sans nouveau manque', async (version) => {
  const analyse = analyserSauvegarde(readFileSync(`${process.cwd()}/tests/sauvegarde/reference-${version}.json`, 'utf8'));
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse.trouves).toEqual([]);
  const cible = (await creerDepotsDeTest()).depots;
  // Les photos du fichier ne sont pas l'objet de ce test : seul leur chemin est donné.
  const cheminsPhotos = new Map(Object.keys(analyse.sauvegarde.photos).map((id) => [id, `${id}.jpg`]));
  await importerSauvegarde(cible, analyse, { cheminsPhotos, maintenant: '2026-12-27T13:00:00.000Z' });
  const { donnees } = JSON.parse((await exporterSauvegarde(cible, OPTIONS)).contenu);
  expect(donnees.builds).toEqual(JSON.parse(JSON.stringify(analyse.sauvegarde.donnees.builds)));
  expect(JSON.stringify(donnees)).not.toContain('courant_annonce_a');
});
