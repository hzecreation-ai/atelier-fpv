/**
 * Essais des moteurs de 2 à 3 pouces (ticket 041-18). Les sommes viennent de la copie de chaque page, relue par un
 * second lecteur : elles repèrent un point changé ensuite par erreur.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import { COURANT_PRUDENT, MARGE_ESC } from '@/domaine/parametres';

const { pieces } = chargerCatalogue();
type Piece = (typeof pieces)[number];

const moteur = (nom: string): PieceCatalogueDe<'moteur'> => {
  const p = chargerCatalogue().pieceParId(`moteur-t-motor-${nom}`);
  if (p?.categorie !== 'moteur') throw new Error(`Moteur absent : ${nom}`);
  return p;
};
const essais = (nom: string) => moteur(nom).caracteristiques.poussee ?? [];
const nomHelice = (h: { diametre_po?: number; pas_po?: number; pales?: number }) => `${h.diametre_po}x${h.pas_po}x${h.pales}`;
const monter = (...choix: Piece[]): BuildResolu => ({
  id: 'b', nom: 'b', lignes: choix.map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild),
});
const somme = (valeurs: readonly number[]) => valeurs.reduce((total, v) => total + v, 0);

// S, hélice, nombre de points, tension à 100 %, somme des poussées, somme des courants.
type Ligne = [number, string, number, number, number, number];
const SAISIS: [string, Ligne[]][] = [
  ['f1203-7000kv', [
    [2, '2.05x2.3x3', 11, 8.39, 797.12, 47.32], [3, '2.05x2.3x3', 11, 12.55, 1211.55, 72.44], [2, '1.98x2x4', 11, 8.35, 879.05, 50.02],
    [3, '1.98x2x4', 11, 12.51, 1414.55, 74.18],
    [2, '2.5x3x3', 11, 8.38, 1111.92, 72.05], [2, '3x1.6x2', 11, 8.34, 1274.51, 57.05],
  ]],
  ['f1204-6500kv', [[2, '3x1.5x3', 11, 8.27, 1167.93, 44.68]]],
  ['f1204-5000kv', [[3, '2.5x2.4x3', 11, 12.09, 1195.74, 36.92]]],
  ['f1303-5000kv', [[3, '3x1.8x3', 11, 11.7, 1346, 48.46], [3, '2.5x2.4x3', 11, 11.7, 1203.75, 47.3]]],
  ['dyh1408-3988kv', [[4, '2.8x2.8x3', 9, 16.4, 2231, 60.9]]],
  ['f1404-3800kv', [[4, '3x1.5x3', 11, 15.76, 2797.79, 110.9]]],
  ['f1404-4600kv', [[4, '3x1.5x3', 11, 15.64, 3071.08, 124.38]]],
];

it.each(SAISIS)('%s : essais publiés', (nom, attendus) => {
  expect(essais(nom).map((e) => [e.s, nomHelice(e.helice), e.points.length, e.tension_v])).toEqual(attendus.map((a) => a.slice(0, 4)));
  essais(nom).forEach(({ points }, i) => {
    expect(points.at(-1)?.gaz_pct).toBe(100);
    expect(somme(points.map((p) => p.poussee_g))).toBeCloseTo(attendus[i]![4], 6);
    expect(somme(points.map((p) => p.courant_a))).toBeCloseTo(attendus[i]![5], 6);
  });
});

// Ces cinq moteurs avaient déjà des essais en 3,5 pouces : leurs sommes sont dans `catalogue-moteurs-35-whoops`.
const COMPLETES = ['f1404-2900kv', 'f1408-ii-2800kv', 'f1408-ii-3950kv', 'pacer-p1804-2400kv', 'pacer-p1804-3400kv'];
const TOUS = [...SAISIS.map(([nom]) => nom), ...COMPLETES];

it.each(TOUS)('%s : poussée « exacte », celle du plein gaz, avec chaque hélice d’essai de 2 à 3 pouces', (nom) => {
  const petits = essais(nom).filter((e) => e.helice.diametre_po < 3.3);
  expect(petits.length).toBeGreaterThan(0);
  const lipo = pieces.find((p): p is PieceCatalogueDe<'batterie'> & Piece => p.categorie === 'batterie' && p.caracteristiques.chimie === 'lipo')!;
  for (const { helice, s, points } of petits) {
    const h = pieces.find((p) => p.categorie === 'helice' && nomHelice(p.caracteristiques) === nomHelice(helice));
    // Le catalogue n'a pas de batterie 3S ni 5S : celle du pilote.
    const b = { ...lipo, caracteristiques: { ...lipo.caracteristiques, s } };
    const { qualite, valeur } = pousseeMaxDuBuild(monter(moteur(nom), h!, b));
    expect(qualite).toBe('exacte');
    expect(valeur).toBeCloseTo(4 * points.at(-1)!.poussee_g, 6);
  }
});

it.each([
  ['f1203-7000kv', true], ['f1204-6500kv', true], ['f1204-5000kv', true], ['f1303-5000kv', true], ['dyh1408-3988kv', false],
  ['f1404-3800kv', true], ['f1404-4600kv', true], ['pacer-p1804-2400kv', true], ['pacer-p1804-3400kv', true],
])('%s : hélice nommée en partie sur la page, réserve : %s', (nom, reserve) => {
  expect((moteur(nom).source.reserves ?? []).includes('helice_rapprochee')).toBe(reserve);
});

describe('essais lus mais refusés, à ne pas remettre sans décision', () => {
  it.each(['f2004-3000kv', 'f2203-5-2850kv', 'f2203-5-3550kv'])('%s : hélice hors catalogue, pales non écrites ou essai calculé', (nom) => {
    expect(essais(nom)).toEqual([]);
  });
  it.each(['f1404-3800kv', 'f1404-4600kv'])('%s : HQ 3x3x3, moins de 1 g par watt à plein gaz', (nom) => {
    expect(essais(nom).map((e) => nomHelice(e.helice))).not.toContain('3x3x3');
  });
  it('DYH1408 : point à 90 %, dont le rendement imprimé ne correspond pas à la poussée', () => {
    expect(essais('dyh1408-3988kv')[0]!.points.map((p) => p.gaz_pct)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 100]);
  });
  it.each(['f1204-5000kv', 'f1204-6500kv'])('%s : « HQ 3020 », T3x2 ou T3x2x3, nombre de pales non écrit', (nom) => {
    expect(essais(nom).map((e) => nomHelice(e.helice)).filter((h) => h.startsWith('3x2x'))).toEqual([]);
  });
});

/**
 * Règles du BUG-007 et du BUG-039 réécrites à part : courant qu'un « ok » doit couvrir. Essai exact, sinon la fiche si un essai égale ou
 * dépasse l'hélice, sinon aussi l'essai le plus fort au S du build ou plus, corrigé des dimensions qui le dépassent.
 * Sous 2 pouces, un pas inconnu compte pour le plafond de son effet (BUG-022). Au-dessus de 3,1 pouces (3,7 pour un
 * moteur annoncé 3,5 pouces) et du plus grand essai retenu, aucun courant ne suffit (BUG-039).
 */
