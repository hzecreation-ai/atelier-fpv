/** Fichiers des photos (ticket 021), sur le système de fichiers en mémoire d'`expo-file-system` et une vraie base. */
import { Directory, File, Paths } from 'expo-file-system';

import {
  adressePhoto,
  enregistrerPhoto,
  importerPhotos,
  lirePhotos,
  nettoyerPhotos,
  retirerPhoto,
  viderCachePhotos,
} from '@/photos';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { lirePosition } from '../jeux/exif';
import { appels, oublierAppels } from '../jeux/faux-traitement-image';
import { PHOTO_GEOLOCALISEE } from '../jeux/photo-geolocalisee';
import { mettreEnPanne, nouvelleBase } from '../ui/donnees-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('../ui/donnees-appli'));
jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'));
let mockNumero = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `photo-${++mockNumero}` }));

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let quadId: string;
let source: File;

const dossier = () => new Directory(Paths.document, 'photos');
const fichiers = () => (dossier().exists ? dossier().list().map(({ name }) => name) : []);
const photo = async (id = quadId) => (await donnees.depots.quads.lire(id))!.photo_chemin;
/** Toute écriture dans le dossier des photos échoue, comme sur un téléphone plein. */
const remplirTelephone = (ecrire: (fichier: File) => Promise<void> = async () => { throw new Error('ENOSPC'); }) => {
  const reelle = File.prototype.write;
  return jest.spyOn(File.prototype, 'write').mockImplementation(async function (this: File, ...args: Parameters<typeof reelle>) {
    return this.uri.includes('/photos/') ? ecrire(this) : reelle.apply(this, args);
  });
};

beforeEach(async () => {
  donnees = await nouvelleBase();
  if (dossier().exists) dossier().delete();
  oublierAppels();
  quadId = (await donnees.depots.quads.creer({ nom: 'Hibou' })).id;
  const galerie = new Directory(Paths.bundle, 'galerie');
  galerie.create({ idempotent: true });
  source = new File(galerie, 'original.jpg');
  await source.write(Uint8Array.from(Buffer.from(PHOTO_GEOLOCALISEE, 'base64')));
});
afterEach(() => jest.restoreAllMocks());

it('copie réduite à 1 200 px et qualité 0,6, sans position ; chemin relatif en base ; original intact', async () => {
  await enregistrerPhoto(quadId, source.uri);
  expect(appels).toEqual([
    { source: source.uri, options: { maxWidth: 1200, maxHeight: 1200 }, enregistrement: { format: 'jpeg', compress: 0.6 } },
  ]);
  const chemin = await photo();
  expect(chemin).toMatch(/^photos\/photo-\d+\.jpg$/);
  const copie = await new File(adressePhoto(chemin)!).bytes();
  expect(lirePosition(await source.bytes())).not.toBeNull();
  expect(lirePosition(copie)).toBeNull();
  expect(Buffer.from(copie).includes('Exif')).toBe(false);
  expect(copie.length).toBeGreaterThan(900);
});

it('nouvelle photo : l’ancienne n’est effacée qu’une fois la nouvelle notée', async () => {
  await enregistrerPhoto(quadId, source.uri);
  const ancienne = (await photo())!;
  const modifier = donnees.depots.quads.modifier;
  let pendant: string[] = [];
  jest.spyOn(donnees.depots.quads, 'modifier').mockImplementation(async (...args) => {
    pendant = fichiers();
    return modifier(...args);
  });
  await enregistrerPhoto(quadId, source.uri);
  expect(pendant).toHaveLength(2);
  expect(await photo()).not.toBe(ancienne);
  expect(fichiers()).toEqual([(await photo())!.slice('photos/'.length)]);
});

describe('échec : l’ancienne photo reste, sans fichier en trop', () => {
  let ancienne: string | null;
  beforeEach(async () => {
    await enregistrerPhoto(quadId, source.uri);
    ancienne = await photo();
  });
  afterEach(async () => {
    expect(await photo()).toBe(ancienne);
    expect(fichiers()).toEqual([ancienne!.slice('photos/'.length)]);
    expect(adressePhoto(ancienne)).not.toBeNull();
  });

  it('photo illisible', async () => {
    await source.write('pas une image');
    await expect(enregistrerPhoto(quadId, source.uri)).rejects.toThrow('illisible');
  });
  it('téléphone plein', async () => {
    remplirTelephone();
    await expect(enregistrerPhoto(quadId, source.uri)).rejects.toThrow('ENOSPC');
  });
  it('fichier écrit en partie', async () => {
    remplirTelephone(async (fichier) => void fichier.create());
    await expect(enregistrerPhoto(quadId, source.uri)).rejects.toThrow('en partie');
  });
  it('base en panne au moment de la noter', async () => {
    jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValue(new Error('disque plein'));
    await expect(enregistrerPhoto(quadId, source.uri)).rejects.toThrow('disque plein');
  });
});

