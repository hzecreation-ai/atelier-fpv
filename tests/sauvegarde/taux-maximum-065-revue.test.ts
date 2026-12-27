/** Revue du 065 : bruit de la recherche avec un nombre seul, et quad construit avant ce ticket. */
import { chargerCatalogue, creerCatalogue, FICHIERS_CATALOGUE, normaliser } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Role } from '@/donnees/types';
import { chargerPieces, corrigerPiece, lireBuildPret } from '@/pieces';
import { copierPieces } from '@/quads';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const BATTERIE = 'batterie-tattu-r-line-v5-4s-850-150c';
const PIECES: [Role, string][] = [['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'], ['batterie', BATTERIE]];
const OPTIONS = {
  versionAppli: '0.1.0', versionCatalogue: chargerCatalogue().versionCatalogue, exporteLe: '2026-12-27T12:00:00.000Z',
  momentLocal: { jour: Date.UTC(2026, 11, 27) / 864e5, heure_ms: 13 * 36e5 }, photos: new Map<string, string>(),
};
/** Catalogue d'avant le ticket : le même, sans aucun taux maximal. */
const AVANT = creerCatalogue(
  Object.values(FICHIERS_CATALOGUE).map((brut) => {
    const fichier = structuredClone(brut) as { pieces: { caracteristiques: { c_max?: number } }[] };
    for (const { caracteristiques } of fichier.pieces) delete caracteristiques.c_max;
    return fichier;
  }),
);

it.each(['150', '150c', '150 C', '120', '100', '95', '15', '17,5', 'c', '1500', '2207'])(
  'recherche « %s » : en plus, seulement des batteries dont le taux contient ce texte ; autres catégories inchangées',
  async (texte) => {
    const { depots } = await creerDepotsDeTest();
    const [avant, apres] = [await chargerPieces(depots, AVANT), await chargerPieces(depots)].map((p) => p.rechercher(texte).map(({ piece }) => piece));
    const connues = new Set(avant!.map(({ id }) => id));
    expect(apres!.map(({ id }) => id)).toEqual(expect.arrayContaining([...connues]));
    const mots = normaliser(texte).split(' ');
    for (const piece of apres!.filter(({ id }) => !connues.has(id))) {
      const c_max = piece.categorie === 'batterie' ? piece.caracteristiques.c_max : undefined;
      expect([piece.id, mots.some((mot) => `${c_max}c`.includes(mot))]).toEqual([piece.id, true]);
    }
  },
);

it('quad construit avant ce ticket, build avec un taux corrigé : importés tels quels, seul le build profite du maximum', async () => {
  const { depots } = await creerDepotsDeTest();
  const build = (await depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' })).id;
  for (const [role, ref_id] of PIECES) await depots.builds.poserPiece(build, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  const copie = copierPieces((await lireBuildPret(depots, build, AVANT))!);
  if (!copie.complet) throw new Error('pièces à régler');
  await depots.quads.creer({ nom: 'Ancien', date_construction: null, style_vol: 'freestyle', build_origine_id: build }, copie.pieces);
  await corrigerPiece(depots, BATTERIE, { caracteristiques: { c: 45 } }, AVANT);

  const analyse = analyserSauvegarde((await exporterSauvegarde(depots, OPTIONS)).contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse.trouves).toEqual([]);
  const cible = (await creerDepotsDeTest()).depots;
  await importerSauvegarde(cible, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-27T13:00:00.000Z' });
  const { contenu, manques } = await exporterSauvegarde(cible, OPTIONS);
  expect(manques).toEqual([]);
  expect(contenu).not.toContain('c_max');

  const decharge = async () => controlerCompatibilite((await lireBuildPret(cible, build))!.build).find((r) => r.controle === 'decharge')!;
  expect((await decharge()).message.parametres.c).toBe(45);
  await corrigerPiece(cible, BATTERIE, { caracteristiques: {} });
  expect((await decharge()).message.parametres.c ?? 'taux demandé').toBe('taux demandé');
  await corrigerPiece(cible, 'moteur-iflight-xing2-2207-1855kv', { caracteristiques: { courant_max_a: 60 } });
  expect(await decharge()).toMatchObject({ niveau: 'orange', message: { parametres: { c: 150 } } });
});
