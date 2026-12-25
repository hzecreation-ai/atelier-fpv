/**
 * @jest-environment node
 *
 * Textes du catalogue (013) et de « Mes pièces » (014) : mot pour mot ceux de `docs/design/maquettes-013-015.md`,
 * §5.1 et §5.2.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Texte de la maquette qui arrive avec le choix d'une pièce (015). */
const PAS_ENCORE = ['cat.fiche.voir.a11y'];

/** Libellés des champs doubles, absents du tableau : proposés au 014, à valider par le PO. */
const PROPOSES = ['perso.champ.minimum', 'perso.champ.maximum', 'perso.champ.largeur', 'perso.champ.longueur'];

const CATEGORIES = ['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur'];

/** Clé → texte. Une ligne peut porter plusieurs clés (« `cat.a.x` / `.y` ») et autant de textes. */
function textesDeLaMaquette(debut: string, fin: string): Record<string, string> {
  const maquettes = readFileSync('docs/design/maquettes-013-015.md', 'utf8');
  const section = maquettes.slice(maquettes.indexOf(`### ${debut} `), maquettes.indexOf(`### ${fin} `));
  const paires = [...section.matchAll(/^\| (`.*?) \| (.*) \|\r?$/gm)].flatMap(([, cles, texte]) => {
    const textes = texte.split(' / ');
    if (cles.includes('cat.type.*')) return CATEGORIES.map((nom, i) => [`cat.type.${nom}`, textes[i]]);
    const pluriel = /^`(cat\.nombre|cat\.poids\.a11y|perso\.illisible|perso\.corriger\.effet)`/.exec(cles)?.[1];
    if (pluriel) return [[`${pluriel}_one`, textes[0]], [`${pluriel}_other`, textes[1]]];
    const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
    const base = noms[0].slice(0, noms[0].lastIndexOf('.'));
    return noms.map((nom, i) => {
      const complete = nom.startsWith('.') ? base + nom : nom;
      return [/^(cat|perso)\./.test(complete) ? complete : `cat.champ.${complete}`, noms.length > 1 ? textes[i] : texte];
    });
  });
  return Object.fromEntries(paires);
}

const aplatir = (noeud: object, prefixe: string): [string, string][] =>
  Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur]] : aplatir(valeur, `${prefixe}.${cle}`),
  );

const livrer = (textes: object, prefixe: string) =>
  aplatir(textes, prefixe).map(([cle, texte]) => [
    cle,
    texte.replace('{{count, number}}', '{n}').replace(/\{\{(\w+)\}\}/g, '{$1}'),
  ]);

it('bloc « cat » de fr.json = tableau du PO, moins ce qui arrive plus tard', () => {
  const { reserve, ...textes } = fr.cat; // réserves : textes-reserves.test.ts
  expect(reserve).toBeDefined();
  const livres = livrer(textes, 'cat');
  const attendus = textesDeLaMaquette('5.1', '5.2');
  for (const cle of PAS_ENCORE) {
    expect(attendus).toHaveProperty([cle]);
    delete attendus[cle];
  }
  expect(Object.fromEntries(livres)).toEqual(attendus);
});

it('bloc « perso » de fr.json = tableau du PO, plus les libellés proposés', () => {
  const livres = Object.fromEntries(livrer(fr.perso, 'perso'));
  for (const cle of PROPOSES) {
    expect(livres).toHaveProperty([cle]);
    delete livres[cle];
  }
  expect(livres).toEqual(textesDeLaMaquette('5.2', '5.3'));
});

it.each([
  ['commun.annuler', fr.commun.annuler],
  ['commun.ajouter', fr.commun.ajouter],
  ['commun.erreur_enregistrement', fr.commun.erreur_enregistrement],
  ['commun.donnee_manquante', fr.commun.donnee_manquante],
  ['commun.reessayer', fr.commun.reessayer],
])('%s : repris de l’identité visuelle', (cle, texte) => {
  const ligne = new RegExp(`^\\| \`${cle}\` \\| [^|]+ \\| ([^|]+) \\|\\r?$`, 'm');
  expect(ligne.exec(readFileSync('docs/design/identite.md', 'utf8'))?.[1]).toBe(texte);
});
