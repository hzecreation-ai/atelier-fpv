import type { EtatBatterie } from '../modele/batterie';
import { debutPropose, numeroterSerie, verifierNumero } from './numeros';

describe('numeroterSerie', () => {
  it.each<[string, string, number, string[], string[]]>([
    ['aucune batterie', 'B-', 2, [], ['B-01', 'B-02']],
    ['suite après le plus grand, sans combler les trous', 'B-', 2, ['B-01', 'B-07', 'B-03'], ['B-08', 'B-09']],
    ['garde le nombre de chiffres', 'B-', 1, ['B-012'], ['B-013']],
    ['passage à un chiffre de plus', 'B-', 2, ['B-98'], ['B-99', 'B-100']],
    ['autre forme ignorée', 'B-', 1, ['C-09', 'B-9a', 'Bleue', 'B-'], ['B-01']],
    ['majuscules et espaces ignorés', 'B-', 1, [' b-04 '], ['B-05']],
    ['préfixe finissant par un chiffre', '6S', 1, ['6S01', '6S02'], ['6S03']],
    ['sans préfixe', '', 2, ['7'], ['8', '9']],
    ['numéro de série très long ignoré', 'B-', 1, ['B-12345678901234567890'], ['B-01']],
    ['99 puis 100, trois chiffres ensuite', 'B-', 2, ['B-99', 'B-100'], ['B-101', 'B-102']],
    ['zéros en tête mélangés', 'B-', 1, ['B-1', 'B-007'], ['B-008']],
    ['numéro zéro', 'B-', 1, ['B-00'], ['B-01']],
    ['série vide', 'B-', 0, ['B-01'], []],
  ])('%s', (_cas, prefixe, nombre, existants, attendu) => {
    expect(numeroterSerie(prefixe, nombre, existants)).toEqual(attendu);
  });
});

describe('verifierNumero', () => {
  const b = (id: string, numero: string, etat: EtatBatterie = 'bonne') => ({ id, numero, etat });
  const parc = [b('1', 'B-01'), b('2', 'B-02', 'gonflee'), b('3', 'B-03', 'retiree'), b('4', 'Bleue')];

  it.each([
    ['numéro libre', 'B-04', null],
    ['champ vide', '', null],
    ['pris', 'B-01', { cle: 'bat.numero.deja_pris', valeurs: { numero: 'B-01', libre: 'B-04' } }],
    ['pris par une gonflée', 'B-02', { cle: 'bat.numero.deja_pris', valeurs: { numero: 'B-02', libre: 'B-04' } }],
    ['majuscules et espaces', ' b-01 ', { cle: 'bat.numero.deja_pris', valeurs: { numero: 'B-01', libre: 'B-04' } }],
    ['pris par une retirée', 'B-03', { cle: 'bat.numero.deja_pris_retiree', valeurs: { numero: 'B-03' } }],
    ['sans chiffre', 'bleue', { cle: 'bat.numero.deja_pris', valeurs: { numero: 'Bleue', libre: 'Bleue 2' } }],
  ])('%s', (_cas, saisie, attendu) => {
    expect(verifierNumero(saisie, parc)).toEqual(attendu);
  });

  it('une batterie modifiée n’est pas son propre doublon', () => {
    expect(verifierNumero('B-01', parc, '1')).toBeNull();
  });

  it('pris à la fois par une retirée et une active : alerte de doublon actif', () => {
    const alerte = verifierNumero('B-03', [...parc, b('5', 'B-03')]);
    expect(alerte?.cle).toBe('bat.numero.deja_pris');
  });

  it('propose le premier trou', () => {
    expect(verifierNumero('B-03', [b('1', 'B-01'), b('3', 'B-03')])?.valeurs).toEqual({
      numero: 'B-03',
      libre: 'B-02',
    });
  });

  it.each([
    ['de 99 à 100', 'B-99', Array.from({ length: 99 }, (_, i) => `B-${String(i + 1).padStart(2, '0')}`), 'B-100'],
    ['garde les zéros en tête', 'B-001', ['B-001', 'B-002'], 'B-003'],
    ['« Bleue 2 » déjà prise', 'Bleue', ['Bleue', 'Bleue 2'], 'Bleue 3'],
  ])('numéro libre : %s', (_cas, saisie, numeros, libre) => {
    const alerte = verifierNumero(saisie, numeros.map((numero, i) => b(`${i}`, numero)));
    expect(alerte?.valeurs).toMatchObject({ libre });
  });
});

describe('debutPropose', () => {
  it.each([
    ['aucune batterie', [], 'B-'],
    ['celui de la dernière ajoutée, pas du plus grand numéro', ['B-07', 'Lipo 6S-02'], 'Lipo 6S-'],
    ['numéro sans rang', ['C-01', 'Bleue'], 'B-'],
    ['numéro fait de chiffres seulement', ['12'], ''],
  ])('%s', (_cas, numeros, debut) => {
    const batteries = numeros.map((numero, i) => ({ numero, cree_le: `2026-01-0${i + 1}T00:00:00.000Z` }));
    expect(debutPropose(batteries)).toBe(debut);
    expect(debutPropose([...batteries].reverse())).toBe(debut);
  });

  it('état illisible : son numéro est pris comme les autres', () => {
    expect(verifierNumero('B-01', [{ id: '1', numero: 'B-01', etat: null }])?.cle).toBe('bat.numero.deja_pris');
  });
});
