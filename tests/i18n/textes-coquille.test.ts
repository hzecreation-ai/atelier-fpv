/**
 * @jest-environment node
 *
 * Textes de la coquille : mot pour mot ceux du tableau du ticket 012, et ceux de
 * docs/design/identite.md §8 pour les textes déjà validés qui sont repris.
 */
import { i18n } from '@/i18n';

import { enEspacesSimples } from '../jeux/textes';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const lire = (chemin: string) => readFileSync(`${process.cwd()}/${chemin}`, 'utf8');
const texte = (cle: string) => enEspacesSimples(i18n.t(cle as never) as unknown as string);

const TICKET = [...lire('docs/tickets/012-coquille.md').matchAll(/^\| `([\w.]+)` \| [^|]+ \| ([^|]+) \| (?:nouveau|existe) \|\r?$/gm)];
const IDENTITE = new Map(
  [...lire('docs/design/identite.md').matchAll(/^\| `([\w.]+)` \| [^|]+ \| ([^|]+) \|\r?$/gm)].map(([, cle, t]) => [cle, t]),
);

it('le tableau du ticket est lu en entier', () => expect(TICKET).toHaveLength(21));

it.each(TICKET.map(([, cle, attendu]) => [cle, attendu]))('%s', (cle, attendu) => {
  expect(texte(cle)).toBe(attendu);
});

it.each([
  'commun.fermer',
  'cal.lien.origine',
  'cal.niveau.rouge',
  'cal.niveau.orange',
  'cal.niveau.non_verifie',
  'cal.niveau.ok',
  'bat.fiche.tension_repos',
  'bat.fiche.tension_repos.unite',
  'bat.fiche.tension_repos.erreur',
])('%s : repris de l’identité visuelle', (cle) => {
  expect(texte(cle)).toBe(IDENTITE.get(cle));
});

it('bat.liste.chargee_depuis : singulier et pluriel de l’identité visuelle', () => {
  const formes = [1, 2].map((jours) => i18n.t('bat.liste.chargee_depuis', { count: jours, jours: '{jours}' }));
  expect(enEspacesSimples(formes.join(' / '))).toBe(IDENTITE.get('bat.liste.chargee_depuis'));
});
