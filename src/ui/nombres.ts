/** Saisie et affichage des nombres selon la langue de l'appli (architecture §11). */
import { i18n } from '@/i18n';

/** Espace insécable : l'unité ne passe jamais seule à la ligne. */
const INSECABLE = '\u00A0';

const formater = (valeur: number, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(i18n.language, options).format(valeur);

/** « 1 250 g » */
export const formaterGrammes = (grammes: number) => `${formater(grammes, { maximumFractionDigits: 1 })}${INSECABLE}g`;

/** « 7,4:1 » */
export const formaterRapport = (rapport: number) =>
  `${formater(rapport, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}:1`;

/**
 * Nombre saisi par le pilote : virgule ou point comme séparateur décimal, espaces ignorées.
 * Rend `null` si le texte est vide ou n'est pas un nombre positif : jamais un chiffre deviné.
 */
export function lireNombre(saisie: string): number | null {
  const texte = saisie.replace(/\s/g, '').replace(',', '.');
  return /^(\d+\.?\d*|\.\d+)$/.test(texte) ? Number(texte) : null;
}
