/**
 * @jest-environment node
 *
 * Taux de décharge annoncé sans « continu » (064) : règle de `docs/catalogue.md` réécrite ici et appliquée à tout le catalogue.
 * Une nouvelle batterie « maximum » peut rendre douteux un taux déjà saisi : le test échoue alors sur l'ancienne.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerDecharge } from '@/domaine/compatibilite/electrique';
import type { LigneBuild } from '@/domaine/modele/build';

type Batterie = PieceCatalogueDe<'batterie'>;
const { pieces } = chargerCatalogue();
const BATTERIES = pieces.filter((p): p is Batterie => p.categorie === 'batterie' && p.caracteristiques.chimie !== 'li_ion');
const nommee = (nom: string) => BATTERIES.find((p) => `${p.marque} ${p.nom}` === nom);
/** Le taux non saisi reste écrit dans la remarque. */
const tauxAnnonce = (p: Batterie, suite: RegExp) => {
  const [, taux] = new RegExp(`annonce (\\d+)C ${suite.source}`).exec(p.source.remarque ?? '') ?? [];
  return taux === undefined ? undefined : Number(taux);
};
const MAXIMUMS = BATTERIES.filter((p) => p.source.reserves?.includes('decharge_max'));
const maximum = (p: Batterie) => tauxAnnonce(p, /comme un maximum/);

function estJumelle(a: Batterie, b: Batterie) {
  const [x, y] = [a.caracteristiques, b.caracteristiques];
  const ecart = Math.abs(a.poids_g - b.poids_g) / Math.max(a.poids_g, b.poids_g);
  const memeType = x.chimie === undefined || y.chimie === undefined || x.chimie === y.chimie;
  return x.s === y.s && x.capacite_mah === y.capacite_mah && memeType && ecart <= 0.05;
}

/** Leur page écrit « Continual », « Continuous » ou donne une pointe à part : le doute est levé. */
const CONTINU_ECRIT = [
  'batterie-cnhl-ministar-4s-1300-120c', 'batterie-cnhl-ministar-4s-850-150c-xt30', 'batterie-cnhl-ministar-4s-850-150c-xt60',
  'batterie-cnhl-ministar-6s-1300-120c', 'batterie-cnhl-ultra-black-6s-1050-150c', 'batterie-cnhl-ultra-black-6s-1550-150c',
  'batterie-dogcom-ucell-6s-1050-150c', 'batterie-dogcom-ucell-6s-1550-150c',
];

/** Taux retirés : la raison est la jumelle GEPRC, ou la batterie de même gamme déjà sans taux. */
const JUMELLES = [
  ...['4S 850', '4S 1300', '6S 850', '6S 1050', '6S 1200', '6S 1400', '6S 1550', '6S 1800'].map((t) => [`Tattu R-Line V5 ${t} mAh`, `GEPRC Storm2.0 ${t} mAh`, 150]),
  ...['6S 1050', '6S 1300', '6S 1400'].map((t) => [`Tattu R-Line V3 ${t} mAh`, `GEPRC Storm ${t} mAh`, 120]),
  ...['BosLipo P7', 'iFlight Fullsend'].flatMap((g) => ['6S 1050', '6S 1550'].map((t) => [`${g} ${t} mAh`, `GEPRC Storm2.0 ${t} mAh`, 150])),
  ['Auline 6S 1050 mAh', 'GEPRC Storm 6S 1050 mAh', 120],
] as [string, string, number][];
const GAMMES: [string, string, number][] = [
  ['Tattu R-Line V5 4S 1550 mAh', 'Tattu R-Line V5 4S 1300 mAh', 150],
  ['Tattu R-Line V5 6S 1480 mAh', 'Tattu R-Line V5 6S 1400 mAh', 150],
  ['BosLipo P7 4S 1300 mAh', 'BosLipo P7 6S 1050 mAh', 150],
  ['BosLipo P7 4S 1550 mAh', 'BosLipo P7 6S 1050 mAh', 150],
  ['BosLipo P7 6S 1300 mAh', 'BosLipo P7 6S 1050 mAh', 150],
  ['iFlight Fullsend 4S 870 mAh', 'iFlight Fullsend 6S 1050 mAh', 150],
  ['iFlight Fullsend 4S 850 mAh', 'iFlight Fullsend 6S 3300 mAh', 95],
  ['Auline 6S 1350 mAh', 'Auline 6S 1050 mAh', 120],
];
const PIZZA = 'CNHL Pizza 4S 2200 mAh';
const RETIREES = [...JUMELLES.map(([nom]) => nom), ...GAMMES.map(([nom]) => nom), PIZZA];

