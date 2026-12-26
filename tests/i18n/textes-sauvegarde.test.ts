/**
 * @jest-environment node
 *
 * Textes de l'export (ticket 031c) : mot pour mot ceux de la maquette 031 à 033 (§7.3) et de la fiche 011.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const tableau = (chemin: string) =>
  [...readFileSync(`${process.cwd()}/${chemin}`, 'utf8').matchAll(/^\| `(sauvegarde\.[\w.]+)` \| [^|]+ \| ([^|]+?) \|\r?$/gm)].map(
    ([, cle, texte]) => [cle, texte] as const,
  );
/** La maquette, plus récente, l'emporte ; `pieces_build` est corrigé dans la fiche 031. */
const VALIDES = new Map([...tableau('docs/tickets/011-format-sauvegarde.md'), ...tableau('docs/design/maquettes-031-033.md')]);
VALIDES.set(
  'sauvegarde.manque.pieces_build',
  /`sauvegarde\.manque\.pieces_build` remplace celui de la fiche 011 : « (.+) »/.exec(
    readFileSync(`${process.cwd()}/docs/tickets/031-exporter-importer.md`, 'utf8'),
  )![1],
);
/** Proposés par le développeur : le PO doit les relire (fiche 031c). */
const A_RELIRE = ['sauvegarde.deja_en_cours', 'sauvegarde.export.repartage_impossible'];

function aplatir(noeud: object, prefixe: string): [string, string][] {
  return Object.entries(noeud).flatMap(([cle, valeur]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur] as [string, string]] : aplatir(valeur, `${prefixe}.${cle}`),
  );
}
const { autres_one, autres_other } = fr.sauvegarde.manque;
const textes = aplatir(fr.sauvegarde, 'sauvegarde').filter(
  ([cle]) => !/\.(refus\.\w+|export\.trop_gros|manque\.autres_\w+)$/.test(cle) && !A_RELIRE.includes(cle),
);

it.each(textes)('%s', (cle, texte) => expect(texte.replace(/\{\{(\w+)\}\}/g, '{$1}')).toBe(VALIDES.get(cle)));

it('sauvegarde.manque.autres : singulier et pluriel', () => {
  expect(`${autres_one} / ${autres_other}`.replaceAll('{{count, number}}', '{n}')).toBe(VALIDES.get('sauvegarde.manque.autres'));
});
