/**
 * Nom venu d'un fichier ou de la base, sur une ligne : ni retour à la ligne, ni caractère invisible qui
 * change le sens de lecture. Sa longueur est déjà limitée à la lecture (`nomPropre`).
 */
export const nomSurUneLigne = (nom: string) =>
  nom.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '').replace(/[\s\p{Cc}]+/gu, ' ').trim();

/** Majuscule à l'affichage : le même texte sert aussi au milieu d'une phrase. */
export const enDebutDeLigne = (texte: string) => texte.charAt(0).toLocaleUpperCase() + texte.slice(1);
