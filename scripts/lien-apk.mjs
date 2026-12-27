/**
 * Lien entre un APK ou un AAB et l'arbre des dépendances du même build (ticket 063) : leurs empreintes
 * SHA-256, gardées à côté de l'arbre. Écrit par `construire-android.mjs`, contrôlé par `licences-android.mjs`.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const REFAIRE = 'refaire les deux par « npm run android:construire »';
const empreinteDe = (chemin) => createHash('sha256').update(readFileSync(chemin)).digest('hex');

export const fichierEmpreinte = (arbre) => `${arbre}.empreinte.json`;

export function lier(arbre, application) {
  const lien = { application: empreinteDe(application), arbre: empreinteDe(arbre) };
  writeFileSync(fichierEmpreinte(arbre), `${JSON.stringify(lien, null, 2)}\n`);
}

/** Ce qui empêche de croire que les deux fichiers viennent du même build. `undefined` si tout va bien. */
export function erreurDuLien(arbre, application) {
  const nom = basename(fichierEmpreinte(arbre));
  let lien;
  try {
    lien = JSON.parse(readFileSync(fichierEmpreinte(arbre), 'utf8'));
  } catch (erreur) {
    if (erreur.code === 'ENOENT') return `empreinte absente : pas de ${nom} à côté de l'arbre ; ${REFAIRE}`;
  }
  if (![lien?.application, lien?.arbre].every((valeur) => /^[0-9a-f]{64}$/.test(valeur))) return `empreinte illisible : ${nom} ; ${REFAIRE}`;
  if (lien.arbre !== empreinteDe(arbre)) return `l'arbre a changé depuis son build : ${basename(arbre)} ; ${REFAIRE}`;
  if (lien.application !== empreinteDe(application)) return `l'APK et l'arbre ne viennent pas du même build : ${basename(application)} ; ${REFAIRE}`;
  return undefined;
}
