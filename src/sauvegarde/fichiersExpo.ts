/** Accès réel aux fichiers et au partage du téléphone (modules inclus dans Expo Go, ADR 0002). */
import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { creerFichiersSauvegarde, type FichiersTelephone } from './fichiers';

// Dans le cache : hors de la copie automatique du système (BUG-001).
const dossierExports = () => new Directory(Paths.cache, 'sauvegarde-export');
/** Dossier où `expo-document-picker` range ses copies ; l'appli ne s'en sert que pour l'import. */
const dossierCopies = () => new Directory(Paths.cache, 'DocumentPicker');

// `delete` lève une erreur si le fichier ou le dossier n'existe pas.
function effacer(element: File | Directory) {
  if (element.exists) element.delete();
}

export const fichiersExpo: FichiersTelephone = {
  partageDisponible: isAvailableAsync,
  async ecrireExport(nomDossier, nomFichier, contenu) {
    const dossier = new Directory(dossierExports(), nomDossier);
    dossier.create({ intermediates: true, idempotent: true });
    const fichier = new File(dossier, nomFichier);
    await fichier.write(contenu);
    return { uri: fichier.uri, taille: fichier.size };
  },
  listerExports() {
    const dossier = dossierExports();
    return dossier.exists ? dossier.list().map(({ name }) => name) : [];
  },
  existe: (uri) => new File(uri).exists,
  effacerExport: (nomDossier) => effacer(new Directory(dossierExports(), nomDossier)),
  partager: (uri) => shareAsync(uri, { mimeType: 'application/json' }),
  async choisir() {
    const choix = await getDocumentAsync({
      // Aucun filtre : un partage peut renommer le fichier ou changer son type.
      type: '*/*',
      // iOS donne déjà une copie temporaire : une seconde laisserait la première derrière elle.
      copyToCacheDirectory: Platform.OS !== 'ios',
    });
    return choix.canceled ? null : choix.assets[0].uri;
  },
  taille(uri) {
    const fichier = new File(uri);
    // `size` vaut 0 pour un fichier absent : ce serait pris pour un fichier vide, donc abîmé.
    if (!fichier.exists) throw new Error('Fichier choisi inaccessible.');
    return fichier.size;
  },
  lire: (uri) => new File(uri).text(),
  effacerCopie: (uri) => effacer(new File(uri)),
  effacerCopiesOubliees: () => effacer(dossierCopies()),
};

/** À utiliser par l'écran Sauvegarde (031). Une seule instance : elle refuse deux opérations à la fois. */
export const fichiersSauvegarde = creerFichiersSauvegarde(fichiersExpo);