function besoin_a(m: PieceCatalogueDe<'moteur'>, h: { diametre_po?: number; pas_po?: number; pales?: number }, s: number): number {
  const { poussee = [], courant_max_a: fiche } = m.caracteristiques;
  const lus = poussee.map((e) => ({ s: e.s, h: e.helice, a: Math.max(...e.points.map((p) => p.courant_a)) }));
  const exact = lus.filter((e) => e.s === s && nomHelice(e.h) === nomHelice(h));
  if (exact.length > 0) return Math.max(...exact.map((e) => e.a));
  const { diametre_po: d, pales } = h;
  const pas = h.pas_po ?? (d && d < COURANT_PRUDENT.petite_helice_sous_po ? Infinity : undefined);
  if (fiche === undefined || !d || !pas || !pales) return Infinity;
  const auDessus = lus.filter((e) => e.s >= s);
  if (d > Math.max(m.classes.includes('3.5po') ? 3.7 : 3.1, ...auDessus.map((e) => e.h.diametre_po))) return Infinity;
  if (auDessus.some((e) => e.h.diametre_po >= d && e.h.pas_po >= pas && e.h.pales >= pales)) return Math.max(fiche, ...lus.filter((e) => e.s <= s).map((e) => e.a));
  const fort = auDessus.sort((x, y) => y.a / y.s - x.a / x.s)[0];
  if (!fort) return Infinity;
  const effetPas = Math.max(1, pas / fort.h.pas_po);
  const plafonne = d < COURANT_PRUDENT.petite_helice_sous_po ? Math.min(COURANT_PRUDENT.facteur_pas_max_petite_helice, effetPas) : effetPas;
  return Math.max(fiche, ((fort.a * s) / fort.s) * COURANT_PRUDENT.facteur_par_pale ** Math.max(0, pales - fort.h.pales) * Math.max(1, d / fort.h.diametre_po) ** COURANT_PRUDENT.exposant_diametre * plafonne);
}

it.each(TOUS)('%s : chaque « ok » de l’ESC et de la décharge couvre le courant de la règle réécrite à part', (nom) => {
  const m = moteur(nom);
  const uneParValeur = (liste: readonly Piece[], cle: (p: Piece) => unknown) => [...new Map(liste.map((p) => [JSON.stringify(cle(p)), p])).values()];
  const helices = pieces.filter((p) => p.categorie === 'helice');
  const batteries = pieces.filter((p) => p.categorie === 'batterie');
  const parS = uneParValeur(batteries.filter((p) => p.caracteristiques.c), (p) => 's' in p.caracteristiques && p.caracteristiques.s);
  const cartes = uneParValeur(pieces.filter((p) => p.categorie === 'esc'), (p) => 'courant_continu_a' in p.caracteristiques && p.caracteristiques.courant_continu_a);
  let ok = 0;
  const faux: string[] = [];
  for (const h of helices) {
    const verifier = (b: Piece, e: Piece) => {
      if (b.categorie !== 'batterie' || e.categorie !== 'esc') return;
      const { s = 0, c = 0, capacite_mah = 0 } = b.caracteristiques;
      const a = besoin_a(m, h.caracteristiques, s);
      for (const { controle, niveau } of controlerCompatibilite(monter(m, h, b, e))) {
        if (niveau !== 'ok' || (controle !== 'esc' && controle !== 'decharge')) continue;
        ok += 1;
        const couvert = controle === 'esc' ? (e.caracteristiques.courant_continu_a ?? 0) >= a * (1 + MARGE_ESC) - 1e-9 : (c * capacite_mah) / 1000 >= 4 * a - 1e-9;
        if (!couvert) faux.push(`${controle} ${h.id} ${b.id} ${e.id}`);
      }
    };
    for (const b of parS) for (const e of cartes) verifier(b, e);
    for (const b of batteries.filter((_, i) => i % 6 === 0)) verifier(b, cartes[0]!);
  }
  expect(ok).toBeGreaterThan(0);
  expect(faux).toEqual([]);
});
