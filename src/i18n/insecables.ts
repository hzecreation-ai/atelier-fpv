/**
 * Espaces insécables du français (BUG-012), pur : un signe ou une unité ne passe jamais seul à la ligne.
 * Appliqué aux modèles de `fr.json`, donc avant l'insertion des valeurs : un nom saisi par le pilote,
 * une adresse web ou un nombre déjà formaté n'est jamais modifié.
 */

/** Même largeur qu'une espace ; l'espace fine (U+202F) n'est pas certaine dans la police (`identite.md`). */
const INSECABLE = '\u00A0';

/**
 * Unités qui suivent un nombre ou une valeur insérée. Les autres mots (« 3 batteries ») et « × » peuvent passer
 * à la ligne : « 4 × 1 650 g : » d'un seul bloc déborderait d'un bouton à 320 en police × 2.
 */
const UNITES = 'mm|cm|km|kg|g|A|mAh|Ah|V|Wh|W|mΩ|KV|min|h|s|pouces?|jours?|grammes?';

/**
 * Espaces à remplacer. Les emplacements (`{{x, number(maximumFractionDigits: 1)}}`, `$t(cle)`) sont pris en
 * premier, pour être rendus tels quels : i18next doit les relire.
 */
const ESPACES = new RegExp(
  [
    '\\{\\{.*?\\}\\}|\\$t\\(.*?\\)',
    '(?<=«) | (?=[?!;:»%€])', // une heure (18:30) n'a pas d'espace : rien à changer
    '(?<=(?<!\\p{L})QR) (?=codes?(?!\\p{L}))', // jamais « QR » au bout d'une ligne et « code » sur la suivante (061)
    `(?<=\\d|\\}\\}) (?=(?:${UNITES})(?![\\p{L}\\d'’]))`, // « 5 pouces » ; pas « {{nom}} s'use »
  ].join('|'),
  'gu',
);

const rendreInsecable = (modele: string) => modele.replace(ESPACES, (trouve) => (trouve === ' ' ? INSECABLE : trouve));

/** Copie des textes avec leurs espaces insécables ; mêmes clés, l'original reste intact. */
export function rendreInsecables<T>(textes: T): T {
  const convertir = (valeur: unknown): unknown => {
    if (typeof valeur === 'string') return rendreInsecable(valeur);
    if (typeof valeur !== 'object' || valeur === null) return valeur;
    return Object.fromEntries(Object.entries(valeur).map(([cle, texte]) => [cle, convertir(texte)]));
  };
  // Seules les chaînes changent, et elles restent des chaînes.
  return convertir(textes) as T;
}
