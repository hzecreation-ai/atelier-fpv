/**
 * Essais de poussée calculés par le fabricant au lieu d'être mesurés (revues 041-13 et 050).
 * Signe : un seul rapport relie tous les points de deux essais, en poussée et en courant, aux arrondis près.
 * Les tableaux courts (2 points) sont réunis par moteur : un par un, ils ne prouvent rien.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

interface Essai {
  helice: string;
  s: number;
  tension_v?: number;
  points: readonly (readonly [gaz_pct: number, poussee_g: number, courant_a: number])[];
}
type Moteurs = Readonly<Record<string, readonly Essai[]>>;
type Mesure = readonly [valeur: number, arrondi: number];

/** Demi-pas d'arrondi d'une colonne : 0,5 pour des grammes entiers, 5 si tout est au multiple de 10. */
function arrondi(valeurs: readonly number[]): number {
  if (valeurs.every((v) => v % 10 === 0)) return 5;
  return 0.5 / 10 ** Math.max(...valeurs.map((v) => (String(v).split('.')[1] ?? '').length));
}

/** Rapport commun à presque tous les points (0,3 % de tolérance ; un écart admis à partir de 10 points), ou `null`. */
function rapportUnique(paires: readonly (readonly [Mesure, Mesure])[]): number | null {
  const bornes = paires.map(([[a, ra], [b, rb]]) => [((b - rb) / (a + ra)) * 0.997, ((b + rb) / (a - ra)) * 1.003] as const);
  const compatibles = (r: number) => bornes.filter(([bas, haut]) => bas <= r && r <= haut).length;
  return bornes.map(([bas]) => bas).find((r) => compatibles(r) >= Math.ceil(paires.length * 0.9 - 1e-9)) ?? null;
}

function comparer(essais: readonly (readonly [Essai, Essai])[], minimum: number): { poussee: number; courant: number } | null {
  const paires = essais.flatMap(([x, y]) => {
    const pas = [x, y].map((e) => ({ g: arrondi(e.points.map((p) => p[1])), a: arrondi(e.points.map((p) => p[2])) }));
    return x.points.flatMap(([gaz, g, a]) => {
      const autre = y.points.find((p) => p[0] === gaz);
      if (!autre || g <= 0 || a <= 0) return [];
      return [{ g: [[g, pas[0]!.g], [autre[1], pas[1]!.g]] as const, a: [[a, pas[0]!.a], [autre[2], pas[1]!.a]] as const }];
    });
  });
  if (paires.length < minimum) return null;
  const poussee = rapportUnique(paires.map((p) => p.g));
  const courant = rapportUnique(paires.map((p) => p.a));
  return poussee === null || courant === null ? null : { poussee, courant };
}

/** Essais de même hélice et de même S, dans l'ordre : le premier avec le premier. */
function memesMontages(x: readonly Essai[], y: readonly Essai[]) {
  const reste = [...y];
  return x.flatMap((e) => {
    const i = reste.findIndex((autre) => autre.helice === e.helice && autre.s === e.s);
    return i < 0 ? [] : [[e, reste.splice(i, 1)[0]!] as const];
  });
}

function essaisCalcules(moteurs: Moteurs): string[] {
  const noms = Object.keys(moteurs);
  const entreMoteurs = noms.flatMap((a, i) => noms.slice(i + 1).filter((b) => comparer(memesMontages(moteurs[a]!, moteurs[b]!), 4)).map((b) => `${a} / ${b}`));
  const tous = noms.flatMap((nom) => moteurs[nom]!.map((essai) => ({ nom, essai })));
  const entreTableaux = tous.flatMap((x, i) =>
    tous.slice(i + 1).flatMap((y) => {
      if (comparer([[x.essai, y.essai]], 4)) return [`${x.nom} / ${y.nom}`];
      // Deux tensions d'un même moteur : 2 points suffisent si poussée et courant suivent la tension.
      if (x.nom !== y.nom || x.essai.helice !== y.essai.helice || !x.essai.tension_v || !y.essai.tension_v || x.essai.s === y.essai.s) return [];
      const rapport = comparer([[x.essai, y.essai]], 2);
      const tension = y.essai.tension_v / x.essai.tension_v;
      return rapport && Math.abs(rapport.poussee / tension - 1) < 0.01 && Math.abs(rapport.courant / tension - 1) < 0.01 ? [`${x.nom} / ${y.nom}`] : [];
    }),
  );
  return [...new Set([...entreMoteurs, ...entreTableaux])].sort();
}

/** Paires signalées, en attente du PO. Vidée au BUG-021 : ne rien y ajouter sans décision écrite. */
const EN_ATTENTE_DU_PO: readonly string[] = [];

