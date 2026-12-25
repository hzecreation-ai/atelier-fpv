/**
 * @jest-environment node
 *
 * Textes des réserves du catalogue : ceux du PO, repris mot pour mot de `docs/design/maquettes-013-015.md` §8.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Tableau « Clé | Texte exact » ; une ligne à deux clés porte deux textes séparés par « / ». */
function textesDuPo(): Record<string, string> {
  const maquettes = readFileSync('docs/design/maquettes-013-015.md', 'utf8');
  const lignes = maquettes.slice(maquettes.indexOf('\n## 8. ')).split(/\r?\n/);
  const paires = lignes.flatMap((ligne) => {
    const [, cles, texte] = /^\| (`[a-z].*?) \| (.*) \|$/.exec(ligne) ?? [];
    if (!cles || !texte) return [];
    const codes = [...cles.matchAll(/`(\w+)`/g)].map((m) => m[1] ?? '');
    const textes = codes.length > 1 ? texte.split(' / ') : [texte];
    return codes.map((code, i) => [code, textes[i] ?? ''] as const);
  });
  return Object.fromEntries(paires);
}

describe('textes des réserves du catalogue', () => {
  it('sont mot pour mot ceux du PO (maquettes 013-015, §8)', () => {
    expect(fr.cat.reserve).toEqual(textesDuPo());
  });
});
