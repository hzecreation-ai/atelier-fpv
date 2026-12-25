/**
 * @jest-environment node
 *
 * Textes du catalogue (ticket 013) : mot pour mot ceux de `docs/design/maquettes-013-015.md` §5.1.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Textes de la maquette qui arrivent avec « Mes pièces » (014) et le choix d'une pièce (015). */
const PAS_ENCORE = [
  'cat.vide.texte',
  'cat.vide.texte_filtre',
  'cat.vide.texte_taille',
  'cat.vide.ajouter',
  'cat.liste.ajouter',
  'cat.fiche.source_perso',
  'cat.fiche.corriger',
  'cat.fiche.voir.a11y',
];
/** Lecture d'un poids à voix haute : « 33,1 grammes » (maquette §1), sans clé dans le tableau. */
const HORS_TABLEAU = ['cat.poids.a11y_one', 'cat.poids.a11y_other'];

const CATEGORIES = ['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur'];

/** Clé → texte. Une ligne peut porter plusieurs clés (« `cat.a.x` / `.y` ») et autant de textes. */
function textesDeLaMaquette(): Record<string, string> {
  const maquettes = readFileSync('docs/design/maquettes-013-015.md', 'utf8');
  const section = maquettes.slice(maquettes.indexOf('### 5.1 '), maquettes.indexOf('### 5.2 '));
  const paires = [...section.matchAll(/^\| (`.*?) \| (.*) \|\r?$/gm)].flatMap(([, cles, texte]) => {
    const textes = texte.split(' / ');
    if (cles.includes('cat.type.*')) return CATEGORIES.map((nom, i) => [`cat.type.${nom}`, textes[i]]);
    if (cles === '`cat.nombre`') return [['cat.nombre_one', textes[0]], ['cat.nombre_other', textes[1]]];
    const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
    const base = noms[0].slice(0, noms[0].lastIndexOf('.'));
    return noms.map((nom, i) => {
      const complete = nom.startsWith('.') ? base + nom : nom;
      return [complete.startsWith('cat.') ? complete : `cat.champ.${complete}`, noms.length > 1 ? textes[i] : texte];
    });
  });
  return Object.fromEntries(paires);
}

const aplatir = (noeud: object, prefixe: string): [string, string][] =>
  Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur]] : aplatir(valeur, `${prefixe}.${cle}`),
  );

it('bloc « cat » de fr.json = tableau du PO, moins ce qui arrive plus tard', () => {
  const { reserve, ...textes } = fr.cat; // réserves : textes-reserves.test.ts
  expect(reserve).toBeDefined();
  const livres = aplatir(textes, 'cat')
    .filter(([cle]) => !HORS_TABLEAU.includes(cle))
    .map(([cle, texte]) => [cle, texte.replace('{{count, number}}', '{n}').replace(/\{\{(\w+)\}\}/g, '{$1}')]);
  const attendus = textesDeLaMaquette();
  for (const cle of PAS_ENCORE) {
    expect(attendus).toHaveProperty([cle]);
    delete attendus[cle];
  }
  expect(Object.fromEntries(livres)).toEqual(attendus);
});

it.each([
  ['commun.donnee_manquante', fr.commun.donnee_manquante],
  ['commun.reessayer', fr.commun.reessayer],
])('%s : repris de l’identité visuelle', (cle, texte) => {
  const ligne = new RegExp(`^\\| \`${cle}\` \\| [^|]+ \\| ([^|]+) \\|\\r?$`, 'm');
  expect(ligne.exec(readFileSync('docs/design/identite.md', 'utf8'))?.[1]).toBe(texte);
});
