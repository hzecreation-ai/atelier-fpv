/** Prise ou choix d'une photo : autorisation, appareil ou galerie du téléphone, puis enregistrement. */
import {
  type ImagePickerOptions,
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  requestMediaLibraryPermissionsAsync,
} from 'expo-image-picker';

import { enregistrerPhoto, viderCachePhotos } from '.';

export type SourcePhoto = 'appareil' | 'galerie';
export type ResultatPhoto = 'enregistree' | 'annulee' | 'refusee' | 'echec';

const OPTIONS: ImagePickerOptions = { mediaTypes: ['images'], exif: false };

/** L'autorisation est demandée ici, à l'appui, jamais avant. Ne lève pas d'erreur. */
export async function choisirPhoto(quadId: string, source: SourcePhoto): Promise<ResultatPhoto> {
  const appareil = source === 'appareil';
  try {
    const { granted } = await (appareil ? requestCameraPermissionsAsync() : requestMediaLibraryPermissionsAsync());
    if (!granted) return 'refusee';
    const choix = await (appareil ? launchCameraAsync(OPTIONS) : launchImageLibraryAsync(OPTIONS));
    if (choix.canceled) return 'annulee';
    await enregistrerPhoto(quadId, choix.assets[0].uri);
    return 'enregistree';
  } catch {
    return 'echec';
  } finally {
    viderCachePhotos();
  }
}