it('aucun essai du catalogue n’est calculé à partir d’un autre', () => {
  const moteurs = Object.fromEntries(
    chargerCatalogue().pieces.flatMap((p) =>
      p.categorie === 'moteur' && p.caracteristiques.poussee
        ? [[p.id, p.caracteristiques.poussee.map(({ helice: h, s, tension_v, points }): Essai => ({
            helice: `${h.diametre_po}x${h.pas_po}x${h.pales}`, s, ...(tension_v === undefined ? {} : { tension_v }),
            points: points.map((q) => [q.gaz_pct, q.poussee_g, q.courant_a] as const),
          }))] as const]
        : [],
    ),
  );
  // Garde contre une lecture vide, pas un compte : loin du nombre réel, pour ne pas échouer à chaque retrait.
  expect(Object.keys(moteurs).length).toBeGreaterThan(50);
  expect(essaisCalcules(moteurs).filter((paire) => !EN_ATTENTE_DU_PO.includes(paire))).toEqual([]);
});

// Valeurs publiées des cas déjà refusés : le contrôle ci-dessus doit tous les voir, même avec deux hélices seulement.
const essai = (helice: string, s: number, tension_v: number, ...points: [number, number, number][]): Essai => ({ helice, s, tension_v, points });
const REFUSES: Record<string, Moteurs> = {
  'F2203.5 3550KV, 3S et 4S': {
    f2203: [
      essai('3.5x3x3', 3, 11.48, [50, 174.02, 3.33], [60, 245.33, 5.72], [70, 308.87, 7.62], [80, 392.82, 10.75], [90, 455.63, 13.91], [100, 610.85, 20.21]),
      essai('3.5x3x3', 4, 15.34, [50, 231.97, 4.43], [60, 327.03, 7.61], [70, 411.72, 10.14], [80, 523.63, 14.29], [90, 607.35, 18.49], [100, 814.26, 26.87]),
    ],
  },
  'Wasp Major 1980KV, 5S et 6S': {
    wasp: [essai('5.1x3.6x3', 5, 21, [50, 667, 9.7], [100, 1645, 47.5]), essai('5.1x3.6x3', 6, 24, [50, 760, 11.1], [100, 1879, 54.3])],
  },
  'Wasp Major 1980 et 2100KV': {
    wasp1980: [essai('5.1x3.6x3', 5, 21, [50, 667, 9.7], [100, 1645, 47.5]), essai('5.1x3.6x3', 6, 24, [50, 760, 11.1], [100, 1879, 54.3])],
    wasp2100: [essai('5.1x3.6x3', 5, 21, [50, 704, 10.3], [100, 1737, 50.2]), essai('5.1x3.6x3', 6, 24, [50, 803, 11.8], [100, 1985, 57.4])],
  },
  'Supernova 2207 et Vanover V3, 51466 et R36': {
    supernova: [
      essai('5.1x3.6x3', 5, 21, [50, 861, 10.1], [100, 2278, 51]), essai('5.1x3.6x3', 6, 24, [50, 1040, 12.1], [100, 2547, 60.7]),
      essai('5.1x3.6x3', 5, 21, [50, 811, 9.4], [100, 2025, 44.7]), essai('5.1x3.6x3', 6, 24, [50, 997, 11.7], [100, 2236, 54.4]),
    ],
    vanover: [
      essai('5.1x3.6x3', 5, 21, [50, 843, 9.9], [100, 2232, 49.9]), essai('5.1x3.6x3', 6, 24, [50, 1019, 11.8], [100, 2496, 59.5]),
      essai('5.1x3.6x3', 5, 21, [50, 794, 9.2], [100, 1984, 43.8]), essai('5.1x3.6x3', 6, 24, [50, 977, 11.5], [100, 2191, 53.3]),
    ],
  },
};

it.each(Object.keys(REFUSES))('%s : essais calculés, reconnus', (cas) => {
  const noms = Object.keys(REFUSES[cas]!);
  expect(essaisCalcules(REFUSES[cas]!)).toContain(`${noms[0]} / ${noms.at(-1)}`);
});

it('un vrai essai n’est pas pris pour un calcul : poussée proportionnelle par hasard, courant non', () => {
  // C206 V1 1960KV et P2207 V3 1750KV : quatre poussées dans un rapport de 1,93, courants de 1,67 à 1,93.
  const reel = (id: string, helice: number) => {
    const p = chargerCatalogue().pieceParId(id);
    const t = p?.categorie === 'moteur' ? p.caracteristiques.poussee?.find((e) => e.helice.diametre_po === helice && e.s === 6) : undefined;
    if (!t) throw new Error(`Essai absent : ${id}`);
    return [{ helice: 'x', s: 6, points: t.points.map((q) => [q.gaz_pct, q.poussee_g, q.courant_a] as const) }];
  };
  expect(essaisCalcules({ c206: reel('moteur-axisflying-c206-v1-1960kv', 3.5), p2207: reel('moteur-t-motor-p2207-v3-1750kv', 5.1) })).toEqual([]);
});

