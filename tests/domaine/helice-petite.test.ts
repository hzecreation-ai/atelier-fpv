/**
 * @jest-environment node
 *
 * Remarque « hélice petite pour ce moteur » au contrôle du KV (ticket 055) : sous 0,6 × le diamètre maximal de la plus
 * petite taille du moteur, sans jamais changer le niveau. Les seuils attendus sont recopiés de la fiche.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerKv } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { avecBatteries, avecTailles, buildCompatible, NOMBRES_ILLISIBLES } from '../jeux/compatibilite';

const REMARQUE = { cle: 'cal.kv.helice_petite', parametres: {} };
const { pieces } = chargerCatalogue();
const deCategorie = <C extends 'moteur' | 'helice'>(categorie: C) => pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);
const remarquee = (build: BuildResolu) => (controlerKv(build).complements ?? []).some(({ cle }) => cle === REMARQUE.cle);
const avec = (diametre_po: unknown, moteur?: string[]) => avecTailles(buildCompatible({ helice: { diametre_po } }), { moteur });

/** Seuil de chaque taille, en pouces : 0,6 × 1,4, 1,8, 2,1, 2,6, 3,1, 3,7, 5,3 et 7,4. */
const SEUILS: [string, number][] = [['65mm', 0.84], ['75mm', 1.08], ['2po', 1.26], ['2.5po', 1.56], ['3po', 1.86], ['3.5po', 2.22], ['5po', 3.18], ['7po', 4.44]];

it.each(SEUILS)('moteur %s : rien à %f pouces pile, remarque un centième en dessous', (taille, seuil) => {
  const mm = Number((seuil * 25.4).toFixed(3));
  // Le dernier : bruit des décimales, pas une hélice plus petite.
  expect([seuil - 0.01, seuil, seuil + 0.01, mm / 25.4, seuil - 1e-9].map((po) => remarquee(avec(po, [taille])))).toEqual([true, false, false, false, false]);
});

it('plusieurs tailles : la plus petite du moteur compte, quel que soit l’ordre', () => {
  for (const tailles of [['5po', '3po'], ['3po', '5po']]) {
    expect([1.85, 1.86, 3].map((po) => remarquee(avec(po, tailles)))).toEqual([true, false, false]);
  }
});

it.each(NOMBRES_ILLISIBLES)('diamètre %s : aucune remarque, même si l’hélice a une taille annoncée', (_nom, valeur) => {
  const build = buildCompatible({ helice: { diametre_po: valeur } });
  expect(remarquee(avecTailles(build, { moteur: ['5po'], helice: ['65mm'] }))).toBe(false);
});

it('moteur sans taille, ou de taille inconnue : aucune remarque ; pièce absente non plus', () => {
  expect([undefined, [], ['9po']].map((tailles) => remarquee(avec(1, tailles)))).toEqual([false, false, false]);
  expect(remarquee(avecTailles(buildCompatible({ helice: null }), { moteur: ['5po'] }))).toBe(false);
  expect(remarquee(buildCompatible({ helice: { diametre_po: 1 }, moteur: null }))).toBe(false);
});

it('ne dépend ni du KV ni de la batterie : alerte, plusieurs batteries, batterie absente', () => {
  const kv = (build: BuildResolu) => {
    const { niveau, complements = [] } = controlerKv(avecTailles(build, { moteur: ['5po'] }));
    return [niveau, complements.map(({ cle }) => cle)];
  };
  const helice = { diametre_po: 1.57 };
  expect(kv(buildCompatible({ helice, batterie: { s: 1 }, moteur: { kv: 40000 } }))).toEqual(['rouge', [REMARQUE.cle]]);
  expect(kv(buildCompatible({ helice, moteur: { kv: undefined } }))).toEqual(['non_verifie', [REMARQUE.cle]]);
  expect(kv(buildCompatible({ helice, batterie: null }))).toEqual(['non_verifie', [REMARQUE.cle]]);
  expect(kv(avecBatteries(2, { helice }))).toEqual(['non_verifie', [REMARQUE.cle]]);
  expect(kv(avecBatteries(2, { helice, batterie: { s: 1 }, moteur: { kv: 40000 } }))).toEqual(['rouge', ['cal.batteries.alerte', REMARQUE.cle]]);
});

