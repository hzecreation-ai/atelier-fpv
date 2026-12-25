/** Contrôles communs à l'export et à l'import : ce que l'un écrit, l'autre l'accepte. */
import type { LigneBrute, NomTable } from '@/donnees/depots/sauvegarde';

import { RENVOIS, SCHEMAS_LIGNES, UNICITES } from './format';

/** Nos données n'ont qu'une dizaine de niveaux ; au-delà, un fichier piégé viserait la pile d'appels. */
const PROFONDEUR_MAX = 30;

/**
 * Vrai si la valeur ne contient ni clé `__proto__`, ni nombre infini (`1e999` se lit `Infinity`,
 * et se réécrit `null`), ni imbrication démesurée.
 */
export function estJsonSain(valeur: unknown, profondeur = 0): boolean {
  if (typeof valeur === 'number') return Number.isFinite(valeur);
  if (typeof valeur !== 'object' || valeur === null) return true;
  if (profondeur >= PROFONDEUR_MAX || Object.hasOwn(valeur, '__proto__')) return false;
  return Object.values(valeur).every((v) => estJsonSain(v, profondeur + 1));
}

/** Position du guillemet fermant de la chaîne qui commence en `debut`. */
function finDeChaine(texte: string, debut: number): number {
  let fin = debut;
  let echappe: boolean;
  do {
    fin = texte.indexOf('"', fin + 1);
    let barres = 0;
    while (texte[fin - 1 - barres] === '\\') barres += 1;
    echappe = barres % 2 === 1;
  } while (echappe);
  return fin;
}

/**
 * Vrai si un objet porte deux fois la même clé : `JSON.parse` garderait la dernière sans rien dire.
 * `texte` doit être du JSON valide.
 */
export function aCleEnDouble(texte: string): boolean {
  const cles: (Set<string> | null)[] = [];
  for (let i = 0; i < texte.length; i += 1) {
    const caractere = texte[i];
    if (caractere === '{') cles.push(new Set());
    else if (caractere === '[') cles.push(null);
    else if (caractere === '}' || caractere === ']') cles.pop();
    else if (caractere === '"') {
      const debut = i;
      i = finDeChaine(texte, debut);
      let suivant = i + 1;
      while (' \t\r\n'.includes(texte[suivant] ?? 'fin')) suivant += 1;
      // Dans du JSON valide, une chaîne suivie de « : » est toujours une clé.
      if (texte[suivant] !== ':') continue;
      const cle = JSON.parse(texte.slice(debut, i + 1)) as string;
      const deja = cles.at(-1);
      if (deja?.has(cle)) return true;
      deja?.add(cle);
    }
  }
  return false;
}

/**
 * Contrôle les lignes une à une, **dans l'ordre des tables** (parents d'abord).
 * Rend le champ fautif, ou `null` si la ligne est valable ; elle est alors retenue pour
 * contrôler les renvois et l'unicité des suivantes.
 */
export function creerControle() {
  const ids = new Map<NomTable, Set<string>>();
  const vues = new Set<string>();

  return function controler(table: NomTable, brute: unknown): string | null {
    const lecture = SCHEMAS_LIGNES[table].safeParse(brute);
    if (!lecture.success) {
      // Sans chemin : ligne qui n'est pas un objet, ou champ inconnu (son nom vient du fichier, on ne l'affiche pas).
      return String(lecture.error.issues[0].path[0] ?? '?');
    }
    const ligne = brute as LigneBrute;

    for (const { colonne, cible, perso } of RENVOIS[table] ?? []) {
      const renvoi = ligne[colonne];
      if (renvoi === null || (perso && ligne.ref_type !== 'perso')) continue;
      if (!ids.get(cible)?.has(renvoi as string)) return colonne;
    }

    const cles: string[] = [];
    for (const { colonnes, saufDivers } of [{ colonnes: ['id'], saufDivers: undefined }, ...(UNICITES[table] ?? [])]) {
      if (!Object.hasOwn(ligne, colonnes[0]) || (saufDivers && ligne.role === 'divers')) continue;
      const cle = JSON.stringify([table, ...colonnes, ...colonnes.map((c) => ligne[c])]);
      if (vues.has(cle)) return colonnes[colonnes.length - 1];
      cles.push(cle);
    }

    cles.forEach((cle) => vues.add(cle));
    if (!ids.has(table)) ids.set(table, new Set());
    ids.get(table)?.add(ligne.id as string);
    return null;
  };
}
