/**
 * @jest-environment node
 *
 * Courant annoncé d'un ESC (066) : il ne sert qu'à alerter, jamais à rassurer. La règle est réécrite ici à part, sans
 * `controlerEsc`, puis comparée sur chaque pièce concernée, chaque moteur du catalogue et chaque S de la pièce.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { courantMaxMoteur } from '@/domaine/calcul/courant-max';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

import { avecBatteries, buildCompatible, NOMBRES_ILLISIBLES } from '../jeux/compatibilite';

type PieceEsc = PieceCatalogueDe<'esc'> | PieceCatalogueDe<'fc'>;
const { pieces, pieceParId } = chargerCatalogue();
const AVEC_ESC = pieces.filter((p): p is PieceEsc => p.categorie === 'esc' || (p.categorie === 'fc' && !!p.caracteristiques.roles_integres?.includes('esc')));
const ANNONCES = AVEC_ESC.filter((p) => p.caracteristiques.courant_annonce_a !== undefined);
const monter = (...liste: object[]) =>
  ({ id: 'b', nom: 'b', lignes: liste.map((piece) => ({ role: (piece as { categorie: string }).categorie, quantite: 1, piece }) as LigneBuild) }) as BuildResolu;
const reponse = (build: BuildResolu) => {
  const { niveau, message, complements = [], manquants = [] } = controlerEsc(build);
  return { niveau, cle: message.cle, parametres: message.parametres, complements: complements.map((c) => c.cle), manquants: manquants.map((m) => `${m.role} ${m.donnee}`) };
};
const NON_VERIFIE = { niveau: 'non_verifie', cle: 'cal.esc.non_verifie', parametres: {}, complements: [], manquants: ['esc courant_continu_a'] };

describe.each([
  ['ESC seul', (esc: object, modifs: object = {}) => ({ ...modifs, esc: { courant_continu_a: undefined, ...esc } })],
  ['carte à ESC intégré', (esc: object, modifs: object = {}) => ({ ...modifs, esc: null, fc: { roles_integres: ['esc'], ...esc } })],
])('%s, moteur à 40 A', (_cas, poser) => {
  /** Courant de l'essai : aucune remarque sur sa source. */
  const avec = (esc: object, modifs?: object) => buildCompatible(poser(esc, modifs));
  const alerte = (niveau: string, esc: number, ...complements: string[]) =>
    ({ niveau, cle: `cal.esc.${niveau}_annonce`, parametres: { esc, moteur: 40 }, complements, manquants: ['esc courant_continu_a'] });

  it.each([[3, 'rouge'], [39.9, 'rouge'], [40, 'orange'], [47.9, 'orange']])('%s A annoncés : %s, nouveau texte, courant continu demandé', (courant_annonce_a, niveau) => {
    expect(reponse(avec({ courant_annonce_a }))).toEqual(alerte(niveau, courant_annonce_a));
  });

  it.each([48, 60, 120, 1e6])('%s A annoncés : « non vérifié », réponse identique à celle sans chiffre', (courant_annonce_a) => {
    expect(reponse(avec({ courant_annonce_a }))).toEqual(NON_VERIFIE);
    expect(controlerEsc(avec({ courant_annonce_a }))).toEqual(controlerEsc(avec({})));
  });

  it('courant du moteur pris sur sa fiche : la remarque reste sous l’alerte', () => {
    const fiche = { moteur: { courant_max_a: 40, poussee: undefined } };
    expect(reponse(avec({ courant_annonce_a: 39 }, fiche))).toEqual(alerte('rouge', 39, 'cal.esc.source_fiche'));
    expect(reponse(avec({ courant_annonce_a: 45 }, fiche))).toEqual(alerte('orange', 45, 'cal.esc.source_fiche'));
  });

  it('hélice plus gourmande que l’essai : aucune alerte en plus, le courant continu manque', () => {
    const gourmande = { moteur: { courant_max_a: 40 }, helice: { pales: 4 } };
    expect(reponse(avec({ courant_continu_a: 50 }, gourmande)).cle).toBe('cal.esc.non_verifie_helice');
    expect(reponse(avec({ courant_annonce_a: 50 }, gourmande))).toEqual(NON_VERIFIE);
  });

  it.each([30, 45, 60])('courant continu connu, %s A : le courant annoncé est ignoré, plus haut ou plus bas', (courant_continu_a) => {
    for (const courant_annonce_a of [3, 120]) {
      expect(controlerEsc(avec({ courant_continu_a, courant_annonce_a }))).toEqual(controlerEsc(avec({ courant_continu_a })));
    }
  });

  it('deux batteries : alerte gardée, avec la remarque ; sinon « non vérifié »', () => {
    const deux = (courant_annonce_a: number) => reponse(avecBatteries(2, poser({ courant_annonce_a })));
    expect(deux(39)).toEqual(alerte('rouge', 39, 'cal.batteries.alerte'));
    expect(deux(45)).toEqual(alerte('orange', 45, 'cal.batteries.alerte'));
    expect(controlerEsc(avecBatteries(2, poser({ courant_annonce_a: 60 })))).toEqual(controlerEsc(avecBatteries(2, poser({}))));
    expect(deux(60).niveau).toBe('non_verifie');
  });

  it('courant du moteur absent : comme sans chiffre, les deux données demandées', () => {
    for (const moteur of [{ courant_max_a: undefined, poussee: undefined }, null]) {
      expect(controlerEsc(avec({ courant_annonce_a: 5 }, { moteur }))).toEqual(controlerEsc(avec({}, { moteur })));
    }
  });

  it.each(NOMBRES_ILLISIBLES)('chiffre annoncé %s : comme sans chiffre', (_nom, courant_annonce_a) => {
    expect(controlerEsc(avec({ courant_annonce_a }))).toEqual(controlerEsc(avec({})));
  });

  it.each(NOMBRES_ILLISIBLES)('courant continu %s : le chiffre annoncé alerte', (_nom, courant_continu_a) => {
    expect(reponse(avec({ courant_continu_a, courant_annonce_a: 39 }))).toEqual(alerte('rouge', 39));
  });
});

