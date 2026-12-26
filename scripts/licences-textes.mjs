/** Lecture des textes de licence, commune à `licences.mjs` (054a) et à `licences-android.mjs` (054b). */

/** Ordre fixe : `localeCompare` dépend du poste. */
export const comparer = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const parNom = (a, b) => comparer(a.nom.toLowerCase(), b.nom.toLowerCase()) || comparer(a.nom, b.nom) || comparer(a.version, b.version);

/** Seuls la marque d'ordre des octets, les fins de ligne et les lignes vides du bord changent. */
export const normaliser = (texte) => texte.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/^(?:[ \t]*\n)+|\s+$/g, '');

/** Ligne sans ses marques de commentaire. */
export const nettoyer = (ligne) => ligne.replace(/^[\s/*#]+|\s*\*+\/\s*$|\s+$/g, '').replace(/\s+/g, ' ');

/** Licences reconnues dans un texte ; vide si une partie ne l'est pas. */
export function reconnaitre(texte) {
  const mots = texte.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  const a = (...phrases) => phrases.every((phrase) => mots.includes(phrase));
  if (/gnu (lesser |affero )?general public|mozilla public|creative commons|commons clause|all advertising materials|business source/.test(mots)) return [];
  const trouvees = [];
  if (a('permission is hereby granted free of charge', 'the above copyright notice and this permission notice', 'provided as is')) trouvees.push('MIT');
  if (/permission to use copy modify and (or )?distribute this software for any purpose with or without fee is hereby granted/.test(mots)) {
    trouvees.push(a('provided that the above copyright notice and this permission notice appear in all copies') ? 'ISC' : '0BSD');
  }
  if (a('redistributions of source code must retain', 'redistributions in binary form must reproduce')) {
    trouvees.push(/neither the names? |names? of .{0,80} may not be used to endorse/.test(mots) ? 'BSD-3-Clause' : 'BSD-2-Clause');
  }
  if (a('apache license version 2 0 january 2004', 'end of terms and conditions')) trouvees.push('Apache-2.0');
  if (a('sil open font license version 1 1', 'permission is hereby granted free of charge to any person obtaining a copy of the font software')) trouvees.push('OFL-1.1');
  return trouvees;
}

/** Une vraie mention, ni la phrase « copyright notice », ni l'alinéa « (c) » ou le modèle à remplir de la licence Apache. */
export const aUneMention = (texte) =>
  /^\W*Copyright [A-Z]\w+,? (?:Inc|LLC|Ltd|Limited)\b/m.test(texte) || /^\W*(?:copyright\s*(?:\(c\)|©)\s*(?!\[yyyy)\S|(?:copyright|\(c\)|©)\s*\d{4})/im.test(texte);
