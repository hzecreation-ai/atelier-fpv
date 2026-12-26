/**
 * Photos des quads (ticket 021) : une copie réduite dans le dossier privé de l'appli, et son chemin relatif dans
 * `quad.photo_chemin` (le dossier de l'appli change de place à chaque mise à jour sur iPhone).
 *
 * La base fait foi. Une photo est écrite avant d'y être notée, et un fichier n'est effacé que par `nettoyage` :
 * s'il n'est noté nulle part et qu'aucun « Annuler » ne l'attend. Fait aussi à l'ouverture de l'appli : ni un échec,
 * ni une fermeture pendant le délai ne laissent de fichier derrière eux.
 */
import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { PHOTO_QUAD } from '@/domaine/parametres';
import { ouvrirDonnees } from '@/donnees/ouverture';

import { sansMetadonnees } from './jpeg';

const DOSSIER = 'photos';
/** Seuls chemins écrits par l'appli : un autre, dans une base modifiée à la main, ne désigne aucun fichier. */
const CHEMIN = /^photos\/([\w-]+\.jpg)$/;
/** Copies de travail des deux bibliothèques, dans le cache : la première garde la position de la prise de vue. */
const CACHES = ['ImagePicker', 'ImageManipulator'];

const dossier = () => new Directory(Paths.document, DOSSIER);

/** Une opération à la fois : le nettoyage ne voit jamais une photo écrite mais pas encore notée. */
let file: Promise<unknown> = Promise.resolve();
function enFile<T>(operation: () => Promise<T>): Promise<T> {
  const suite = file.then(operation);
  file = suite.catch(() => {});
  return suite;
}

/** Photos retirées qu'un « Annuler » peut encore remettre. */
const enAttente = new Set<string>();

function fichierDe(chemin: string | null): File | null {
  const nom = chemin === null ? undefined : CHEMIN.exec(chemin)?.[1];
  if (nom === undefined) return null;
  const fichier = new File(dossier(), nom);
  return fichier.exists ? fichier : null;
}

/** Adresse à afficher ; `null` si le fichier n'est pas sur ce téléphone. */
export function adressePhoto(chemin: string | null): string | null {
  try {
    return fichierDe(chemin)?.uri ?? null;
  } catch {
    return null;
  }
}

/** Rend le chemin à noter dans la base. Un fichier écrit en partie n'est noté nulle part : le nettoyage qui suit l'efface. */
async function ecrire(taille: number, remplir: (fichier: File) => Promise<void>): Promise<string> {
  dossier().create({ intermediates: true, idempotent: true });
  const nom = `${randomUUID()}.jpg`;
  const fichier = new File(dossier(), nom);
  await remplir(fichier);
  if (fichier.size !== taille) throw new Error('Photo écrite en partie.');
  return `${DOSSIER}/${nom}`;
}

async function copier(source: string): Promise<string> {
  const image = await ImageManipulator.manipulate(source, {
    maxWidth: PHOTO_QUAD.cote_max_px,
    maxHeight: PHOTO_QUAD.cote_max_px,
  }).renderAsync();
  const { uri } = await image.saveAsync({ format: SaveFormat.JPEG, compress: PHOTO_QUAD.qualite_jpeg });
  image.release();
  // La documentation d'Expo ne dit pas ce que devient la position : elle est retirée ici, quoi qu'il arrive.
  const octets = sansMetadonnees(await new File(uri).bytes());
  return ecrire(octets.length, (fichier) => fichier.write(octets));
}

/** Efface les photos que plus rien ne désigne. Un échec est sans conséquence : la fois suivante le refera. */
async function nettoyage(): Promise<void> {
  try {
    if (!dossier().exists) return;
    const fichiers = dossier().list();
    if (fichiers.length === 0) return;
    const notees = await (await ouvrirDonnees()).quads.listerPhotos();
    const gardees = new Set([...enAttente, ...notees.map(({ photo_chemin }) => photo_chemin)]);
    for (const fichier of fichiers) if (!gardees.has(`${DOSSIER}/${fichier.name}`)) fichier.delete();
  } catch {
    // Voir ci-dessus. Base illisible : rien n'est effacé.
  }
}

