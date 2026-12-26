/** En dessous, l'auteur a voulu le retour à la ligne (titre, mention de copyright) ; au-dessus, il a coupé une phrase. */
const LIGNE_PLEINE = 60;
/** Début de ligne jamais réuni à la précédente : mention de copyright, tiret, puce, numéro ou lettre d'alinéa. */
const DEBUT_A_PART = /^(copyright|©|[-–—*•]|\(?\d+[.)]|\(?[a-z]\))/i;

/**
 * Paragraphes d'un texte de licence, recomposés pour la largeur du téléphone : ces fichiers sont coupés à environ
 * 78 caractères. Seuls des espaces et des retours à la ligne changent, jamais un mot (maquette 054, §3).
 */
export function recomposer(texte: string): string[] {
  return texte
    .split(/\n\s*\n/)
    .map((paragraphe) => {
      const lignes = paragraphe.split('\n').map((ligne) => ligne.trim()).filter((ligne) => ligne !== '');
      return lignes.reduce((lu, ligne, i) => {
        if (i === 0) return ligne;
        const reunie = lignes[i - 1].length >= LIGNE_PLEINE && !DEBUT_A_PART.test(ligne);
        return `${lu}${reunie ? ' ' : '\n'}${ligne}`;
      }, '');
    })
    .filter((paragraphe) => paragraphe !== '');
}

/** Au-delà, un paragraphe est lu en plusieurs arrêts : une liste de fichiers de ML Kit fait 28 000 caractères. */
export const LONGUEUR_MAX = 2000;

/** Paragraphe coupé à ses propres retours à la ligne, pour l'affichage : réunis par `\n`, les morceaux le redonnent. */
export function couper(paragraphe: string): string[] {
  const morceaux: string[] = [];
  for (const ligne of paragraphe.split('\n')) {
    const dernier = morceaux.at(-1);
    if (dernier !== undefined && dernier.length + 1 + ligne.length <= LONGUEUR_MAX) morceaux[morceaux.length - 1] = `${dernier}\n${ligne}`;
    else morceaux.push(ligne);
  }
  return morceaux;
}
