/** Lecture d'un fichier JPEG, segment par segment. Aucune image n'est décodée. */

const DEBUT = 0xd8;
const FIN = 0xd9;
const DONNEES = 0xda;
const COMMENTAIRE = 0xfe;
/** APP0 et APP2 servent à plusieurs choses : seuls ceux-ci sont utiles à l'image. */
const UTILES: Readonly<Record<number, string>> = { 0xe0: 'JFIF\0', 0xe2: 'ICC_PROFILE\0' };
/** « Adobe » : dit comment lire les couleurs. */
const ADOBE = 0xee;

/** Segment JFIF sans miniature : marqueur, longueur, « JFIF », version, densité, et taille de la miniature à zéro. */
const JFIF = { marqueur: 0xe0, taille: 18, miniature: 16 } as const;

/** Une miniature peut suivre l'en-tête JFIF : seul l'en-tête, utile à l'image, est gardé. */
function sansMiniature(segment: Uint8Array): Uint8Array {
  const entete = segment.slice(0, JFIF.taille);
  if (entete.length < JFIF.taille) return entete;
  entete[2] = 0;
  entete[3] = JFIF.taille - 2; // le marqueur n'est pas compté
  entete.fill(0, JFIF.miniature);
  return entete;
}

/** Position, date, appareil, légende et miniatures sont dans les segments APP0 à APP15 et les commentaires. */
function estUtile(marqueur: number, segment: Uint8Array): boolean {
  if (marqueur === COMMENTAIRE) return false;
  if (marqueur < 0xe0 || marqueur > 0xef || marqueur === ADOBE) return true;
  const debut = UTILES[marqueur];
  return debut !== undefined && [...debut].every((lettre, i) => segment[4 + i] === lettre.charCodeAt(0));
}

/** Dans les données de l'image, FF 00 est un octet ordinaire et D0 à D7 sont des repères. */
const suitLesDonnees = (octet: number) => octet !== 0 && !(octet >= 0xd0 && octet <= 0xd7);

/**
 * Même image, sans aucune métadonnée : ni position, ni date, ni appareil, ni ce qui suit la fin de l'image.
 * Lève une erreur si le fichier n'est pas un JPEG complet.
 */
export function sansMetadonnees(octets: Uint8Array): Uint8Array {
  const refuser = (): never => {
    throw new Error('Image JPEG illisible.');
  };
  if (octets[0] !== 0xff || octets[1] !== DEBUT) refuser();
  const gardes = [octets.subarray(0, 2)];
  let i = 2;
  while (i < octets.length - 1) {
    if (octets[i] !== 0xff) refuser();
    const marqueur = octets[i + 1];
    if (marqueur === 0xff) {
      i += 1; // remplissage
      continue;
    }
    if (marqueur === FIN) {
      gardes.push(octets.subarray(i, i + 2));
      return assembler(gardes);
    }
    const longueur = octets[i + 2] * 256 + octets[i + 3];
    const suivant = i + 2 + longueur;
    if (!(longueur >= 2 && suivant <= octets.length)) refuser();
    const segment = octets.subarray(i, suivant);
    if (estUtile(marqueur, segment)) gardes.push(marqueur === JFIF.marqueur ? sansMiniature(segment) : segment);
    i = suivant;
    if (marqueur === DONNEES) {
      while (i < octets.length - 1 && !(octets[i] === 0xff && suitLesDonnees(octets[i + 1]))) i += 1;
      gardes.push(octets.subarray(suivant, i));
    }
  }
  return refuser();
}

function assembler(morceaux: readonly Uint8Array[]): Uint8Array {
  const total = new Uint8Array(morceaux.reduce((somme, { length }) => somme + length, 0));
  let place = 0;
  for (const morceau of morceaux) {
    total.set(morceau, place);
    place += morceau.length;
  }
  return total;
}