/** Efface les copies de travail, position comprise. L'original, dans la galerie, n'est jamais touché. */
export function viderCachePhotos(): void {
  for (const nom of CACHES) {
    try {
      const cache = new Directory(Paths.cache, nom);
      if (cache.exists) cache.list().forEach((element) => element.delete());
    } catch {
      // Refait à la prochaine photo et à la prochaine ouverture.
    }
  }
}

/** À l'ouverture de l'appli, et après la suppression d'un quad. */
export const nettoyerPhotos = (): Promise<void> => enFile(nettoyage);

/** Copie la photo, la note sur le quad, puis efface l'ancienne. En cas d'erreur, l'ancienne reste. */
export const enregistrerPhoto = (quadId: string, source: string): Promise<void> =>
  enFile(async () => {
    try {
      const { quads } = await ouvrirDonnees();
      await quads.modifier(quadId, { photo_chemin: await copier(source) });
    } finally {
      await nettoyage();
    }
  });

export interface RetraitPhoto {
  /**
   * Remet la photo. Lève une erreur si une autre a été choisie entre-temps, ou si l'écriture échoue : dans ce second
   * cas, `encorePossible` reste vrai, le fichier est gardé et `annuler` peut être rappelé.
   */
  annuler: () => Promise<void>;
  encorePossible: () => boolean;
  /** « Annuler » n'est plus proposé : le fichier est effacé. Sans effet après `annuler`. */
  terminer: () => Promise<void>;
}

/** Retire la photo de la fiche ; le fichier reste jusqu'à `terminer`, ou jusqu'à la prochaine ouverture de l'appli. */
export const retirerPhoto = (quadId: string): Promise<RetraitPhoto | null> =>
  enFile(async () => {
    const { quads } = await ouvrirDonnees();
    const chemin = (await quads.lire(quadId))?.photo_chemin ?? null;
    if (chemin === null) return null;
    await quads.modifier(quadId, { photo_chemin: null });
    enAttente.add(chemin);

    let fini = false;
    /** Plus rien n'attend ce fichier : effacé s'il n'est pas noté dans la base. */
    const finir = async () => {
      fini = true;
      enAttente.delete(chemin);
      await nettoyage();
    };
    return {
      encorePossible: () => !fini,
      annuler: () =>
        enFile(async () => {
          if (fini) return;
          const quad = await quads.lire(quadId);
          if (quad?.photo_chemin !== null) {
            await finir();
            throw new Error('Annulation refusée : une autre photo, ou plus de quad.');
          }
          await quads.modifier(quadId, { photo_chemin: chemin });
          await finir();
        }),
      terminer: () => enFile(async () => (fini ? undefined : finir())),
    };
  });

/** Photos à mettre dans la sauvegarde, en base64, par quad. Un fichier absent ou illisible n'y est pas. */
export const lirePhotos = (): Promise<Map<string, string>> =>
  enFile(async () => {
    const photos = new Map<string, string>();
    for (const { id, photo_chemin } of await (await ouvrirDonnees()).quads.listerPhotos()) {
      try {
        const contenu = await fichierDe(photo_chemin)?.base64();
        if (contenu !== undefined) photos.set(id, contenu);
      } catch {
        // Notée parmi les manques de la sauvegarde.
      }
    }
    return photos;
  });

/** Octets d'un texte en base64. */
const tailleBase64 = (texte: string) => (texte.length / 4) * 3 - (/=*$/.exec(texte)?.[0].length ?? 0);

/**
 * Range les photos d'une sauvegarde, puis appelle `importer` avec leurs chemins (`null` : pas pu être écrite). Les
 * photos d'avant ne sont effacées qu'après sa réussite ; après un échec, ce sont les nouvelles.
 */
export const importerPhotos = <T>(
  photos: Readonly<Record<string, string>>,
  importer: (chemins: ReadonlyMap<string, string | null>) => Promise<T>,
): Promise<T> =>
  enFile(async () => {
    const chemins = new Map<string, string | null>();
    try {
      for (const [quadId, contenu] of Object.entries(photos)) {
        const ecriture = ecrire(tailleBase64(contenu), (fichier) => fichier.write(contenu, { encoding: 'base64' }));
        chemins.set(quadId, await ecriture.catch(() => null));
      }
      return await importer(chemins);
    } finally {
      await nettoyage();
    }
  });