describe('catalogue', () => {
  const build = (moteur: object, helice: object, s: number): BuildResolu => {
    const batterie = { id: 'b', categorie: 'batterie', nom: 'b', caracteristiques: { s } };
    const lignes = [{ role: 'moteur', quantite: 4, piece: moteur }, { role: 'helice', quantite: 4, piece: helice }, { role: 'batterie', quantite: 1, piece: batterie }];
    return { id: 'essai', nom: 'essai', lignes: lignes as unknown as LigneBuild[] };
  };
  const moteurs = deCategorie('moteur');
  const helices = deCategorie('helice');
  const seuil = new Map(SEUILS);

  it('XING2 2207 1855KV : remarque avec 1,57 pouce, « ok » gardé en 3S ; rien avec 5 pouces', () => {
    const xing2 = moteurs.find(({ id }) => id === 'moteur-iflight-xing2-2207-1855kv')!;
    const de = (po: number) => controlerKv(build(xing2, helices.find((h) => h.caracteristiques.diametre_po === po)!, po === 5 ? 6 : 3));
    expect(de(1.57)).toMatchObject({ niveau: 'ok', message: { cle: 'cal.kv.ok' }, complements: [REMARQUE] });
    expect(de(5)).toMatchObject({ niveau: 'ok', message: { cle: 'cal.kv.ok' } });
    expect(de(5).complements ?? []).toEqual([]);
  });

  it('moteurs 75 mm avec une hélice de 1,2 pouce : aucune remarque', () => {
    const whoops = moteurs.filter(({ classes }) => classes.length === 1 && classes[0] === '75mm');
    const petites = helices.filter((h) => h.caracteristiques.diametre_po === 1.2);
    expect([whoops.length > 0, petites.length > 0]).toEqual([true, true]);
    expect(whoops.flatMap((m) => petites.filter((h) => remarquee(build(m, h, 1))).map((h) => `${m.id} ${h.id}`))).toEqual([]);
  });

  it('jamais de remarque quand le moteur et l’hélice annoncent une taille commune', () => {
    const communs = moteurs.flatMap((m) => helices.filter((h) => h.classes.some((c) => m.classes.includes(c))).map((h) => ({ m, h })));
    expect(communs.length).toBeGreaterThan(1000);
    expect(communs.filter(({ m, h }) => remarquee(build(m, h, 1))).map(({ m, h }) => `${m.id} ${h.id}`)).toEqual([]);
  });

  it.each([
    ['moteur-iflight-xing2-2207-1855kv', 3.5, false], // 5 pouces monté en 3,5
    ['moteur-iflight-xing2-2207-1855kv', 3, true],
    ['moteur-emax-e3-1404-3700kv', 2.5, false], // 3,5 pouces, seuil 2,22
    ['moteur-emax-e3-1404-3700kv', 2.2, true],
    ['moteur-vci-spark-1106-4500kv', 1.57, false], // 2,5 pouces, seuil 1,56
    ['moteur-vci-spark-1103-11000kv', 1.22, true], // 2 et 2,5 pouces, hélice de 31 mm
    ['moteur-happymodel-ex1103-11000kv', 1.22, false], // 75 mm et 2 pouces
    ['moteur-t-motor-m0802-v2-22000kv', 1.2, false], // whoop
  ])('montage réaliste : %s en %f pouces', (id, po, attendue) => {
    const moteur = moteurs.find((m) => m.id === id)!;
    const tailles = helices.filter((h) => h.caracteristiques.diametre_po === po);
    expect(tailles.length).toBeGreaterThan(0);
    expect([...new Set(tailles.map((h) => remarquee(build(moteur, h, 1))))]).toEqual([attendue]);
  });

  it('aucune remarque sur un moteur et l’hélice de ses essais', () => {
    const essais = moteurs.flatMap((m) => (m.caracteristiques.poussee ?? []).map((t) => ({ m, helice: t.helice })));
    expect(essais.length).toBeGreaterThan(100);
    expect(essais.filter(({ m, helice }) => remarquee(build(m, { id: 'h', categorie: 'helice', nom: 'h', caracteristiques: helice }, 1))).map(({ m, helice }) => `${m.id} ${helice.diametre_po}`)).toEqual([]);
  });

  /** Le même moteur sans taille ne reçoit jamais la remarque : le reste du verdict doit être identique. */
  it('tous les moteurs et toutes les hélices, de 1S à 6S : seule la remarque s’ajoute, là où la règle le dit', () => {
    const ecarts: string[] = [];
    const vus: Record<string, number> = {};
    for (const moteur of moteurs) {
      const limite = Math.min(...moteur.classes.map((c) => seuil.get(c)!));
      for (const helice of helices) {
        const petite = (helice.caracteristiques.diametre_po ?? Infinity) < limite;
        for (const s of [1, 2, 3, 4, 5, 6]) {
          const verdict = controlerKv(build(moteur, helice, s));
          const temoin = controlerKv(build({ ...moteur, classes: undefined }, helice, s));
          const voulu = petite ? { ...temoin, complements: [...(temoin.complements ?? []), REMARQUE] } : temoin;
          if (JSON.stringify(verdict) !== JSON.stringify(voulu)) ecarts.push(`${moteur.id} ${helice.id} ${s}S`);
          if (petite) vus[verdict.niveau] = (vus[verdict.niveau] ?? 0) + 1;
        }
      }
    }
    expect(ecarts).toEqual([]);
    expect(Object.keys(vus).sort()).toEqual(['non_verifie', 'ok', 'orange']);
  });
});
