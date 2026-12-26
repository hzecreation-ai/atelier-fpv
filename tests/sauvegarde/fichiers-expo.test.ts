/** Adaptateur Expo (ticket 031a), sur le système de fichiers en mémoire fourni par `expo-file-system` pour Jest. */
import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { fichiersExpo } from '@/sauvegarde/fichiersExpo';

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => undefined), isAvailableAsync: jest.fn(async () => true) }));

const choisir = jest.mocked(getDocumentAsync);

it('écrit un export, le liste, donne sa taille en octets, puis l’efface', async () => {
  expect(fichiersExpo.listerExports()).toEqual([]);
  const { uri, taille } = await fichiersExpo.ecrireExport('123', 'a.atelierfpv.json', 'été');
  expect(uri.startsWith(Paths.cache.uri)).toBe(true);
  expect(taille).toBe(5);
  expect(await fichiersExpo.lire(uri)).toBe('été');
  // Deuxième écriture du même export (moins de photos) : le fichier est remplacé en entier.
  expect((await fichiersExpo.ecrireExport('123', 'a.atelierfpv.json', 'e')).taille).toBe(1);
  expect(fichiersExpo.listerExports()).toEqual(['123']);
  expect(fichiersExpo.existe(uri)).toBe(true);
  fichiersExpo.effacerExport('123');
  expect(fichiersExpo.existe(uri)).toBe(false);
  expect(fichiersExpo.listerExports()).toEqual([]);
  expect(() => fichiersExpo.effacerExport('123')).not.toThrow();
});

it('partage en JSON', async () => {
  await fichiersExpo.partager('file:///x.json');
  expect(shareAsync).toHaveBeenCalledWith('file:///x.json', { mimeType: 'application/json' });
});

it('choix annulé : null', async () => {
  choisir.mockResolvedValueOnce({ canceled: true, assets: null });
  expect(await fichiersExpo.choisir()).toBeNull();
});

it.each([
  ['android', true],
  ['ios', false],
] as const)('sur %s, copie dans le cache : %s ; aucun filtre de type', async (os, copie) => {
  const remplace = jest.replaceProperty(Platform, 'OS', os);
  choisir.mockResolvedValueOnce({ canceled: false, assets: [{ uri: 'file:///c.json', name: 'c.json', lastModified: 0 }] });
  expect(await fichiersExpo.choisir()).toBe('file:///c.json');
  expect(choisir).toHaveBeenLastCalledWith({ type: '*/*', copyToCacheDirectory: copie });
  remplace.restore();
});

it('efface les copies du choix de fichier ; un fichier absent est une panne, pas un fichier vide', async () => {
  const dossier = new Directory(Paths.cache, 'DocumentPicker');
  dossier.create();
  const copie = new File(dossier, 'c.json');
  await copie.write('{}');
  expect(fichiersExpo.taille(copie.uri)).toBe(2);
  fichiersExpo.effacerCopie(copie.uri);
  expect(copie.exists).toBe(false);
  expect(() => fichiersExpo.taille(copie.uri)).toThrow();

  await copie.write('{}');
  fichiersExpo.effacerCopiesOubliees();
  expect(copie.exists).toBe(false);
  expect(() => fichiersExpo.effacerCopiesOubliees()).not.toThrow();
});
