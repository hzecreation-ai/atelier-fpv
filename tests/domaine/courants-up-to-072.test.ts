/** Ticket 072 : « up to », « max » ou « jusqu'à » dans la phrase qui dit « continu » ne garantit rien, courant annoncé. */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

type PieceEsc = PieceCatalogueDe<'esc'> | PieceCatalogueDe<'fc'>;
const { pieces, pieceParId } = chargerCatalogue();
const esc = (id: string) => pieces.find((p): p is PieceEsc => p.id === id && (p.categorie === 'esc' || p.categorie === 'fc'))!;

/** Phrases citées dans la remarque qui disent « continu » avec une réserve. */
const reservees = (remarque = '') =>
  [...remarque.matchAll(/«([^»]+)»/g)].map(([, phrase]) => phrase).filter((p) => /continu|constant/i.test(p) && /\bup to\b|\bmax|jusqu/i.test(p));

const niveau = (idEsc: string) => {
  // Moteur à 35,08 A : 55 et 60 A continus suffiraient.
  const lignes = ['moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'batterie-tattu-r-line-v6-6s-1300-160c-st', idEsc]
    .map((id) => pieceParId(id)!)
    .map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
  return controlerEsc({ id: 'b', nom: '072', lignes } as BuildResolu).niveau;
};

it.each([
  ['esc-iflight-blitz-e55r-4-en-1', 55],
  ['esc-iflight-borg-60-4-en-1', 60],
  ['esc-iflight-borg-60rs-4-en-1', 60],
  ['esc-iflight-borg-mini-60-v2-4-en-1', 60],
  ['esc-iflight-borg-60r-4-en-1', 60],
])('%s : « Max. Continuous Current: %iA », annoncé, jamais « ok »', (id, courant_annonce_a) => {
  const { caracteristiques, source } = esc(id);
  expect(caracteristiques).toMatchObject({ courant_annonce_a });
  expect(caracteristiques).not.toHaveProperty('courant_continu_a');
  expect(source.reserves).toContain('courant_esc_ambigu');
  expect(reservees(source.remarque).map((p) => p.trim())).toEqual([`Max. Continuous Current: ${courant_annonce_a}A`]);
  expect(niveau(id)).toBe('non_verifie');
});

it('BLITZ E55S, « Constant: 55 Amps » sans réserve : courant continu gardé, « ok »', () => {
  expect(esc('esc-iflight-blitz-e55s-4-en-1').caracteristiques).toMatchObject({ courant_continu_a: 55 });
  expect(niveau('esc-iflight-blitz-e55s-4-en-1')).toBe('ok');
});

it('aucun courant continu saisi si la remarque cite une phrase « continu » avec « up to », « max » ou « jusqu’à »', () => {
  const fautives = pieces
    .filter((p): p is PieceEsc => p.categorie === 'esc' || p.categorie === 'fc')
    .filter((p) => p.caracteristiques.courant_continu_a !== undefined && reservees(p.source.remarque).length > 0);
  expect(fautives.map((p) => p.id)).toEqual([]);
});