it('ESC posé à part sans aucun chiffre, sur une carte qui en annonce un : « non vérifié »', () => {
  const build = buildCompatible({ esc: { courant_continu_a: undefined }, fc: { roles_integres: ['esc'], courant_annonce_a: 5 } });
  expect(reponse(build)).toEqual(NON_VERIFIE);
});

it.each([
  ['TAKER F722 AIO 35A, Hurricane 51433-3', 'fc-geprc-taker-f722-aio-35a-32bit', 'helice-gemfan-hurricane-51433-3'],
  ['« Vapor-D5 » des maquettes, BLS 35A Mini V2', 'esc-speedybee-bls-35a-mini-v2-4-en-1', 'helice-gemfan-hurricane-mck-51466-3'],
])('%s et XING2 2207 1855KV en 6S : rouge, 35 A pour 35,08 A', (_nom, esc, helice) => {
  const build = monter(...['moteur-iflight-xing2-2207-1855kv', helice, 'batterie-tattu-r-line-v6-6s-1300-160c-st', esc].map((id) => pieceParId(id)!));
  expect(reponse(build)).toMatchObject({ niveau: 'rouge', cle: 'cal.esc.rouge_annonce', parametres: { esc: 35, moteur: 35.08 } });
});

it('catalogue : jamais « ok », rouge et orange identiques au même courant, continu ; tout le reste « non vérifié »', () => {
  const moteurs = pieces.filter((p) => p.categorie === 'moteur');
  const helices = pieces.filter((p) => p.categorie === 'helice');
  const batteries = pieces.filter((p): p is PieceCatalogueDe<'batterie'> => p.categorie === 'batterie');
  const batterieDe = (s: number) => {
    const trouvee = batteries.find((b) => b.caracteristiques.s === s);
    return trouvee ?? { ...batteries[0], caracteristiques: { ...batteries[0].caracteristiques, s } };
  };
  const parMillionieme = (a: number) => Math.round(a * 1e6);
  const comptes: Record<string, number> = {};
  const faux: string[] = [];
  ANNONCES.forEach((piece, i) => {
    const { courant_annonce_a, ...reste } = piece.caracteristiques;
    const annonce = parMillionieme(courant_annonce_a!);
    const enContinu = { ...piece, caracteristiques: { ...reste, courant_continu_a: courant_annonce_a } };
    for (let s = reste.s_min!; s <= reste.s_max!; s += 1) {
      const batterie = batterieDe(s);
      moteurs.forEach((moteur, j) => {
        // Une hélice de la taille du moteur et une au hasard du rang ; toutes passent au fil des montages.
        const siennes = helices.filter((h) => h.classes.some((k) => moteur.classes.includes(k)));
        for (const helice of [siennes[(i + j + s) % siennes.length], helices[(7 * i + j + s) % helices.length]]) {
          const build = monter(moteur, helice, batterie, piece);
          const demande = courantMaxMoteur(build);
          // Le tableau de la fiche, réécrit.
          const attendu = !demande || annonce >= parMillionieme(1.2 * demande.courant_a) ? 'non_verifie' : annonce < parMillionieme(demande.courant_a) ? 'rouge' : 'orange';
          const { niveau, cle, manquants } = reponse(build);
          const continu = controlerEsc(monter(moteur, helice, batterie, enContinu)).niveau;
          comptes[`${continu} > ${niveau}`] = (comptes[`${continu} > ${niveau}`] ?? 0) + 1;
          const juste =
            niveau === attendu &&
            niveau === (continu === 'ok' ? 'non_verifie' : continu) &&
            manquants.includes('esc courant_continu_a') &&
            cle === (niveau === 'non_verifie' ? 'cal.esc.non_verifie' : `cal.esc.${niveau}_annonce`);
          if (!juste) faux.push(`${piece.id} ${moteur.id} ${helice.id} ${s}S : ${niveau}`);
        }
      });
    }
  });
  expect(faux).toEqual([]);
  // Les quatre cas sont vraiment rencontrés, et aucun autre n'existe : un « ok » ne sort jamais.
  expect(Object.keys(comptes).sort()).toEqual(['non_verifie > non_verifie', 'ok > non_verifie', 'orange > orange', 'rouge > rouge']);
  for (const nombre of Object.values(comptes)) expect(nombre).toBeGreaterThan(1000);
});

