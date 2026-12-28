/**
 * Ticket 072 : « up to » ou « jusqu'à » dans la phrase qui dit « continu » ne garantit rien, courant annoncé.
 * « Max. Continuous Current » est le courant continu nominal : continu (chef de projet, 2026-12-28).
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

type PieceEsc = PieceCatalogueDe<'esc'> | PieceCatalogueDe<'fc'>;
const { pieces, pieceParId } = chargerCatalogue();
const AVEC_CONTINU = pieces.filter(
  (p): p is PieceEsc => (p.categorie === 'esc' || p.categorie === 'fc') && p.caracteristiques.courant_continu_a !== undefined,
);

const ditContinu = (phrase: string) => /continu|constant/i.test(phrase);
const ditJusqua = (phrase: string) => /\bup to\b|jusqu/i.test(phrase);
const prouveContinu = (phrase: string) => ditContinu(phrase) && !ditJusqua(phrase);

it.each([
  ['Max. Continuous Current: 60A', true],
  ['Maximum continuous working current: 65A', true],
  ['Constant: 55 Amps', true],
  ['continuous current of up to 20A per channel', false],
  ['Courant continu jusqu’à 20 A par moteur', false],
  ['Max. Current: 60A', false],
  ['Maximum current: 40A', false],
])('« %s » : continu prouvé, %s', (phrase, attendu) => {
  expect(prouveContinu(phrase)).toBe(attendu);
});

it.each([
  ['esc-iflight-blitz-e55r-4-en-1', 55],
  ['esc-iflight-borg-60-4-en-1', 60],
  ['esc-iflight-borg-60rs-4-en-1', 60],
  ['esc-iflight-borg-mini-60-v2-4-en-1', 60],
  ['esc-iflight-borg-60r-4-en-1', 60],
])('%s, « Max. Continuous Current: %iA » : continu, « ok » pour un moteur à 35,08 A', (id, courant_continu_a) => {
  const { caracteristiques, source } = pieceParId(id)!;
  expect(caracteristiques).toMatchObject({ courant_continu_a });
  expect(caracteristiques).not.toHaveProperty('courant_annonce_a');
  expect(source.reserves ?? []).not.toContain('courant_esc_ambigu');
  const lignes = ['moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'batterie-tattu-r-line-v6-6s-1300-160c-st', id]
    .map((i) => pieceParId(i)!)
    .map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
  expect(controlerEsc({ id: 'b', nom: '072', lignes } as BuildResolu).niveau).toBe('ok');
});

const citations = (remarque = '') => [...remarque.matchAll(/«([^»]+)»/g)].map(([, phrase]) => phrase);

it('aucun courant continu saisi si la remarque cite une phrase « continu » avec « up to » ou « jusqu’à »', () => {
  const fautives = AVEC_CONTINU.filter((p) => citations(p.source.remarque).some((c) => ditContinu(c) && ditJusqua(c)));
  expect(fautives.map((p) => p.id)).toEqual([]);
});

it('courant continu dont la remarque cite des ampères : une citation dit « continu », sans « up to », avec ce chiffre', () => {
  const enAmperes = AVEC_CONTINU.map((p) => ({
    id: p.id,
    courant: p.caracteristiques.courant_continu_a,
    phrases: citations(p.source.remarque).filter((c) => /\d\s?A(?![a-z])/i.test(c)),
  })).filter(({ phrases }) => phrases.length > 0);
  expect(enAmperes.map(({ id }) => id)).toEqual(expect.arrayContaining(['fc-happymodel-x12-elrs', 'fc-darwinfpv-f435-15a-elrs']));
  const sansPreuve = enAmperes.filter(
    ({ courant, phrases }) => !phrases.some((c) => prouveContinu(c) && new RegExp(`\\b${courant}\\s?A`, 'i').test(c)),
  );
  expect(sansPreuve).toEqual([]);
});
