import { controler, estCommencee, saisieDeDepart, type Saisie } from './mesure';

const MAINTENANT = new Date(2026, 11, 20, 18, 30);
const saisir = (changement: Partial<Saisie>, s = 6): Saisie => ({ ...saisieDeDepart(s, MAINTENANT), ...changement });
const total = (texte: string) => controler(saisir({ total: texte }), MAINTENANT);
const elements = (...textes: string[]) => controler(saisir({ mode: 'par_element', elements: textes }), MAINTENANT);

it('au départ : total, date du jour, un champ vide par élément', () => {
  expect(saisieDeDepart(4, MAINTENANT)).toEqual({ mode: 'total', total: '', elements: ['', '', '', ''], jour: '2026-12-20' });
});

it('virgule ou point : même valeur', () => {
  expect(total('3,4').mesure).toMatchObject({ total_mohm: 3.4, elements_mohm: null });
  expect(total('3.4')).toEqual(total('3,4'));
});

it.each(['', ' ', '0', '0,0', '-3', 'abc', '3,4,5'])('« %s » refusé', (texte) => {
  expect(total(texte)).toMatchObject({ erreurs: ['perso.valeur.invalide'] });
  expect(total(texte).mesure).toBeUndefined();
});

it('hors des limites d’enregistrement', () => {
  expect(total('0,0001').erreurs).toEqual(['perso.valeur.hors_limites']);
  expect(total('1000001').erreurs).toEqual(['perso.valeur.hors_limites']);
});

it('par élément : total arrondi, et détail gardé', () => {
  expect(elements('3,8', '3.7', '3,9', '3,8', '4,1', '3,8')).toMatchObject({
    somme: 23.1,
    mesure: { total_mohm: 23.1, elements_mohm: [3.8, 3.7, 3.9, 3.8, 4.1, 3.8] },
  });
});

it('un élément manque : pas de total partiel, erreur sous ce champ seulement', () => {
  const { somme, mesure, erreurs } = elements('3,8', '', '3,9');
  expect([somme, mesure]).toEqual([undefined, undefined]);
  expect(erreurs).toEqual([undefined, 'perso.valeur.invalide', undefined]);
});

it('éléments presque nuls : jamais un total de 0', () => {
  const { somme, mesure, erreurs } = elements('0,01', '0,01');
  expect([somme, mesure]).toEqual([undefined, undefined]);
  expect(erreurs).toEqual(['perso.valeur.hors_limites', 'perso.valeur.hors_limites']);
});

it('hier accepté, demain refusé', () => {
  expect(controler(saisir({ total: '20', jour: '2026-12-19' }), MAINTENANT).mesure).toBeDefined();
  const demain = controler(saisir({ total: '20', jour: '2026-12-21' }), MAINTENANT);
  expect([demain.mesure, demain.erreurJour]).toEqual([undefined, 'bat.ri.date_future']);
});

it('seule une valeur tapée est une saisie à perdre', () => {
  expect(estCommencee(saisir({ jour: '2026-12-01', mode: 'par_element' }))).toBe(false);
  expect(estCommencee(saisir({ total: '2' }))).toBe(true);
  expect(estCommencee(saisir({ elements: ['', '3'] }))).toBe(true);
});
