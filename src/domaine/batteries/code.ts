/**
 * Code court d'une batterie, porté par son QR code (BAT-2, ADR 0007).
 */

/** 32 caractères : lettres et chiffres sans 0/O ni 1/I, faciles à confondre à l'œil. */
export const ALPHABET_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const LONGUEUR_CODE = 8;

/** Au-delà, la source d'aléa est forcément défaillante (32^8 codes possibles). */
const TENTATIVES_MAX = 100;

/**
 * Source d'aléa : rend `nombre` octets aléatoires.
 * Fournie par l'appelant (`getRandomBytes` d'expo-crypto dans l'appli), car le domaine n'importe pas Expo.
 */
export type SourceOctets = (nombre: number) => Uint8Array;

export function estCodeBatterie(texte: string): boolean {
  return texte.length === LONGUEUR_CODE && [...texte].every((c) => ALPHABET_CODE.includes(c));
}

function tirerCode(octetsAleatoires: SourceOctets): string {
  const octets = octetsAleatoires(LONGUEUR_CODE);
  if (octets.length !== LONGUEUR_CODE) {
    throw new Error(`Source d'aléa : ${octets.length} octets reçus au lieu de ${LONGUEUR_CODE}`);
  }
  // 256 est un multiple de 32 : le modulo ne favorise aucun caractère.
  return Array.from(octets, (octet) => ALPHABET_CODE.charAt(octet % ALPHABET_CODE.length)).join('');
}

/**
 * Tire un code absent de `codesExistants`, en recommençant en cas de collision.
 *
 * `codesExistants` doit contenir les codes de toutes les batteries, retirées comprises
 * (leur étiquette existe encore) et, pour un ajout en série, ceux déjà tirés dans la série.
 */
export function genererCode(
  octetsAleatoires: SourceOctets,
  codesExistants: ReadonlySet<string>,
): string {
  for (let tentative = 0; tentative < TENTATIVES_MAX; tentative += 1) {
    const code = tirerCode(octetsAleatoires);
    if (!codesExistants.has(code)) return code;
  }
  throw new Error(`Aucun code de batterie libre après ${TENTATIVES_MAX} tirages`);
}
