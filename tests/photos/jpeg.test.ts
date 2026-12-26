/**
 * @jest-environment node
 *
 * Copie d'une photo sans métadonnées (ticket 021), sur un vrai fichier JPEG géolocalisé.
 */
import { sansMetadonnees } from '@/photos/jpeg';

import { lirePosition, segments } from '../jeux/exif';
import { PHOTO_GEOLOCALISEE } from '../jeux/photo-geolocalisee';

const texte = (contenu: string) => [...contenu].map((lettre) => lettre.charCodeAt(0));
const segment = (marqueur: number, contenu: number[]) => [0xff, marqueur, (contenu.length + 2) >> 8, (contenu.length + 2) & 255, ...contenu];
const original = Uint8Array.from(Buffer.from(PHOTO_GEOLOCALISEE, 'base64'));
/** L'original, avec d'autres segments juste après son début et des octets après sa fin. */
const avec = (ajout: number[], suite: number[] = []) => Uint8Array.from([...original.subarray(0, 2), ...ajout, ...original.subarray(2), ...suite]);
const contient = (octets: Uint8Array, mot: string) => Buffer.from(octets).includes(mot);

it('le fichier de départ porte bien une position', () => {
  expect(lirePosition(original)).toEqual({ latitude: [45, 30, 15], longitude: [6, 20, 40] });
  expect(contient(original, 'Fabricant')).toBe(true);
});

it('la copie n’a ni position ni appareil, et garde tout le reste à l’octet près', () => {
  const copie = sansMetadonnees(original);
  expect(lirePosition(copie)).toBeNull();
  expect(contient(copie, 'Exif')).toBe(false);
  expect(contient(copie, 'Fabricant')).toBe(false);
  const { marqueurs, exif } = segments(original);
  expect(segments(copie).marqueurs).toEqual(marqueurs.filter((marqueur) => marqueur !== 0xe1));
  expect(copie).toHaveLength(original.length - exif!.length);
});

it('retire aussi la position des autres endroits : XMP, IPTC, commentaire, JFXX, MPF, suite du fichier', () => {
  const position = texte('GPSLatitude="45,30.25N"');
  const ajouts = [
    segment(0xe1, [...texte('http://ns.adobe.com/xap/1.0/\0'), ...position]),
    segment(0xed, [...texte('Photoshop 3.0\0'), ...position]),
    segment(0xe0, [...texte('JFXX\0'), ...position]),
    segment(0xe2, [...texte('MPF\0'), ...position]),
    segment(0xef, position),
    segment(0xfe, position),
  ].flat();
  const charge = avec(ajouts, position);
  expect(contient(charge, 'GPSLatitude')).toBe(true);
  expect(sansMetadonnees(charge)).toEqual(sansMetadonnees(original));
});

it('miniature à la suite de l’en-tête JFIF : retirée, le reste du segment est gardé et sa longueur est juste', () => {
  const entete = [...texte('JFIF\0'), 1, 1, 1, 0, 72, 0, 72];
  const image = (miniature: number[]) => Uint8Array.from([0xff, 0xd8, ...segment(0xe0, [...entete, ...miniature]), ...segment(0xda, [1]), 5, 6, 0xff, 0xd9]);
  const sans = image([0, 0]);
  expect(sansMetadonnees(image([1, 2, 10, 20, 30, 40, 50, 60]))).toEqual(sans);
  expect(sansMetadonnees(sans)).toEqual(sans);
});

it('garde le profil de couleurs et le segment Adobe, utiles à l’image', () => {
  const utiles = [...segment(0xe2, texte('ICC_PROFILE\0\x01\x01profil')), ...segment(0xee, texte('Adobe\0d'))];
  const copie = sansMetadonnees(avec(utiles));
  expect(contient(copie, 'profil')).toBe(true);
  expect(contient(copie, 'Adobe')).toBe(true);
  expect(copie).toHaveLength(sansMetadonnees(original).length + utiles.length);
});

it('image progressive : plusieurs blocs de données, repères, octets FF 00 et remplissage', () => {
  const donnees = [1, 0xff, 0, 2, 0xff, 0xd0, 3];
  const debut = [0xff, 0xd8, ...segment(0xda, [1]), ...donnees];
  const fin = [...segment(0xc4, [7]), ...segment(0xda, [2]), ...donnees, 0xff, 0xd9];
  const image = Uint8Array.from([...debut, ...fin]);
  expect(sansMetadonnees(image)).toEqual(image);
  expect(sansMetadonnees(Uint8Array.from([...debut, 0xff, ...segment(0xe1, texte('Exif')), ...fin]))).toEqual(image);
});

it.each([
  ['vide', new Uint8Array()],
  ['pas un JPEG', Uint8Array.from(texte('GIF89a, puis la suite'))],
  ['coupé dans les données', original.subarray(0, original.length - 40)],
  ['coupé dans un segment', original.subarray(0, 60)],
  ['longueur impossible', Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, 0, 0, 0xff, 0xd9])],
  ['octets perdus entre deux segments', Uint8Array.from([0xff, 0xd8, 5, 0xff, 0xd9])],
])('illisible, %s : refusé', (_nom, octets) => {
  expect(() => sansMetadonnees(octets)).toThrow('Image JPEG illisible.');
});
