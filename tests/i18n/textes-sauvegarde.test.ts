/**
 * @jest-environment node
 *
 * Textes de l'export et de l'import (031c, 031d) : mot pour mot ceux de la maquette 031 à 033 (§7.3) et des fiches
 * 011, 031c et 031d. Singulier et pluriel, ou deux clés sur une ligne : séparés par « / », comme dans les tableaux.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const LIGNE = /^\| `(sauvegarde\.[\w.]+)`((?: \/ `\.\w+`)*) \| [^|]+ \| ([^|]+?) \|\r?$/gm;
const tableau = (chemin: string) =>
  [...readFileSync(`${process.cwd()}/${chemin}`, 'utf8').matchAll(LIGNE)].flatMap(([, cle, suite, texte]) => {
    const autres = [...suite.matchAll(/`(\.\w+)`/g)].map(([, fin]) => cle.replace(/\.\w+$/, fin));
    const textes = autres.length > 0 ? texte.split(' / ') : [texte];
    return [cle, ...autres].map((c, i) => [c, textes[i]] as const);
  });
/** La maquette, plus récente, l'emporte ; `pieces_build` est corrigé dans la fiche 031. */
const VALIDES = new Map([
  ...tableau('docs/tickets/011-format-sauvegarde.md'),
  ...tableau('docs/design/maquettes-031-033.md'),
  ...tableau('docs/tickets/031c-ecran-sauvegarde.md'),
  ...tableau('docs/tickets/031d-ecran-import.md'),
]);
VALIDES.set(
  'sauvegarde.manque.pieces_build',
  /`sauvegarde\.manque\.pieces_build` remplace celui de la fiche 011 : « (.+) »/.exec(
    readFileSync(`${process.cwd()}/docs/tickets/031-exporter-importer.md`, 'utf8'),
  )![1],
);

function aplatir(noeud: object, prefixe: string): [string, string][] {
  return Object.entries(noeud).flatMap(([cle, valeur]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur] as [string, string]] : aplatir(valeur, `${prefixe}.${cle}`),
  );
}
const tous = aplatir(fr.sauvegarde, 'sauvegarde').filter(([cle]) => !/\.(refus\.\w+|export\.trop_gros)$/.test(cle));
const pluriels = new Map(tous.filter(([cle]) => cle.endsWith('_other')));
const textes = tous
  .filter(([cle]) => !cle.endsWith('_other'))
  .map(([cle, texte]) =>
    cle.endsWith('_one') ? [cle.slice(0, -4), `${texte} / ${pluriels.get(cle.replace(/_one$/, '_other'))}`] : [cle, texte],
  );

it.each(textes)('%s', (cle, texte) =>
  expect(texte.replaceAll('{{count, number}}', '{n}').replace(/\{\{(\w+)\}\}/g, '{$1}')).toBe(VALIDES.get(cle)),
);
