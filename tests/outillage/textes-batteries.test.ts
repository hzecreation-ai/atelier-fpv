/**
 * @jest-environment node
 *
 * Textes de sécurité des batteries : `fr.json` doit reprendre mot pour mot le tableau de
 * `docs/besoins.md` §6.6 (relu par le product-owner). Un texte change donc aux deux endroits.
 */
import fr from '../../src/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

function aplatir(noeud: object, prefixe: string): [string, string][] {
  return Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string'
      ? [[`${prefixe}.${cle}`, valeur] as [string, string]]
      : aplatir(valeur, `${prefixe}.${cle}`),
  );
}

it('bloc « bat » de fr.json = tableau §6.6 des besoins', () => {
  const besoins = readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8');
  const section = besoins.slice(besoins.indexOf('### 6.6'));
  const tableau = [...section.matchAll(/^\| `(bat\.[^`]+)` \| [^|]* \| ([^|]*) \|\r?$/gm)].map(
    ([, cle, texte]) => [cle, texte.replace(/\{(\w+)\}/g, '{{$1}}')],
  );
  expect(tableau).toHaveLength(24);
  expect(Object.fromEntries(aplatir(fr.bat, 'bat'))).toEqual(Object.fromEntries(tableau));
});