describe('retrait', () => {
  let chemin: string;
  beforeEach(async () => {
    await enregistrerPhoto(quadId, source.uri);
    chemin = (await photo())!;
  });

  it('le fichier reste pendant le délai, même après un nettoyage ; « Annuler » remet la photo', async () => {
    const retrait = await retirerPhoto(quadId);
    expect(await photo()).toBeNull();
    await nettoyerPhotos();
    expect(fichiers()).toHaveLength(1);
    await retrait!.annuler();
    await retrait!.terminer(); // la confirmation disparaît aussi après « Annuler »
    await nettoyerPhotos();
    expect(await photo()).toBe(chemin);
    expect(adressePhoto(chemin)).not.toBeNull();
  });

  it('« Annuler » en panne : fichier gardé, même après un nettoyage ; la fois suivante remet la photo', async () => {
    const retrait = (await retirerPhoto(quadId))!;
    jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));
    await expect(retrait.annuler()).rejects.toThrow('disque plein');
    expect(retrait.encorePossible()).toBe(true);
    await nettoyerPhotos();
    expect(fichiers()).toHaveLength(1);
    await retrait.annuler();
    expect(await photo()).toBe(chemin);
    expect(retrait.encorePossible()).toBe(false);
    expect(fichiers()).toHaveLength(1);
  });

  it('« Annuler » en panne, puis abandonné : fichier effacé', async () => {
    const retrait = (await retirerPhoto(quadId))!;
    jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));
    await expect(retrait.annuler()).rejects.toThrow('disque plein');
    await retrait.terminer();
    expect(retrait.encorePossible()).toBe(false);
    expect(fichiers()).toEqual([]);
  });

  it('délai passé : fichier effacé', async () => {
    const retrait = await retirerPhoto(quadId);
    await retrait!.terminer();
    expect(fichiers()).toEqual([]);
  });

  it.each([['pendant le délai', false], ['après un « Annuler » en panne', true]])('appli fermée %s : effacé à l’ouverture suivante', async (_, panne) => {
    const retrait = (await retirerPhoto(quadId))!;
    if (panne) {
      jest.spyOn(donnees.depots.quads, 'modifier').mockRejectedValueOnce(new Error('disque plein'));
      await expect(retrait.annuler()).rejects.toThrow('disque plein');
    }
    expect(fichiers()).toHaveLength(1);
    await new Promise<void>((fin) =>
      jest.isolateModules(() => {
        // Mémoire vide, mêmes fichiers et même base : comme après un redémarrage.
        jest.doMock('expo-file-system', () => ({ Directory, File, Paths }));
        jest.doMock('@/donnees/ouverture', () => ({ ouvrirDonnees: async () => donnees.depots }));
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        void (require('@/photos') as typeof import('@/photos')).nettoyerPhotos().then(fin);
      }),
    );
    expect(fichiers()).toEqual([]);
  });

  it('autre photo choisie avant « Annuler » : refusé, la nouvelle reste et l’ancienne est effacée', async () => {
    const retrait = await retirerPhoto(quadId);
    await enregistrerPhoto(quadId, source.uri);
    const nouvelle = await photo();
    expect(fichiers()).toHaveLength(2);
    await expect(retrait!.annuler()).rejects.toThrow('Annulation refusée');
    expect(await photo()).toBe(nouvelle);
    expect(fichiers()).toEqual([nouvelle!.slice('photos/'.length)]);
  });

  it('quad supprimé avant « Annuler » : refusé, plus de fichier', async () => {
    const retrait = await retirerPhoto(quadId);
    await donnees.depots.quads.supprimer(quadId);
    await expect(retrait!.annuler()).rejects.toThrow('Annulation refusée');
    expect(fichiers()).toEqual([]);
  });

  it('pas de photo : rien à annuler', async () => {
    const { id } = await donnees.depots.quads.creer({ nom: 'Sans photo' });
    expect(await retirerPhoto(id)).toBeNull();
  });
});

describe('nettoyage', () => {
  it('garde les photos notées, même d’un quad archivé ; efface les autres', async () => {
    await enregistrerPhoto(quadId, source.uri);
    await donnees.depots.quads.archiver(quadId);
    await new File(dossier(), 'orpheline.jpg').write('x');
    await nettoyerPhotos();
    expect(fichiers()).toEqual([(await photo())!.slice('photos/'.length)]);
  });

  it('base illisible : n’efface rien, sans erreur', async () => {
    await enregistrerPhoto(quadId, source.uri);
    mettreEnPanne();
    await nettoyerPhotos();
    expect(fichiers()).toHaveLength(1);
  });

  it('vide les copies de travail, jamais la galerie', async () => {
    const cache = new Directory(Paths.cache, 'ImagePicker');
    cache.create({ idempotent: true });
    await new File(cache, 'copie.jpg').write('avec position');
    await enregistrerPhoto(quadId, source.uri);
    viderCachePhotos();
    expect(cache.list()).toEqual([]);
    expect(new Directory(Paths.cache, 'ImageManipulator').list()).toEqual([]);
    expect(source.exists).toBe(true);
  });
});

