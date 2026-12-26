/**
 * @jest-environment node
 *
 * Textes des quads (020, 022) : mot pour mot ceux du PO, `docs/design/maquettes-020-022-029.md`, §7.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Textes d'une clé ; « `.x` » remplace la fin de la première clé de sa ligne. */
function textesDuPo(): Record<string, string[]> {
  const document = readFileSync('docs/design/maquettes-020-022-029.md', 'utf8');
  return Object.fromEntries(
    [...document.matchAll(/^\| (`quad\.[^|]*) \| [^|]* \| (.*) \|\r?$/gm)].flatMap(([, cles, texte]) => {
      const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
      const textes = texte.split(' / ');
      const base = noms[0].slice(0, noms[0].lastIndexOf('.'));
      return noms.map((nom, i) => [nom.startsWith('.') ? base + nom : nom, noms.length === 1 ? textes : [textes[i]]]);
    }),
  );
}

const aplatir = (noeud: object, prefixe: string): [string, string][] =>
  Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur]] : aplatir(valeur, `${prefixe}.${cle}`),
  );

const attendus = textesDuPo();
/** Phrase que le 022 ajoute ; le tableau la donne à côté de la clé. */
const SUITE_ILLISIBLES = ['Remplace-la pour les retrouver.', 'Remplace-les pour les retrouver.'];
attendus['quad.pieces.illisibles.aide'] = attendus['quad.pieces.illisibles.aide'].map((texte, i) => `${texte} ${SUITE_ILLISIBLES[i]}`);
/** Clés en `.*` : une phrase par rôle, dans l'ordre du tableau. */
const ROLES = ['chassis', 'moteur', 'helice', 'fc', 'esc', 'batterie', 'camera', 'vtx', 'recepteur', 'divers'];
for (const [cle, verbe] of [['remplacer', 'Remplacer '], ['pose', '']]) {
  const [premier, ...suite] = attendus[`quad.${cle}.*`];
  ROLES.forEach((role, i) => (attendus[`quad.${cle}.${role}`] = [i === 0 ? premier : verbe + suite[i - 1]]));
}
/** Écrit sur la planche (« Pièces particulières »), absent du tableau. */
attendus['quad.remplacer.court'] = ['Remplacer'];

it.each(aplatir(fr.quad, 'quad'))('%s', (cle, texte) => {
  const [, base, forme] = /^(.*?)(_one|_other)?$/.exec(cle)!;
  const textes = attendus[base];
  expect(textes).toHaveLength(forme ? 2 : 1);
  expect(texte.replace(/\{\{(\w+)[^}]*\}\}/g, '{$1}').replace('{count}', '{n}')).toBe(textes[forme === '_other' ? 1 : 0]);
});
