/**
 * @jest-environment node
 *
 * Textes des builds (015) : mot pour mot ceux de `docs/design/maquettes-013-015.md`, §5.3.
 */
import fr from '@/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Arrive avec le 016. */
const PAS_ENCORE = ['build.resultats'];

const ROLES = ['chassis', 'moteur', 'helice', 'fc', 'esc', 'batterie', 'camera', 'vtx', 'recepteur'];
/** Dans « Choisir le châssis / les moteurs… », le début et la fin de la phrase ne sont écrits qu'une fois. */
const PHRASES: Record<string, [string, string]> = {
  'build.choix.titre.*': ['Choisir ', ''],
  'build.choix.retirer.*': ['Retirer ', ' de ce build'],
};
const DOUBLON = /^`build\.doublon\.esc`/;

function textesDeLaMaquette(): Record<string, string> {
  const maquettes = readFileSync('docs/design/maquettes-013-015.md', 'utf8');
  const section = maquettes.slice(maquettes.indexOf('### 5.3 '), maquettes.indexOf('### 5.4 '));
  const paires = [...section.matchAll(/^\| (`.*?) \| (.*) \|\r?$/gm)].flatMap(([, cles, texte]): [string, string][] => {
    const textes = texte.split(' / ');
    const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
    const [premiere] = noms;
    if (premiere === 'build.retire.*') return []; // décrit par rapport à `build.remplace.*` : contrôlé plus bas
    if (premiere.endsWith('.*')) {
      const base = premiere.slice(0, -1);
      const [debut, fin] = PHRASES[premiere] ?? ['', ''];
      const noyaux = textes.map((t) => (t.startsWith(debut) ? t.slice(debut.length) : t)).map((t) => (fin && t.endsWith(fin) ? t.slice(0, -fin.length) : t));
      return noyaux.map((noyau, i) => [base + [...ROLES, 'divers'][i], debut + noyau + fin]);
    }
    if (DOUBLON.test(cles)) {
      const [, debut, dernier, suite] = /^(.*déjà )un ESC \/ un VTX \/ un récepteur \/ (une caméra)(\..*)$/.exec(texte)!;
      return ['un ESC', 'un VTX', 'un récepteur', dernier].map((quoi, i) => [
        `build.doublon.${['esc', 'vtx', 'recepteur', 'camera'][i]}`,
        debut + quoi + suite,
      ]);
    }
    const base = premiere.slice(0, premiere.lastIndexOf('.'));
    return noms.map((nom, i) => [nom.startsWith('.') ? base + nom : nom, noms.length > 1 ? textes[i] : texte]);
  });
  return Object.fromEntries(paires);
}

const aplatir = (noeud: object, prefixe: string): [string, string][] =>
  Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string' ? [[`${prefixe}.${cle}`, valeur]] : aplatir(valeur, `${prefixe}.${cle}`),
  );

it('bloc « build » de fr.json = tableau du PO, moins ce qui arrive avec le 016', () => {
  const { retire, ...textes } = fr.build;
  expect(retire).toBeDefined();
  const attendus = textesDeLaMaquette();
  for (const cle of PAS_ENCORE) {
    expect(attendus).toHaveProperty([cle]);
    delete attendus[cle];
  }
  const livres = aplatir(textes, 'build').map(([cle, texte]) => [cle, texte.replace(/\{\{(\w+)\}\}/g, '{$1}')]);
  expect(Object.fromEntries(livres)).toEqual(attendus);
});

it('« retiré » s’accorde comme « remplacé », pour les 9 rôles', () => {
  const { divers, ...roles } = fr.build.retire;
  expect(divers).toBe('Divers retiré');
  expect(roles).toEqual(
    Object.fromEntries(Object.entries(fr.build.remplace).map(([role, texte]) => [role, texte.replace('remplacé', 'retiré')])),
  );
});
