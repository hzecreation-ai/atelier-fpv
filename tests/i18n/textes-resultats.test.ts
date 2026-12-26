/**
 * @jest-environment node
 *
 * Textes des résultats (016) : mot pour mot ceux du PO, `docs/design/maquettes-016-018.md` §6.3 et `identite.md` §8.
 */
import fr from '@/i18n/fr.json';
import { i18n } from '@/i18n';

import { enEspacesSimples } from '../jeux/textes';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

/** Tableaux « clé | où | texte » ; plusieurs clés sur une ligne portent autant de textes séparés par « / ». */
function textesDuPo(): Record<string, string> {
  const fichiers = ['identite.md', 'maquettes-016-018.md'].map((nom) => readFileSync(`docs/design/${nom}`, 'utf8')).join('\n');
  const paires = [...fichiers.matchAll(/^\| (`[a-z].*?) \| [^|]* \| (.*?) \|\r?$/gm)].flatMap(([, cles, texte]) => {
    const noms = [...cles.matchAll(/`([^`]+)`/g)].map(([, nom]) => nom);
    const [premier = ''] = noms;
    const bases = [premier.slice(0, premier.lastIndexOf('.')), premier.slice(0, premier.lastIndexOf('_'))];
    const base = premier.includes('_') && noms.some((nom) => nom.startsWith('_')) ? bases[1] : bases[0];
    return noms.map((nom, i) => [/^[._]/.test(nom) ? base + nom : nom, noms.length > 1 ? texte.split(' / ')[i] : texte] as const);
  });
  return Object.fromEntries(paires);
}

const CLES = [
  'cal.vide', 'cal.nav.pieces', 'cal.bouton.choisir_pieces', 'cal.resume_compo.poids', 'cal.origine.section',
  'cal.rapport.titre', 'cal.rapport.a11y', 'cal.poids.titre', 'cal.poids.detail', 'cal.prix.titre', 'cal.prix.aide',
  'cal.temps.titre', 'cal.temps.fourchette', 'cal.temps.a11y', 'cal.manquant.titre', 'cal.manquant.ligne', 'cal.manquant.ligne_nom',
  'cal.manquant.piece_introuvable', 'cal.style_vol.a11y',
  'cal.poussee.bouton_saisir', 'cal.poussee.lien_saisir', 'cal.poussee.lien_changer', 'cal.poussee.utiliser', 'cal.poussee.retirer',
  'cal.alertes.titre', 'cal.alertes.pas_bloquant', 'cal.alertes.remarque', 'cal.resume.orange', 'cal.sujet.esc', 'cal.sujet.kv',
  'cal.sujet.kv_inconnu', 'cal.sujet.camera',
  'cal.poussee.saisie_a_verifier_court', 'cal.poussee.saisie_rappel', 'cal.poussee.garder', 'cal.poussee.changer', 'cal.poussee.douteuse', 'cal.temps_vol.tableau_incertain',
];
const lire = (cle: string) =>
  cle.split('.').reduce<unknown>((noeud, partie) => (noeud as Record<string, unknown>)?.[partie], fr);
const sansFormat = (texte: unknown) => String(texte).replace(/\{\{(\w+)[^}]*\}\}/g, '{$1}');

it.each(CLES)('%s', (cle) => {
  const attendu = textesDuPo()[cle];
  expect(attendu).toBeTruthy();
  expect(sansFormat(lire(cle)).replace('{count}', '{n}')).toBe(attendu);
});

it('durées et pièces sans prix', () => {
  const { duree_min_s, duree_min, duree_s } = fr.cal.temps;
  expect([duree_min_s, duree_min, duree_s].map(sansFormat).join(' / ')).toBe('{min} min {s} / {min} min / {s} s');
  const { sans_prix_one, sans_prix_other } = fr.cal.prix;
  // Le tableau du PO ne répète pas le début de la phrase au pluriel.
  const [un, plusieurs] = textesDuPo()['cal.prix.sans_prix'].replace(/\{n\}/g, '{count}').split(' / ');
  expect(sansFormat(sans_prix_one)).toBe(un);
  expect(sansFormat(sans_prix_other)).toBe(`Prix incomplet : ${plusieurs}`);
  expect(enEspacesSimples(i18n.t('cal.prix.sans_prix', { count: 1 }))).toBe('Prix incomplet : 1 pièce sans prix');
});

it.each(['cal.resume.rouge', 'cal.resume.non_verifie', 'cal.resume.ok', 'cal.resume.en_attente', 'cal.resume.en_attente.aide'])('%s : singulier et pluriel', (cle) => {
  const formes = [1, 2].map((count) => String(i18n.t(cle as never, { count } as never)));
  expect(formes.join(' / ')).toBe(textesDuPo()[cle].split(' / ').map((forme, i) => forme.replace('{n}', String(i + 1))).join(' / '));
});

it('sujets des contrôles ajoutés par la fiche 004', () => {
  const fiche = readFileSync('docs/tickets/004-controles-compatibilite.md', 'utf8');
  const sujets = [...fiche.matchAll(/`cal\.sujet\.(\w+)` « ([^»]+) »/g)];
  expect(sujets).toHaveLength(5);
  for (const [, nom, texte] of sujets) expect(lire(`cal.sujet.${nom}`)).toBe(texte);
});

it('comparaison (018)', () => {
  const attendus = Object.entries(textesDuPo()).filter(([cle]) => /^build\.comparer(\.|$)/.test(cle));
  const livres = Object.entries(fr.build).filter(([cle]) => /^comparer(\.|$)/.test(cle));
  expect(attendus).toHaveLength(10);
  expect(Object.fromEntries(livres.map(([cle, texte]) => [`build.${cle}`, sansFormat(texte)]))).toEqual(Object.fromEntries(attendus));
});

it('« deux calculs » : aucun temps cité', () => {
  expect(fr.cal.temps_vol.tableau_incertain).not.toMatch(/repli_min|\bmin\b/);
});