// BUG-021 : essais à plein gaz proportionnels d'un KV à l'autre, courant maximal compris. Ne pas les remettre sans mesure indépendante.
const gtsV3 = (nom: string) => {
  const p = chargerCatalogue().pieceParId(`moteur-rcinpower-gts-v3-${nom}`);
  if (p?.categorie !== 'moteur') throw new Error(`Moteur absent : ${nom}`);
  return p;
};

/** Build 1S avec une hélice de 1,57 x 3,5 x 3 et une carte annoncée à 12 A. */
function whoop(nom: string): BuildResolu {
  const pieces = [gtsV3(nom), ...['helice-gemfan-1635-3', 'fc-betafpv-matrix-1s-g4-5in1-ii-a-souder', 'batterie-dogcom-1s-300-75c'].map((id) => chargerCatalogue().pieceParId(id)!)];
  return { id: 'gts', nom: 'gts', lignes: pieces.map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild) };
}

const DOUTEUX = ['0802-22000kv', '0802-25000kv', '0802-27000kv', '1002-14000kv', '1002-19000kv', '1002-22000kv', '1003-18000kv', '1003-22000kv'];
const REMARQUE =
  'Essais et courant maximal non saisis : sur les fiches complètes, les essais à plein gaz sont proportionnels d\'un KV à l\'autre, à l\'arrondi près, donc peut-être calculés.';

it.each(DOUTEUX)('BUG-021, GTS V3 %s : ni essai, ni courant maximal, ni réserve à leur sujet', (nom) => {
  const { poids_g, caracteristiques: c, source } = gtsV3(nom);
  expect([c.poussee, c.courant_max_a]).toEqual([undefined, undefined]);
  expect(source?.reserves).toEqual(nom.startsWith('1003') ? ['autre_entraxe'] : undefined);
  expect(source?.remarque).toContain(REMARQUE);
  expect([poids_g, c.taille, c.entraxe_mm]).toEqual([{ '0802': 1.97, '1002': 2.5, '1003': 3.45 }[nom.slice(0, 4)], nom.slice(0, 4), [6.6, 6.6]]);
  const rapport = rapportPousseePoids(whoop(nom));
  expect([rapport.qualite, rapport.valeur]).toEqual(['manquante', undefined]);
});

// Toutes les hélices, sans limite de taille : la première décision n'avait compté que celles de moins de 2 pouces.
it.each(DOUTEUX)('BUG-021, GTS V3 %s : ESC et décharge « non vérifié » avec tout le catalogue, courant du moteur cité', (nom) => {
  const pieces = chargerCatalogue().pieces;
  const uneParValeur = <P,>(liste: readonly P[], cle: (p: P) => unknown) => [...new Map(liste.map((p) => [JSON.stringify(cle(p)), p])).values()];
  const helices = pieces.filter((p) => p.categorie === 'helice');
  const batteries = uneParValeur(pieces.filter((p) => p.categorie === 'batterie'), (p) => p.caracteristiques);
  const cartes = uneParValeur(
    pieces.filter((p) => p.categorie === 'esc' || (p.categorie === 'fc' && p.caracteristiques.roles_integres?.includes('esc'))),
    (p) => [p.categorie, 'courant_continu_a' in p.caracteristiques && p.caracteristiques.courant_continu_a],
  );
  expect([helices.length > 140, batteries.length > 100, cartes.length > 10]).toEqual([true, true, true]);
  const niveaux = new Set<string>();
  const verifier = (...choix: (typeof pieces)[number][]) => {
    const lignes = [gtsV3(nom), ...choix].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
    for (const c of controlerCompatibilite({ id: 'gts', nom: 'gts', lignes })) {
      if (c.controle !== 'esc' && c.controle !== 'decharge') continue;
      niveaux.add(`${c.controle} ${c.niveau}, courant du moteur cité : ${c.manquants.some((m) => m.role === 'moteur' && m.donnee === 'courant_max_a')}`);
    }
  };
  for (const helice of helices) {
    for (const batterie of batteries) verifier(helice, batterie, cartes[0]!);
    for (const carte of cartes) verifier(helice, batteries[0]!, carte);
  }
  expect([...niveaux].sort()).toEqual(['decharge non_verifie, courant du moteur cité : true', 'esc non_verifie, courant du moteur cité : true']);
});

it('BUG-021 : le 1003 10000KV garde ses essais et ses 11,5 A', () => {
  const c = gtsV3('1003-10000kv').caracteristiques;
  expect([c.poussee?.length, c.courant_max_a]).toEqual([3, 11.5]);
});
