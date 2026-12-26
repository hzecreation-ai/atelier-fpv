/**
 * Nom venu d'un fichier ou de la base, sur une ligne : ni retour à la ligne, ni caractère invisible qui
 * change le sens de lecture. Sa longueur est déjà limitée à la lecture (`nomPropre`).
 */
export const nomSurUneLigne = (nom: string) =>
  nom.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '').replace(/[\s\p{Cc}]+/gu, ' ').trim();

/** Majuscule à l'affichage : le même texte sert aussi au milieu d'une phrase. */
export const enDebutDeLigne = (texte: string) => texte.charAt(0).toLocaleUpperCase() + texte.slice(1);

/** Signe invisible qui interdit la coupure de ligne. Figtree n'a pas le trait d'union insécable U+2011. */
const LIANT = '\u2060';
/** Au-delà, un numéro garde ses coupures : il serait sinon coupé au milieu d'un groupe de chiffres. */
const SIGNES_INSECABLES_MAX = 10;

/**
 * Numéro de batterie à afficher : « B-07 » ne se coupe pas en deux lignes (BUG-035). Pour l'affichage seulement :
 * jamais dans la base, un champ, la recherche, la sauvegarde, un QR code ou un texte lu.
 */
export const numeroInsecable = (numero: string) =>
  [...numero].length > SIGNES_INSECABLES_MAX ? numero : numero.replace(/-/g, `${LIANT}-${LIANT}`);

/** Texte à lire ou à annoncer, tiré d'un texte affiché. */
export const sansLiant = (texte: string) => texte.replaceAll(LIANT, '');
