/**
 * Coupe un texte du PO après sa première phrase, pour la montrer en titre et le reste dessous.
 * `numero` est cherché d'abord : tapé par le pilote, il peut lui-même contenir un point.
 */
export function couperQuestion(texte: string, numero: string): { question: string; detail?: string } {
  const apres = texte.indexOf(numero) + numero.length;
  const fin = /[.?]\s/.exec(texte.slice(apres));
  if (!fin) return { question: texte };
  const coupe = apres + fin.index + 1;
  return { question: texte.slice(0, coupe), detail: texte.slice(coupe).trimStart() };
}