it('jumelles : aucun taux saisi n’est donné ailleurs comme un maximum, sauf page qui écrit « continu »', () => {
  // Sans chiffre lisible dans la remarque, la règle ne verrait pas la batterie.
  expect(MAXIMUMS.filter((p) => maximum(p) === undefined).map((p) => p.id)).toEqual([]);
  expect(MAXIMUMS.length).toBeGreaterThanOrEqual(23);
  const douteuses = BATTERIES.filter((p) => p.caracteristiques.c !== undefined && MAXIMUMS.some((m) => maximum(m) === p.caracteristiques.c && estJumelle(p, m)));
  expect(douteuses.map((p) => p.id).sort()).toEqual(CONTINU_ECRIT);
});

it('même gamme : aucun taux égal à celui d’une batterie au taux douteux, sauf page qui écrit « continu »', () => {
  const gamme = (p: Batterie) => `${p.marque} ${p.nom.replace(/ ?\d+S .*$/, '')}`;
  const douteux = BATTERIES.flatMap((p) => {
    const taux = p.caracteristiques.c === undefined ? tauxAnnonce(p, /(sans dire « continu »|comme un taux déclaré)/) : undefined;
    return taux === undefined ? [] : [`${gamme(p)} ${taux}`];
  });
  expect(new Set(douteux)).toEqual(new Set(['Tattu R-Line V5 150', 'Tattu R-Line V3 120', 'BosLipo P7 150', 'iFlight Fullsend 150', 'iFlight Fullsend 95', 'Auline  120', 'CNHL Pizza 120']));
  const restantes = BATTERIES.filter((p) => douteux.includes(`${gamme(p)} ${p.caracteristiques.c}`));
  expect(restantes.map((p) => p.id)).toEqual(['batterie-cnhl-pizza-4s-600-120c']); // « 120C Continual » (041-7)
});

it.each(JUMELLES)('%s : sans taux, à cause de sa jumelle %s', (nom, jumelle, taux) => {
  const [piece, autre] = [nommee(nom)!, nommee(jumelle)!];
  expect(piece.caracteristiques.c).toBeUndefined();
  expect([maximum(autre), estJumelle(piece, autre)]).toEqual([taux, true]);
  expect(piece.source.remarque).toMatch(new RegExp(`(la page|le titre) annonce ${taux}C sans dire « continu », et la ${jumelle}, presque identique, le donne comme maximum\\.$`));
});

it.each(GAMMES)('%s : sans taux, comme %s', (nom, voisine, taux) => {
  const [piece, autre] = [nommee(nom)!, nommee(voisine)!];
  expect([piece.caracteristiques.c, autre.caracteristiques.c]).toEqual([undefined, undefined]);
  expect(autre.source.remarque).toMatch(new RegExp(`annonce ${taux}C sans dire « continu », et la GEPRC`));
  expect(piece.source.remarque).toContain(`annonce ${taux}C sans dire « continu », comme la ${autre.nom}, dont la jumelle GEPRC le donne comme maximum.`);
});

it('taux retiré : ni dans le nom, ni réserve « maximum » ; l’identifiant, déjà utilisé par des builds, le garde', () => {
  expect(new Set(RETIREES).size).toBe(25);
  for (const nom of RETIREES) {
    const piece = nommee(nom)!;
    expect([piece.id, /\d+c$/.test(piece.id), /\dC\b/.test(piece.nom)]).toEqual([piece.id, true, false]);
    expect(piece.source.reserves ?? []).not.toContain('decharge_max');
  }
});

it('taux retiré : décharge jamais « ok » et taux demandé, avec chaque moteur du catalogue, même très peu gourmand', () => {
  const moteurs = pieces.filter((p) => p.categorie === 'moteur');
  const helice = chargerCatalogue().pieceParId('helice-gemfan-hurricane-51433-3')!;
  const sobre = { ...moteurs[0]!, id: 'sobre', caracteristiques: { courant_max_a: 1 } };
  for (const nom of RETIREES) {
    const batterie = nommee(nom)!;
    for (const moteur of [sobre, ...moteurs]) {
      const lignes = [moteur, helice, batterie].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
      const { niveau, manquants } = controlerDecharge({ id: 'b', nom: 'b', lignes });
      // Orange si même le taux retiré, gardé comme maximum, ne suffit pas (065).
      const attendus = moteur === sobre ? ['non_verifie'] : ['non_verifie', 'orange'];
      expect([nom, moteur.id, attendus.includes(niveau), manquants?.some((m) => m.role === 'batterie' && m.donnee === 'c')]).toEqual([nom, moteur.id, true, true]);
    }
  }
});

it.each([
  ['ultra-black-6s-1050-150c', 150], ['ultra-black-6s-1400-150c', 150], ['ultra-black-6s-1550-150c', 150],
  ['ministar-6s-1300-120c', 120], ['ministar-6s-1500-120c', 120],
])('CNHL %s, page relue : « Continual » et pointe à part, taux gardé', (id, c) => {
  expect(chargerCatalogue().pieceParId(`batterie-cnhl-${id}`)).toMatchObject({ caracteristiques: { c }, source: { verifie_le: '2026-12-27' } });
});
