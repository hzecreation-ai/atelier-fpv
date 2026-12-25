/** Majuscule à l'affichage : le même texte sert aussi au milieu d'une phrase. */
export const enDebutDeLigne = (texte: string) => texte.charAt(0).toLocaleUpperCase() + texte.slice(1);
