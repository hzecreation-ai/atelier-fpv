/**
 * @jest-environment node
 *
 * Textes d'écran des batteries (024a), mot pour mot : `docs/design/maquettes-024-028.md` §8.3 et
 * `docs/design/identite.md` §8. Les textes de sécurité sont comparés aux besoins par `outillage/textes-batteries.test.ts`.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Textes d'une clé, dans l'ordre des documents ; « `.x` » suit la première clé de sa ligne. */
function textesDuPo(fichier: string, debut: string): Record<string, string[]> {
  const document = readFileSync(fichier, 'utf8');
  const lignes = [...document.slice(document.indexOf(debut)).matchAll(/^\| (`bat\.[^|]*) \| [^|]* \| (.*) \|\r?$/gm)];
  return Object.fromEntries(
    lignes.flatMap(([, cles, texte]) => {
      const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
      const textes = texte.split(' / ');
      if (noms.length === 1) return [[noms[0], textes]];
      return noms.map((nom, i) => {
        const suffixes = nom.split('.').length - 1;
        const base = noms[0].split('.').slice(0, -suffixes).join('.');
        return [nom.startsWith('.') ? base + nom : nom, [textes[i]]];
      });
    }),
  );
}

const attendus = {
  ...textesDuPo('docs/design/identite.md', '\n## 8. '),
  ...textesDuPo('docs/design/maquettes-024-028.md', '\n### 8.3 '),
};

const aplatir = (noeud: object, prefixe: string): [string, string][] =>
  Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur]] : aplatir(valeur, `${prefixe}.${cle}`),
  );

const { titre, vide, erreur, tri, cycles_one, cycles_other, chargee_aujourdhui, chargee_sans_date } = fr.bat.liste;
const livres = [
  ...aplatir(fr.bat.ajout, 'bat.ajout'),
  ...aplatir(fr.bat.chimie, 'bat.chimie'),
  ...aplatir(fr.bat.illisible, 'bat.illisible'),
  ...aplatir({ titre, vide, erreur, tri, cycles_one, cycles_other, chargee_aujourdhui, chargee_sans_date }, 'bat.liste'),
];

it.each(livres)('%s', (cle, texte) => {
  const [, base, forme] = /^(.*?)(_one|_other)?$/.exec(cle)!;
  const textes = attendus[base];
  expect(textes).toHaveLength(forme ? 2 : 1);
  expect(texte.replace(/\{\{(\w+)\}\}/g, '{$1}')).toBe(textes[forme === '_other' ? 1 : 0]);
});

it('ligne lue par le lecteur d’écran', () => {
  const [une, plusieurs] = attendus['bat.liste.ligne.a11y'];
  const lue = (texte: string) => texte.replace(/\{\{(\w+)\}\}/g, '{$1}');
  expect(lue(fr.bat.liste['ligne.a11y_one'])).toBe(une);
  expect(lue(fr.bat.liste['ligne.a11y_other'])).toBe(une.replace(/cycle$/, plusieurs.replace('… {n} ', '')));
});
