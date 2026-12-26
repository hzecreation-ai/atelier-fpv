/**
 * `expo-image-manipulator` dans les tests : `jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'))`.
 * Au pire de ce que ferait le téléphone : la copie garde toutes les métadonnées de l'original.
 */
import { Directory, File, Paths } from 'expo-file-system';

export const SaveFormat = { JPEG: 'jpeg' };

/** Copies faites depuis `oublierAppels` : dimensions demandées et réglages d'enregistrement. */
export const appels: { source: string; options: object; enregistrement: object }[] = [];
export const oublierAppels = () => void appels.splice(0);
let numero = 0;

export const ImageManipulator = {
  manipulate: (source: string, options: object) => ({
    renderAsync: async () => {
      const octets = await new File(source).bytes();
      return {
        release: () => {},
        saveAsync: async (enregistrement: object) => {
          appels.push({ source, options, enregistrement });
          const dossier = new Directory(Paths.cache, 'ImageManipulator');
          dossier.create({ intermediates: true, idempotent: true });
          const copie = new File(dossier, `${++numero}.jpg`);
          await copie.write(octets);
          return { uri: copie.uri, width: 1200, height: 675 };
        },
      };
    },
  }),
};