it.each([null, 'photos/absente.jpg', '../atelier-fpv.db', 'photos/../secret.jpg', 'file:///secret.jpg'])('chemin %s : aucune adresse', async (chemin) => {
  dossier().create({ intermediates: true });
  await new File(dossier(), 'secret.jpg').write('x');
  expect(adressePhoto(chemin)).toBeNull();
});

describe('sauvegarde', () => {
  it('rend les photos présentes ; un fichier disparu n’y est pas', async () => {
    await enregistrerPhoto(quadId, source.uri);
    await donnees.depots.quads.creer({ nom: 'Perdue', photo_chemin: 'photos/x.jpg' });
    const photos = await lirePhotos();
    expect([...photos.keys()]).toEqual([quadId]);
    const octets = await new File(adressePhoto(await photo())!).bytes();
    expect(photos.get(quadId)).toBe(Buffer.from(octets).toString('base64'));
  });

  it('photo remplacée depuis la sauvegarde : l’import annonce une perte ; sinon, aucune', async () => {
    await enregistrerPhoto(quadId, source.uri);
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: await lirePhotos(),
      momentLocal: { jour: 20_813, heure_ms: 0 },
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    const comparer = async () => comparerSauvegarde(await donnees.depots.sauvegarde.lireTout(), analyse).situation;
    expect(await comparer()).toBe('aucune_perte');
    await enregistrerPhoto(quadId, source.uri);
    expect(await comparer()).not.toBe('aucune_perte');
  });

  it('photo nommée avant l’import (053) : jamais après un export puis un import, oui une fois remplacée ou ajoutée', async () => {
    const autre = (await donnees.depots.quads.creer({ nom: 'Vapor' })).id;
    await enregistrerPhoto(quadId, source.uri);
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: await lirePhotos(),
      momentLocal: { jour: 20_813, heure_ms: 0 },
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    const comparer = async () => comparerSauvegarde(await donnees.depots.sauvegarde.lireTout(), analyse, await lirePhotos());
    expect(await comparer()).toMatchObject({ situation: 'aucune_perte' });
    await importerPhotos(analyse.sauvegarde.photos, (cheminsPhotos) =>
      importerSauvegarde(donnees.depots, analyse, { cheminsPhotos, maintenant: '2026-12-26T11:00:00.000Z' }),
    );
    expect(await comparer()).toMatchObject({ situation: 'aucune_perte' });

    const nouvelle = new File(new Directory(Paths.bundle, 'galerie'), 'nouvelle.jpg');
    const octets = Uint8Array.from(await source.bytes());
    octets[octets.length - 3] ^= 1; // dans l'image, juste avant sa marque de fin
    await nouvelle.write(octets);
    await enregistrerPhoto(quadId, nouvelle.uri);
    expect(await comparer()).toMatchObject({ situation: 'pertes', pertes: { photos: [{ nom: 'Hibou' }], autres: false } });
    await enregistrerPhoto(autre, source.uri);
    expect(await comparer()).toMatchObject({ pertes: { photos: [{ nom: 'Hibou' }, { nom: 'Vapor' }], autres: false } });
  });

  it('import réussi : photos du fichier rangées, anciennes effacées ensuite seulement', async () => {
    await enregistrerPhoto(quadId, source.uri);
    let pendant = 0;
    await importerPhotos({ [quadId]: PHOTO_GEOLOCALISEE }, async (chemins) => {
      pendant = fichiers().length;
      await donnees.depots.quads.modifier(quadId, { photo_chemin: chemins.get(quadId) });
    });
    expect(pendant).toBe(2);
    expect(fichiers()).toHaveLength(1);
    expect(Buffer.from(await new File(adressePhoto(await photo())!).bytes()).toString('base64')).toBe(PHOTO_GEOLOCALISEE);
  });

  it('import raté : photo d’avant intacte, celles du fichier effacées', async () => {
    await enregistrerPhoto(quadId, source.uri);
    const avant = (await photo())!;
    await expect(importerPhotos({ [quadId]: PHOTO_GEOLOCALISEE }, async () => { throw new Error('panne'); })).rejects.toThrow('panne');
    expect(fichiers()).toEqual([avant.slice('photos/'.length)]);
  });

  it('téléphone plein : photo perdue, l’import continue', async () => {
    remplirTelephone();
    const recus = await importerPhotos({ [quadId]: PHOTO_GEOLOCALISEE }, async (chemins) => [...chemins]);
    expect(recus).toEqual([[quadId, null]]);
    expect(fichiers()).toEqual([]);
  });
});
