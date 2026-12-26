/**
 * Numéro de batterie sur une ligne, coupé au milieu s'il est trop long (PO, 2026-12-26) : sous un QR code, après
 * réduction, et en tête de la fiche en police agrandie. Module pur.
 * Dans une série, c'est la fin qui change : la perdre ferait lire le même numéro sur deux batteries.
 */
import type { Batterie } from '@/domaine/modele/batterie';
import { PLANCHE_QR } from '@/domaine/parametres';

/** Hauteur d'un chiffre pour une police de 1 (Roboto, San Francisco, Arial). */
const HAUTEUR_CHIFFRE = 0.71;
/** Largeur d'un signe en gras pour une police de 1, comptée large : la page ne mesure pas, elle couperait la fin. */
const LARGEURS: readonly [RegExp, number][] = [
  [/\u20E3/, 1.4], // touche « 1️⃣ » : commence par un chiffre, mais large comme un emoji
  [/^[ilj.,:;'|! ]/, 0.34],
  [/^[-/()frtI1<>=+~_"*]/, 0.6],
  [/^[MWmw@%ÆæŒœ…]/, 1],
  [/^[0-9a-z]/, 0.64],
  [/^[ -~À-ÿ]/, 0.8],
];
const largeurSigne = (signe: string) => LARGEURS.find(([famille]) => famille.test(signe))?.[1] ?? 1.4;
const largeur = (signes: readonly string[]) => signes.reduce((somme, signe) => somme + largeurSigne(signe), 0);

const { etiquette, numero: COTES } = PLANCHE_QR;
const PLACE_mm = etiquette.largeur_mm - 2 * COTES.marge_mm;
const TAILLE_MAX_mm = COTES.chiffres_mm / HAUTEUR_CHIFFRE;
const TAILLE_MIN_mm = COTES.chiffres_min_mm / HAUTEUR_CHIFFRE;
/** Place d'une ligne aux chiffres les plus petits, pour une police de 1. */
const PLACE_MAX = PLACE_mm / TAILLE_MIN_mm;

/** Un drapeau, ou un signe avec ses accents, sa teinte et les emojis qui lui sont joints. */
const SIGNES =
  /[\u{1F1E6}-\u{1F1FF}]{2}|\P{M}(?:[\p{M}\u200C\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}]|\u200D\P{M}?)*|[^]/gu;

/** Signes invisibles : césure, sens d'écriture, largeur nulle. Ils ne distinguent pas deux étiquettes. */
const INVISIBLES = /[\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;

/** Premiers signes qui tiennent dans `place`. */
function prendre(signes: readonly string[], place: number): string[] {
  let nombre = 0;
  while (nombre < signes.length && largeur(signes.slice(0, nombre + 1)) <= place) nombre += 1;
  return signes.slice(0, nombre);
}

/**
 * Numéro sur une ligne, `placeMax` étant sa place pour une police de 1. Trop long : le début et la fin, « … » au
 * milieu. Tous les chiffres de la fin restent s'ils tiennent ; le reste de la place est partagé entre les deux bouts.
 */
export function couperAuMilieu(numero: string, placeMax: number): string {
  const texte = numero.normalize('NFC').replace(INVISIBLES, '').replace(/\s+/g, ' ').trim();
  const signes = texte.match(SIGNES) ?? [];
  if (largeur(signes) <= placeMax) return texte;
  const place = placeMax - largeurSigne('…');
  const chiffres = /\d*$/.exec(texte)![0].length;
  const gardes = largeur(signes.slice(signes.length - chiffres)) <= place ? chiffres : 0;
  const avant = signes.slice(0, signes.length - gardes);
  const fin = signes.slice(signes.length - gardes);
  const reste = place - largeur(fin);
  // Au moins le premier signe, s'il tient : la fin seule ne dit pas de quelle série il s'agit.
  const premier = largeur(avant.slice(0, 1));
  let debut = prendre(avant, premier <= reste ? Math.max(premier, reste / 2) : 0);
  const suite = prendre([...avant.slice(debut.length)].reverse(), reste - largeur(debut)).reverse();
  // La fin a pris ce qu'elle a pu : ce qui reste revient au début.
  debut = prendre(avant, reste - largeur(suite));
  return [...debut, '…', ...suite, ...fin].join('');
}

/** `couperAuMilieu` a-t-il retiré des signes ? */
export const estCoupe = (numero: string, placeMax: number): boolean =>
  couperAuMilieu(numero, placeMax) !== couperAuMilieu(numero, Infinity);

/** Texte de l'étiquette, coupé s'il est trop long même réduit. */
export const texteImprime = (numero: string): string => couperAuMilieu(numero, PLACE_MAX);

/** Taille de police du texte imprimé, en mm. */
export const tailleNumero = (texte: string): number =>
  Math.min(TAILLE_MAX_mm, Math.max(TAILLE_MIN_mm, PLACE_mm / largeur(texte.match(SIGNES) ?? [])));

/** Textes que porteront plusieurs étiquettes, chacun une fois : le pilote confondrait ces batteries. */
export function textesEnDouble(etiquettes: readonly Pick<Batterie, 'numero'>[]): string[] {
  const textes = etiquettes.map(({ numero }) => texteImprime(numero));
  return [...new Set(textes.filter((texte, rang) => textes.indexOf(texte) !== rang))];
}
