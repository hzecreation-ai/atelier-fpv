/** Saisie et affichage des nombres selon la langue de l'appli (architecture §11). */
import { i18n } from '@/i18n';

/** Espace insécable : l'unité ne passe jamais seule à la ligne. */
const INSECABLE = '\u00A0';

/** Même texte, sans coupure possible après un nombre : « 5 pouces », « 16 × 16 mm », « 25 décembre ». */
export const insecable = (texte: string) => texte.replace(/([\d×]) (?=[\p{L}\d×])/gu, `$1${INSECABLE}`);

const formater = (valeur: number, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(i18n.language, options).format(valeur);

/** Valeur d'une fiche, telle que publiée : « 1 755 », « 0,16 ». Jamais arrondie à 0 ni au dixième. */
export const formaterNombre = (valeur: number) => formater(valeur);

/** « 36,21 A », « 1 300 mAh », « 0,16 g » : valeur d'une fiche avec son unité. */
export const formaterUnite = (valeur: number, unite: 'g' | 'A' | 'mAh' | 'mΩ') => `${formater(valeur)}${INSECABLE}${unite}`;

/** « 494,2 » : résultat d'un calcul, arrondi au dixième. */
export const formaterDixieme = (valeur: number) => formater(valeur, { maximumFractionDigits: 1 });

/** Même arrondi, en nombre, pour un texte lu : `toFixed` donnerait 173,3 là où l'écran écrit 173,4 (173,35). */
export const arrondirDixieme = (valeur: number) =>
  Number(new Intl.NumberFormat('en', { maximumFractionDigits: 1, useGrouping: false }).format(valeur));

/** « 1 250 g » : résultat d'un calcul, arrondi au dixième. */
export const formaterGrammes = (grammes: number) => `${formaterDixieme(grammes)}${INSECABLE}g`;

/** « 21,90 € » */
export const formaterPrix = (centimes: number) => formater(centimes / 100, { style: 'currency', currency: 'EUR' });

/** Nombre à remettre dans un champ de saisie : « 33,1 », sans espace de milliers ; `lireNombre` relit la même valeur. */
export const ecrireSaisie = (valeur: number) => String(valeur).replace('.', ',');
export const ecrirePrix = (centimes: number) =>
  (centimes / 100).toFixed(centimes % 100 === 0 ? 0 : 2).replace('.', ',');

/** « 7,4 », ou « 1,96 » avec deux décimales. */
export const formaterDecimales = (valeur: number, decimales: number) =>
  formater(valeur, { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/**
 * Nombre saisi par le pilote : virgule ou point comme séparateur décimal, espaces ignorées.
 * Rend `null` si le texte est vide ou n'est pas un nombre positif : jamais un chiffre deviné.
 */
export function lireNombre(saisie: string): number | null {
  const texte = saisie.replace(/\s/g, '').replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(texte) ? Number(texte) : null;
}

/** « 25 décembre 2026 », « 1er mai 2027 » : le jour du téléphone à cet instant (ISO 8601). */
export const formaterDateDuTelephone = (instant: string) =>
  insecable(new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date(instant)).replace(/^1(?=\s)/, '1er'));

/** « 21 h 15 », l'heure du téléphone à cet instant (ISO 8601). */
export function formaterHeureDuTelephone(instant: string): string {
  const date = new Date(instant);
  return `${date.getHours()}${INSECABLE}h${INSECABLE}${String(date.getMinutes()).padStart(2, '0')}`;
}

/** « 2 janvier », « 1er mai » : un jour proche, à l'heure du téléphone. */
export const formaterJourMois = (date: Date) =>
  insecable(new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long' }).format(date).replace(/^1(?=\s)/, '1er'));

/** « 3 déc. », avec l'année si ce n'est pas celle en cours. */
export function formaterDateCourte(instant: string): string {
  const date = new Date(instant);
  const year = date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric';
  return insecable(new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'short', year }).format(date));
}

/** « 3 déc. 2026 », toujours avec l'année : un historique peut en couvrir plusieurs. */
export const formaterDateAnnee = (instant: string) =>
  insecable(new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(instant)).replace(/^1(?=\s)/, '1er'));

/** « 25 décembre 2026 », d'après une date AAAA-MM-JJ : le jour écrit, quel que soit le fuseau. */
export const formaterDate = (jour: string) =>
  insecable(new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(jour)));

/**
 * Jour AAAA-MM-JJ d'une date en base, qui peut porter une heure après un import ; `undefined` si elle est illisible.
 * Le même jour partout : celui que la fiche montre est celui que le calendrier ouvre.
 */
export function lireDateEnBase(texte: string): string | undefined {
  const date = new Date(texte);
  if (!/^\d{4}-\d{2}-\d{2}/.test(texte) || Number.isNaN(date.getTime())) return undefined;
  return date.toISOString().slice(0, 10);
}

/** « 25 déc. 2026 », ou « 25 déc. », d'après une date en base ; `undefined` si elle est illisible. */
export function formaterDateAbregee(texteEnBase: string, { annee = true } = {}): string | undefined {
  const jour = lireDateEnBase(texteEnBase);
  if (jour === undefined) return undefined;
  const date = new Date(jour);
  const options = { day: 'numeric', month: 'short', year: annee ? 'numeric' : undefined, timeZone: 'UTC' } as const;
  const texte = new Intl.DateTimeFormat(i18n.language, options).format(date).replace(/^1(?=\s)/, '1er');
  // Assez courte pour ne jamais être coupée.
  return texte.replace(/\s/g, '\u00A0');
}

/** Jour du calendrier du téléphone, en AAAA-MM-JJ, et l'inverse. */
export const ecrireJour = (date: Date) =>
  [String(date.getFullYear()).padStart(4, '0'), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
export function lireJour(jour: string): Date {
  const [annee, mois, numero] = jour.split('-').map(Number);
  return new Date(annee, mois - 1, numero);
}
