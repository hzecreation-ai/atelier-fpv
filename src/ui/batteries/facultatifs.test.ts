import { controlerFacultatifs, SAISIE_VIDE } from './facultatifs';

const duree = (minutes: string, secondes: string) => controlerFacultatifs({ ...SAISIE_VIDE, minutes, secondes });
const tension = (texte: string) => controlerFacultatifs({ ...SAISIE_VIDE, tension: texte });

it('rien de tapé : rien à garder, aucune erreur', () => {
  expect(controlerFacultatifs(SAISIE_VIDE)).toEqual({ details: { duree_vol_s: null, tension_repos_mv_par_element: null }, erreurs: {} });
});

it.each([
  ['4', '30', 270], ['4', '', 240], ['', '45', 45], ['0', '59', 59], ['120', '0', 7200],
])('durée « %s » min « %s » s : %i s', (minutes, secondes, attendu) => {
  expect(duree(minutes, secondes)).toMatchObject({ details: { duree_vol_s: attendu }, erreurs: {} });
});

it.each([['0', '0'], ['4', '60'], ['4,5', ''], ['-1', ''], ['abc', '10'], ['', '1e3']])('durée « %s » min « %s » s : refusée', (minutes, secondes) => {
  const { details, erreurs } = duree(minutes, secondes);
  expect(erreurs).toEqual({ duree: 'bat.fiche.duree.erreur' });
  expect(details).not.toHaveProperty('duree_vol_s');
});

it('durée absurde : refusée avant la base', () => {
  expect(duree('9'.repeat(20), '').erreurs.duree).toBe('perso.valeur.hors_limites');
});

it.each([['4,5', 4500], ['3.2', 3200], ['3,785', 3785]])('tension « %s » : %i mV', (texte, attendu) => {
  expect(tension(texte)).toMatchObject({ details: { tension_repos_mv_par_element: attendu }, erreurs: {} });
});

it.each([
  ['4,6', 'bat.fiche.tension_repos.erreur'],
  ['4,5001', 'bat.fiche.tension_repos.erreur'],
  ['25,2', 'bat.fiche.tension_repos.erreur'],
  ['0', 'perso.valeur.invalide'],
  ['0,0001', 'perso.valeur.invalide'],
  ['x', 'perso.valeur.invalide'],
])('tension « %s » : refusée, jamais convertie', (texte, erreur) => {
  const { details, erreurs } = tension(texte);
  expect(erreurs).toEqual({ tension: erreur });
  expect(details).not.toHaveProperty('tension_repos_mv_par_element');
});