describe('données', () => {
  it('51 pièces avec un courant annoncé : 12 ESC (5 du 072) et 39 cartes, toutes sans courant continu et avec la réserve', () => {
    expect([ANNONCES.filter((p) => p.categorie === 'esc').length, ANNONCES.filter((p) => p.categorie === 'fc').length]).toEqual([12, 39]);
    for (const { id, caracteristiques, source } of ANNONCES) {
      expect([id, caracteristiques.courant_continu_a, source.reserves?.includes('courant_esc_ambigu')]).toEqual([id, undefined, true]);
    }
  });

  it('le chiffre est le plus haut de la remarque, hors pointe, total ou autre version ; ni le nom ni l’adresse n’en donnent de plus haut', () => {
    const IGNORES: Record<string, number[]> = {
      // Pointes écrites à part.
      'fc-iflight-blitz-whoop-f7-aio-55a': [65], 'fc-iflight-blitz-f411-1s-whoop': [6], 'fc-happymodel-crazyg473-v1-0': [6],
      'esc-hglrc-65a-6s-8bit-4-en-1': [80], 'esc-rush-blade-60a-extreme-4-en-1': [80],
      // Total des quatre sorties, tenu 30 secondes : 4 × 35 A.
      'esc-speedybee-bls-35a-mini-v2-4-en-1': [140], 'esc-speedybee-blheli-s-35a-mini-4-en-1': [140],
      // Total écrit comme tel, qui n'est pas quatre fois le courant continu de 7 A (041-5).
      'fc-tbs-lucid-aio-1-2s': [24],
      // Une page pour deux versions : pointes, ligne « Peak Current » comprise, et courant de la CNC pour la standard.
      'fc-speedybee-f405-aio-v2-35a': [40, 45, 140, 160, 180], 'fc-speedybee-f405-aio-v2-40a': [45, 140, 160, 180],
    };
    const amperes = (texte: string) => [...texte.replace(/(\d+) et (?=\d+ A\b)/g, '$1 A et ').matchAll(/(\d+) ?A(?![a-z])/gi)].map(([, a]) => Number(a));
    for (const { id, nom, caracteristiques, source } of ANNONCES) {
      const ignores = IGNORES[id] ?? [];
      const remarque = amperes(source.remarque ?? '');
      expect([id, ignores.filter((a) => !remarque.includes(a))]).toEqual([id, []]);
      expect([id, Math.max(...remarque.filter((a) => !ignores.includes(a)))]).toEqual([id, caracteristiques.courant_annonce_a]);
      const ailleurs = [...amperes(nom), ...amperes(source.url ?? '')].filter((a) => !ignores.includes(a));
      expect([id, Math.max(caracteristiques.courant_annonce_a!, ...ailleurs)]).toEqual([id, caracteristiques.courant_annonce_a]);
    }
  });

  it('deux cartes sans aucun chiffre relevé : page introuvable sur un site lisible (BUG-011)', () => {
    const sans = AVEC_ESC.filter(({ caracteristiques: c }) => c.courant_continu_a === undefined && c.courant_annonce_a === undefined);
    expect(sans.map((p) => p.id).sort()).toEqual([
      'fc-betafpv-f4-aio-1s-frsky-futaba', 'fc-fractal-engineering-sp8-1s-rev-03',
    ]);
  });

  // [courant continu par moteur prouvé, courant seulement annoncé], d'après les pages relues le 2026-12-27.
  it.each([
    ['fc-happymodel-x12-elrs', 12, undefined], ['fc-hdzero-aio5', 5, undefined],
    ['fc-betafpv-matrix-1s-g4-5in1-ii-a-souder', undefined, 12], ['fc-betafpv-matrix-1s-g4-5in1-ii-avec-connecteurs', undefined, 12],
    ['fc-betafpv-matrix-1s-4in1', undefined, 12], ['fc-newbeedrone-beebrain-blv5', undefined, 18],
    ['fc-newbeedrone-hummingbird-racespec-v2', undefined, 18], ['fc-newbeedrone-beebrain-hd-g4', undefined, 20],
  ])('BUG-011, %s : %s A prouvés, %s A annoncés, source lue citée', (id, continu, annonce) => {
    const { caracteristiques: c, source } = AVEC_ESC.find((p) => p.id === id)!;
    expect([c.courant_continu_a, c.courant_annonce_a]).toEqual([continu, annonce]);
    expect(source.urls_complementaires).toHaveLength(1);
  });
});
