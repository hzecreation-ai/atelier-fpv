/** Poussée saisie : pour quelles pièces elle vaut, et quand elle est à vérifier (ticket 046). Vraie base, sql.js. */
import { creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { creerDepots } from '@/donnees/depots';
import type { RefType, Role } from '@/donnees/types';
import {
  ajouterPiece,
  corrigerPiece,
  ErreurPousseeInvalide,
  garderPoussee,
  lireBuildPret,
  retablirPiece,
  retirerPoussee,
  saisirPoussee,
} from '@/pieces';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';

const batterie = (id: string, s?: number) =>
  pieceMinimale('batterie', { id, caracteristiques: { capacite_mah: 1300, c: 150, ...(s && { s }) } });
const helice = (id: string) => pieceMinimale('helice', { id, caracteristiques: { diametre_po: 5, pas_po: 4, pales: 3 } });
const catalogue = creerCatalogue([
  fichierFictif([
    moteurFictif({ id: 'm1' }), moteurFictif({ id: 'm2' }), helice('h1'), helice('h2'),
    batterie('b6', 6), batterie('b6-autre', 6), batterie('b4', 4), batterie('b-inconnue'),
    pieceMinimale('chassis', { id: 'c1' }), pieceMinimale('chassis', { id: 'c2' }), pieceMinimale('esc', { id: 'e1' }),
  ]),
]);
const COMPLET = 'catalogue:m1|catalogue:h1|6';

let atelier: Awaited<ReturnType<typeof creerDepotsDeTest>>;
let id: string;
const depots = () => atelier.depots;
const poser = (role: Role, ref_id: string, ref_type: RefType = 'catalogue', build = id) =>
  depots().builds.poserPiece(build, { role, ref_type, ref_id, quantite: 1 });
const retirer = async (role: Role) =>
  depots().builds.retirerPiece((await depots().builds.listerPieces(id)).find((l) => l.role === role)!.id);
const lire = async (build = id) => (await lireBuildPret(depots(), build, catalogue))!;
const avis = async (build = id) => (await lire(build)).pousseeAVerifier;
const enBase = async (build = id) => {
  const { poussee_saisie_g, poussee_saisie_pour } = (await depots().builds.lire(build))!;
  return [poussee_saisie_g, poussee_saisie_pour];
};
const saisir = (poussee_g = 1650) => saisirPoussee(depots(), id, poussee_g, catalogue);
const garder = (build = id) => garderPoussee(depots(), build, catalogue);
/** Écrit l'empreinte telle quelle, comme dans une base ancienne ou un fichier modifié à la main. */
const ecrirePour = (pour: string | null) =>
  depots().builds.modifier(id, { poussee_saisie_g: 1650, poussee_saisie_pour: pour });

beforeEach(async () => {
  atelier = await creerDepotsDeTest();
  ({ id } = await depots().builds.creer({ nom: 'B' }));
  await poser('chassis', 'c1');
  await poser('moteur', 'm1');
  await poser('helice', 'h1');
  await poser('batterie', 'b6');
});

it('juste après la saisie : valeur et pièces enregistrées, pas d’avis', async () => {
  await saisir();
  expect(await enBase()).toEqual([1650, COMPLET]);
  expect(await avis()).toBe(false);
});

it.each<[Role, string, string]>([['moteur', 'm2', 'm1'], ['helice', 'h2', 'h1'], ['batterie', 'b4', 'b6']])(
  '%s changé : avis ; l’ancienne pièce remise : plus d’avis, colonne jamais réécrite',
  async (role, autre, ancienne) => {
    await saisir();
    await poser(role, autre);
    expect(await avis()).toBe(true);
    expect(await enBase()).toEqual([1650, COMPLET]);
    await poser(role, ancienne);
    expect(await avis()).toBe(false);
    expect(await enBase()).toEqual([1650, COMPLET]);
  },
);

it('« Annuler » un remplacement : plus d’avis', async () => {
  await saisir();
  const ancienne = (await depots().builds.listerPieces(id)).find((l) => l.role === 'moteur')!;
  await poser('moteur', 'm2');
  await depots().builds.remettrePiece(ancienne);
  expect(await avis()).toBe(false);
});

it('autre batterie de même S, autre châssis, ESC ajouté : pas d’avis', async () => {
  await saisir();
  await poser('batterie', 'b6-autre');
  await poser('chassis', 'c2');
  await poser('esc', 'e1');
  expect(await avis()).toBe(false);
});

it('S de la batterie corrigé : avis, puis plus rien une fois rétabli ; poids du moteur corrigé : jamais', async () => {
  await saisir();
  await corrigerPiece(depots(), 'm1', { poids_g: 33 }, catalogue);
  expect(await avis()).toBe(false);
  await corrigerPiece(depots(), 'b6', { caracteristiques: { s: 4 } }, catalogue);
  expect(await avis()).toBe(true);
  await retablirPiece(depots(), 'b6');
  expect(await avis()).toBe(false);
  // Saisie après la correction : elle vaut pour le S corrigé.
  await corrigerPiece(depots(), 'b6', { caracteristiques: { s: 4 } }, catalogue);
  await saisir();
  expect(await enBase()).toEqual([1650, 'catalogue:m1|catalogue:h1|4']);
  expect(await avis()).toBe(false);
});

it('hélice retirée : pas d’avis ; une autre : avis ; la même : pas d’avis', async () => {
  await saisir();
  await retirer('helice');
  expect(await avis()).toBe(false);
  await poser('helice', 'h2');
  expect(await avis()).toBe(true);
  await poser('helice', 'h1');
  expect(await avis()).toBe(false);
});

it('hélice retirée et moteur changé : avis, le moteur est connu et différent', async () => {
  await saisir();
  await retirer('helice');
  await poser('moteur', 'm2');
  expect(await avis()).toBe(true);
});

it('saisie sans hélice, puis hélice choisie : avis', async () => {
  await retirer('helice');
  await saisir();
  expect(await enBase()).toEqual([1650, 'catalogue:m1|-|6']);
  expect(await avis()).toBe(false);
  await poser('helice', 'h1');
  expect(await avis()).toBe(true);
});

it('batterie sans S connu, moteur introuvable : pas d’avis pour eux', async () => {
  await saisir();
  await poser('batterie', 'b-inconnue');
  expect(await avis()).toBe(false);
  await poser('moteur', 'disparu');
  expect(await lire()).toMatchObject({ introuvables: ['moteur'], pousseeAVerifier: false });
  await saisir();
  expect(await enBase()).toEqual([1650, '-|catalogue:h1|-']);
});

it.each([
  null, '', '-', 'm1', 'catalogue:m1|catalogue:h1', `${COMPLET}|`, `${COMPLET}|6`, ` ${COMPLET}`, 'm1|h1|6',
  'catalogue:m1|catalogue:h1|', 'catalogue:m1|catalogue:h1|six', 'autre:m1|catalogue:h1|6',
])('empreinte absente ou illisible (%j) : avis, même dans un build sans pièce ; « Garder » le lève', async (pour) => {
  await ecrirePour(pour);
  expect(await avis()).toBe(true);
  for (const role of ['moteur', 'helice', 'batterie'] as const) await retirer(role);
  expect(await avis()).toBe(true);
  await garder();
  expect(await avis()).toBe(false);
  expect(await enBase()).toEqual([1650, '-|-|-']);
});

it('aucune poussée saisie : jamais d’avis ; « Garder » n’écrit rien', async () => {
  const avant = await depots().builds.lire(id);
  await poser('moteur', 'm2');
  expect(await avis()).toBe(false);
  await garder();
  expect(await depots().builds.lire(id)).toEqual({ ...avant, modifie_le: expect.any(String) });
  await depots().builds.modifier(id, { poussee_saisie_pour: COMPLET });
  expect(await avis()).toBe(false);
});

it('« Garder », puis base rouverte : pas d’avis, valeur inchangée ; nouveau changement : avis', async () => {
  await saisir();
  await poser('moteur', 'm2');
  await garder();
  atelier.depots = creerDepots(atelier.contexte);
  expect(await avis()).toBe(false);
  expect(await enBase()).toEqual([1650, 'catalogue:m2|catalogue:h1|6']);
  await poser('moteur', 'm1');
  expect(await avis()).toBe(true);
});

it('« Retirer » : les deux colonnes sont vides, plus d’avis', async () => {
  await saisir();
  await poser('moteur', 'm2');
  await retirerPoussee(depots(), id);
  expect(await enBase()).toEqual([null, null]);
  expect(await avis()).toBe(false);
});

it.each([0, -1, NaN, Infinity])('poussée %s : refusée, l’ancienne reste', async (poussee_g) => {
  await saisir();
  await expect(saisir(poussee_g)).rejects.toThrow(ErreurPousseeInvalide);
  expect(await enBase()).toEqual([1650, COMPLET]);
});

it('build absent : saisir, garder et retirer échouent', async () => {
  await expect(saisirPoussee(depots(), 'absent', 1500, catalogue)).rejects.toThrow('introuvable');
  await expect(garder('absent')).rejects.toThrow('introuvable');
  await expect(retirerPoussee(depots(), 'absent')).rejects.toThrow('introuvable');
});

it('pièces du pilote illisibles : rien n’est écrit, une correction du S serait ignorée', async () => {
  await atelier.base.executerScript('ALTER TABLE piece_perso RENAME TO perdue');
  await expect(saisir()).rejects.toThrow();
  expect(await enBase()).toEqual([null, null]);
});

it('build copié avec un avis : la copie l’a aussi ; le lever sur la copie ne change pas l’original', async () => {
  await saisir();
  await poser('moteur', 'm2');
  const copie = (await depots().builds.dupliquer(id, 'Copie')).id;
  expect(await enBase(copie)).toEqual([1650, COMPLET]);
  expect(await avis(copie)).toBe(true);
  await garder(copie);
  expect([await avis(copie), await avis()]).toEqual([false, true]);
  expect(await enBase()).toEqual([1650, COMPLET]);
});

it('mêmes résultats de calcul avec et sans avis', async () => {
  await saisir();
  const calculer = async () => {
    const { build, pousseeAVerifier } = await lire();
    return { pousseeAVerifier, build, resultats: [pousseeMaxDuBuild(build), rapportPousseePoids(build), tempsVol(build, 'freestyle')] };
  };
  const sans = await calculer();
  await ecrirePour(null);
  const avec = await calculer();
  expect([sans.pousseeAVerifier, avec.pousseeAVerifier]).toEqual([false, true]);
  expect(avec.build).toEqual(sans.build);
  expect(avec.resultats).toEqual(sans.resultats);
  expect(avec.resultats[0]).toMatchObject({ valeur: 6600, qualite: 'saisie' });
});

it('export puis import : même empreinte, même avis', async () => {
  const perso = await ajouterPiece(depots(), {
    categorie: 'helice', nom: 'À moi', marque: null, poids_g: 4, prix_centimes: null, caracteristiques: {},
  });
  await poser('helice', perso, 'perso');
  await saisir();
  const change = (await depots().builds.dupliquer(id, 'Changé')).id;
  await poser('moteur', 'm2', 'catalogue', change);
  const { contenu } = await exporterSauvegarde(depots(), {
    versionAppli: '0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-25T20:00:00.000Z', momentLocal: { jour: 0, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  expect(analyse).toMatchObject({ dejaNotes: [], trouves: [] });
  atelier = await creerDepotsDeTest();
  await importerSauvegarde(depots(), analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T08:00:00.000Z' });
  expect(await enBase()).toEqual([1650, `catalogue:m1|perso:${perso}|6`]);
  expect([await avis(), await avis(change)]).toEqual([false, true]);
});

describe('fichier modifié à la main', () => {
  it('séparateur dans un identifiant : la saisie reste lisible, et un autre identifiant est reconnu', async () => {
    for (const piece of ['a|b', 'a%7Cb']) {
      await atelier.base.executer(
        "INSERT INTO piece_perso (id, categorie, nom, poids_g, caracteristiques, cree_le, modifie_le, archive) VALUES (?, 'moteur', 'M', 30, '{}', '', '', 0)",
        [piece],
      );
    }
    await poser('moteur', 'a|b', 'perso');
    await saisir();
    expect(await avis()).toBe(false);
    await poser('moteur', 'a%7Cb', 'perso');
    expect(await avis()).toBe(true);
  });

  it('renvoi vers la correction au lieu du catalogue : même moteur, pas d’avis', async () => {
    await saisir();
    await corrigerPiece(depots(), 'm1', { poids_g: 33 }, catalogue);
    const [{ id: correction }] = await depots().piecesPerso.lireToutes();
    await atelier.base.executer("UPDATE build_piece SET ref_type = 'perso', ref_id = ? WHERE role = 'moteur'", [correction]);
    expect((await lire()).introuvables).toEqual([]);
    expect(await avis()).toBe(false);
  });
});
