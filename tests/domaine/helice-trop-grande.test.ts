/**
 * Hélice plus grande que celles prévues pour le moteur (PO, 2026-12-26, BUG-023) et que celles de ses essais (PO,
 * 2026-12-27, BUG-039) : le courant de la fiche ne suffit plus à dire « ok ». Les valeurs attendues viennent des fiches.
 * Moteur de whoop sans essai : la limite du « ok » est plus basse (071), voir `whoop-helice-plus-grande.test.ts`.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { classeQuad, type PieceCatalogueDe } from '@/catalogue/schema';
import { courantPrudent } from '@/domaine/calcul/courant-prudent';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { controlerDecharge, controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import { DIAMETRE_MAX_PAR_TAILLE_PO } from '@/domaine/parametres';

import { avecBatteries, avecTailles, buildCompatible } from '../jeux/compatibilite';

const MAXIMUMS: Record<string, number> = { '65mm': 1.4, '75mm': 1.8, '2po': 2.1, '2.5po': 2.6, '3po': 3.1, '3.5po': 3.7, '5po': 5.3, '7po': 7.4 };
/** Sans essai, un moteur de whoop n'a plus de « ok » au-dessus de sa plus petite taille annoncée (071). */
const WHOOP_SANS_ESSAI: Record<string, number> = { '65mm': 1.22, '75mm': 1.6 };
const { pieces } = chargerCatalogue();
const deCategorie = <C extends 'moteur' | 'helice'>(categorie: C) => pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);

function controler(build: BuildResolu) {
  const resultats = controlerCompatibilite(build);
  return (['esc', 'decharge'] as const).map((nom) => resultats.find((r) => r.controle === nom)!);
}
const niveaux = (build: BuildResolu) => controler(build).map((r) => [r.niveau, r.message.cle.split('.')[2]]);
const OK = [['ok', 'ok'], ['ok', 'ok']];
const GRANDE = [['non_verifie', 'non_verifie_helice_grande'], ['non_verifie', 'non_verifie_helice_grande']];
const PLUS_GRANDE = [['non_verifie', 'non_verifie_helice'], ['non_verifie', 'non_verifie_helice']];
/** Résultat attendu jusqu'à la plus grande hélice permise : « ok », sauf entre les deux limites d'un whoop. */
const permise = (taille: string) => (WHOOP_SANS_ESSAI[taille] ? PLUS_GRANDE : OK);

/** Build du pilote, 40 A annoncés sans essai : ESC et batterie largement suffisants. */
const sansEssai = (helice: object = {}, moteur: object = {}) =>
  buildCompatible({ moteur: { poussee: undefined, courant_max_a: 40, ...moteur }, helice, esc: { courant_continu_a: 100 }, batterie: { c: 200 } });

it('chaque taille du catalogue a son diamètre maximal', () => {
  expect(DIAMETRE_MAX_PAR_TAILLE_PO).toEqual(MAXIMUMS);
  expect(Object.keys(DIAMETRE_MAX_PAR_TAILLE_PO).sort()).toEqual([...classeQuad.options].sort());
});

it.each(Object.entries(MAXIMUMS))('moteur %s : %f pouces passe, 0,1 de plus est refusé', (taille, max) => {
  const avec = (diametre_po: number) => avecTailles(sansEssai({ diametre_po }), { moteur: [taille] });
  const okJusqua = WHOOP_SANS_ESSAI[taille] ?? max;
  expect(niveaux(avec(okJusqua))).toEqual(OK);
  expect(controler(avec(okJusqua)).map((r) => r.complements.map((c) => c.cle))).toEqual([['cal.esc.source_fiche'], ['cal.esc.source_fiche']]);
  expect(niveaux(avec(max))).toEqual(permise(taille));
  expect(niveaux(avec(max + 0.1))).toEqual(GRANDE);
});

it.each(Object.entries(MAXIMUMS))('moteur %s, limite de %f pouces : un centième de chaque côté, et valeur convertie des millimètres', (taille, max) => {
  const avec = (diametre_po: number) => niveaux(avecTailles(sansEssai({ diametre_po }), { moteur: [taille] }));
  const mm = Number((max * 25.4).toFixed(2));
  expect([avec(max - 0.01), avec(max + 0.01), avec(mm / 25.4), avec((mm + 0.1) / 25.4)]).toEqual([permise(taille), GRANDE, permise(taille), GRANDE]);
});

it('whoops : 31 mm passe en 65 mm, 40 mm en 75 mm seulement ; 35 et 45 mm n’y sont pas trop grandes, mais plus « ok » (071)', () => {
  const avec = (mm: number, taille: string) => niveaux(avecTailles(sansEssai({ diametre_po: mm / 25.4 }), { moteur: [taille] }));
  expect([avec(31, '65mm'), avec(40, '65mm'), avec(40, '75mm'), avec(51, '75mm')]).toEqual([OK, GRANDE, OK, GRANDE]);
  expect([avec(35, '65mm'), avec(45, '65mm'), avec(45, '75mm')]).toEqual([PLUS_GRANDE, GRANDE, PLUS_GRANDE]);
});

it('refus : chiffres du build, aucun complément, rien à compléter', () => {
  const [esc, decharge] = controler(avecTailles(sansEssai(), { moteur: ['3po'] }));
  expect(esc).toEqual({ controle: 'esc', niveau: 'non_verifie', complements: [], manquants: [], message: { cle: 'cal.esc.non_verifie_helice_grande', parametres: { esc: 100, moteur: 40 } } });
  expect(decharge).toEqual({ controle: 'decharge', niveau: 'non_verifie', complements: [], manquants: [], message: { cle: 'cal.decharge.non_verifie_helice_grande', parametres: { batterie_a: 260, moteurs_a: 160, nombre: 4 } } });
});

it('plusieurs tailles : seule la plus grande du moteur compte, quel que soit l’ordre', () => {
  for (const moteur of [['5po', '3po'], ['3po', '5po']]) expect(niveaux(avecTailles(sansEssai(), { moteur }))).toEqual(OK);
});

it('une alerte reste une alerte : rouge et orange ne deviennent jamais « non vérifié »', () => {
  const alerte = (esc_a: number) => {
    const build = buildCompatible({ moteur: { poussee: undefined, courant_max_a: 40 }, esc: { courant_continu_a: esc_a }, batterie: { c: 50 } });
    return controler(avecTailles(build, { moteur: ['3po'] })).map((r) => [r.niveau, r.complements[0]?.cle]);
  };
  expect(alerte(30)).toEqual([['rouge', 'cal.esc.source_fiche'], ['orange', 'cal.esc.source_fiche']]);
  expect(alerte(45)).toEqual([['orange', 'cal.esc.source_fiche'], ['orange', 'cal.esc.source_fiche']]);
});

describe('ordre des refus', () => {
  const petit = { moteur: ['3po'] };
  it('S inconnu, hélice absente, vol 3D et pales inconnues passent avant la taille', () => {
    const cle = (build: BuildResolu) => controler(avecTailles(build, petit))[0]!.message.cle;
    const de = (modifs: Parameters<typeof buildCompatible>[0]) => cle(buildCompatible({ moteur: { poussee: undefined, courant_max_a: 40 }, ...modifs }));
    expect([de({ batterie: { s: undefined } }), de({ helice: null }), de({ helice: { profil_3d: true } }), de({ helice: { pales: undefined } })]).toEqual([
      'cal.esc.non_verifie_s', 'cal.helice.a_choisir', 'cal.helice.non_comparable_3d', 'cal.helice.non_comparable',
    ]);
  });

  it('trop grande et 6 pales, ESC trop juste pour elles : seul le texte sur la taille', () => {
    expect(niveaux(avecTailles(sansEssai({ pales: 6 }), petit))).toEqual(GRANDE);
    expect(niveaux(avecTailles(sansEssai({ pales: 6 }), { moteur: ['5po'] }))[1]).toEqual(['non_verifie', 'non_verifie_helice']);
  });

  it('plusieurs batteries : leur explication reste la seule', () => {
    const build = avecBatteries(2, { moteur: { poussee: undefined, courant_max_a: 40 }, esc: { courant_continu_a: 100 } });
    expect(niveaux(avecTailles(build, petit))[0]).toEqual(['non_verifie', 'non_verifie']);
  });
});

describe('hélice sans diamètre connu : ses tailles le remplacent', () => {
  const sansDiametre = (moteur: string[] | undefined, helice: string[] | undefined) =>
    controler(avecTailles(sansEssai({ diametre_po: undefined }), { moteur, helice }));
  it('une taille convient ; toutes trop grandes ; aucune connue', () => {
    expect(sansDiametre(['3.5po'], ['5po', '3.5po']).map((r) => r.niveau)).toEqual(['ok', 'ok']);
    expect(sansDiametre(['3po'], ['5po', '3.5po']).map((r) => r.message.cle)).toEqual(['cal.esc.non_verifie_helice_grande', 'cal.decharge.non_verifie_helice_grande']);
    for (const resultat of sansDiametre(['3po'], undefined)) {
      expect(resultat).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.helice.non_comparable' }, manquants: [{ role: 'helice', donnee: 'diametre_po' }] });
    }
  });
});

describe('moteur du pilote, sans taille', () => {
  it('« ok » gardé avec la remarque, même avec une grande hélice ; en alerte, l’ancien texte', () => {
    const complements = (build: BuildResolu) => controler(build).map((r) => [r.niveau, r.complements.map((c) => c.cle)]);
    const remarque = ['ok', ['cal.esc.source_fiche_sans_taille']];
    expect(complements(sansEssai())).toEqual([remarque, remarque]);
    expect(complements(sansEssai({ diametre_po: 7 }))).toEqual([remarque, remarque]);
    expect(complements(avecTailles(sansEssai(), { moteur: [] }))).toEqual([remarque, remarque]);
    expect(complements(buildCompatible({ moteur: { poussee: undefined, courant_max_a: 70 }, batterie: { c: 50 } }))).toEqual([
      ['rouge', ['cal.esc.source_fiche']], ['orange', ['cal.esc.source_fiche']],
    ]);
  });

  // Complément du PO, 2026-12-26 : sans taille de moteur, le diamètre ne pourrait être comparé à rien.
  it('diamètre de l’hélice connu ou non : même résultat ; pales inconnues : « non vérifié »', () => {
    const connu = controler(sansEssai({ diametre_po: 5.1 }));
    expect(connu.map((r) => [r.niveau, r.complements.map((c) => c.cle)])).toEqual([['ok', ['cal.esc.source_fiche_sans_taille']], ['ok', ['cal.esc.source_fiche_sans_taille']]]);
    expect(controler(sansEssai({ diametre_po: undefined }))).toEqual(connu);
    expect(controler(avecTailles(sansEssai({ diametre_po: undefined }), { helice: ['5po'] }))).toEqual(connu);
    for (const diametre_po of [5.1, undefined]) {
      expect(niveaux(sansEssai({ diametre_po, pales: undefined }))).toEqual([['non_verifie', 'non_comparable'], ['non_verifie', 'non_comparable']]);
    }
  });

  it('avec un essai utilisable, rien ne change', () => {
    const [esc] = controler(buildCompatible({ helice: { diametre_po: 5 } }));
    expect(esc).toMatchObject({ niveau: 'ok', complements: [{ cle: 'cal.esc.source_fiche' }] });
  });
});

describe('catalogue entier, ESC et batterie sans limite', () => {
  const build = (moteur: PieceCatalogueDe<'moteur'>, helice: PieceCatalogueDe<'helice'>, s: number): BuildResolu => {
    const inventee = (categorie: string, caracteristiques: object) => ({ role: categorie, quantite: 1, piece: { id: categorie, categorie, nom: categorie, caracteristiques } });
    const lignes = [
      { role: 'moteur', quantite: 4, piece: moteur }, { role: 'helice', quantite: 4, piece: helice },
      inventee('esc', { courant_continu_a: 1e6 }), inventee('batterie', { s, capacite_mah: 1e6, c: 1000 }),
    ];
    return { id: 'essai', nom: 'essai', lignes: lignes as unknown as LigneBuild[] };
  };
  const moteurs = deCategorie('moteur').filter((m) => m.caracteristiques.courant_max_a && !m.caracteristiques.poussee);
  /** Diamètre, ou celui des tailles des deux hélices qui ne le publient pas. */
  const diametre = (h: PieceCatalogueDe<'helice'>) => h.caracteristiques.diametre_po ?? Math.min(...h.classes.map((c) => MAXIMUMS[c]!));

  it('aucun « ok » au-dessus du diamètre maximal ; en dessous, refusé seulement au-dessus de la plus petite taille d’un whoop', () => {
    const helices = deCategorie('helice').filter((h) => h.caracteristiques.pales && !h.caracteristiques.profil_3d);
    expect([moteurs.length > 60, helices.length > 140]).toEqual([true, true]);
    const vus = new Map<string, number>();
    for (const moteur of moteurs) {
      const max = Math.max(...moteur.classes.map((c) => MAXIMUMS[c]!));
      const whoop = Math.min(...moteur.classes.map((c) => WHOOP_SANS_ESSAI[c] ?? Infinity));
      for (const helice of helices) {
        for (const s of [1, 2, 4, 6].filter((n) => n <= (moteur.caracteristiques.s_max ?? 8))) {
          for (const [niveau, cle] of niveaux(build(moteur, helice, s))) {
            const cas = `${diametre(helice) > max ? 'trop grande' : diametre(helice) > whoop ? 'whoop, plus grande' : 'prévue'} : ${niveau} ${cle}`;
            vus.set(cas, (vus.get(cas) ?? 0) + 1);
          }
        }
      }
    }
    expect([...vus.keys()].sort()).toEqual(['prévue : ok ok', 'trop grande : non_verifie non_verifie_helice_grande', 'whoop, plus grande : non_verifie non_verifie_helice']);
  });

  it.each([
    ['helice-gemfan-sbang-4934-3', ['5po'], ['3.5po']],
    ['helice-gemfan-d90s', ['3.5po'], ['3po']],
  ])('%s, sans diamètre publié', (id, accepte, refuse) => {
    const helice = deCategorie('helice').find((h) => h.id === id)!;
    expect(helice.caracteristiques.diametre_po).toBeUndefined();
    const plusGrande = (tailles: string[]) => moteurs.find((m) => tailles.includes([...m.classes].sort((a, b) => MAXIMUMS[b]! - MAXIMUMS[a]!)[0]!))!;
    expect(niveaux(build(plusGrande(accepte), helice, 4))).toEqual(OK);
    expect(niveaux(build(plusGrande(refuse), helice, 4))).toEqual(GRANDE);
  });
});

/** Pièces du catalogue, sauf l'ESC et la batterie, inventés. */
const inventee = (categorie: string, caracteristiques: object) => ({ id: categorie, categorie, nom: categorie, caracteristiques });
const monter = (moteur: object, helice: object, s: number, { esc_a = 1e6, capacite_mah = 1e6, c = 1000 } = {}) => ({
  id: 'essai', nom: 'essai',
  lignes: [
    { role: 'moteur', quantite: 4, piece: moteur }, { role: 'helice', quantite: 4, piece: helice },
    { role: 'esc', quantite: 1, piece: inventee('esc', { courant_continu_a: esc_a }) },
    { role: 'batterie', quantite: 1, piece: inventee('batterie', { s, capacite_mah, c }) },
  ],
}) as unknown as BuildResolu;

describe('moteur avec essai (BUG-039) : exemples du PO', () => {
  const moteurDe = (id: string) => deCategorie('moteur').find((m) => m.id === `moteur-${id}`)!;
  const heliceDe = (id: string) => deCategorie('helice').find((h) => h.id === `helice-${id}`)!;
  const [F1204, F1303, DYH1408, C224] = ['t-motor-f1204-5000kv', 't-motor-f1303-5000kv', 't-motor-dyh1408-3988kv', 'axisflying-c224-1900kv'];
  const [T5X2, T35X2, HQ3X3] = ['hqprop-durable-t5x2x3', 'hqprop-durable-t3-5x2x3', 'hqprop-3x3x3'];

  // M1002 : 9,10 A et non 10,67 A comme dans la fiche, qui partait des 5,16 A annoncés au lieu des 4,4 A de l'essai.
  it.each<[string, number, string, number, number, string]>([
    [F1204, 2, T5X2, 30.03, 40, 'grande'],
    [F1204, 2, T35X2, 10.3, 15, 'grande'],
    [F1204, 2, 'hqprop-durable-t3x2x3', 6.49, 8, 'ok'],
    [F1303, 3, T35X2, 13.14, 20, 'grande'],
    [DYH1408, 4, 'hqprop-durable-t3-5x2-5x3', 40.63, 50, 'grande'],
    [DYH1408, 4, HQ3X3, 27.41, 35, 'ok'],
    [DYH1408, 4, HQ3X3, 27.41, 30, 'gourmande'],
    [C224, 6, T5X2, 46.94, 60, 'grande'],
    [C224, 6, 'hqprop-dt90mmx4', 19.32, 35, 'ok'],
    ['t-motor-m1002-18000kv', 1, 'gemfan-hurricane-2009-3', 9.1, 20, 'grande'],
    ['betafpv-0702-champion-2026-36000kv', 1, 'gemfan-1609-4', 22.92, 30, 'grande'],
  ])('ESC : %s en %iS, %s', (idMoteur, s, idHelice, prudent_a, esc_a, attendu) => {
    const moteur = moteurDe(idMoteur);
    // Sans taille annoncée, aucune limite ne joue : c'est le résultat d'avant.
    const avant = monter({ ...moteur, classes: undefined }, heliceDe(idHelice), s, { esc_a });
    expect(Math.abs(courantPrudent(avant, 0).courant_a - prudent_a)).toBeLessThan(0.0051);
    const resultat = controler(monter(moteur, heliceDe(idHelice), s, { esc_a }))[0]!;
    if (attendu !== 'grande') {
      expect(resultat).toEqual(controler(avant)[0]);
      expect([resultat.niveau, resultat.message.cle]).toEqual(attendu === 'ok' ? ['ok', 'cal.esc.ok'] : ['non_verifie', 'cal.esc.non_verifie_helice']);
      return;
    }
    expect(controler(avant)[0]!.niveau).toBe('ok');
    expect(resultat).toEqual({
      controle: 'esc', niveau: 'non_verifie', complements: [], manquants: [],
      message: { cle: 'cal.esc.non_verifie_helice_grande', parametres: { esc: esc_a, moteur: moteur.caracteristiques.courant_max_a } },
    });
  });

  it('décharge : « ok » refusé, et le « non vérifié » du palier redevient orange', () => {
    const decharge = (id: string, helice: string, batterie: { capacite_mah: number; c: number }) =>
      [undefined, moteurDe(id).classes].map((classes) => controler(monter({ ...moteurDe(id), classes }, heliceDe(helice), 2, batterie))[1]!);
    const [avant, apres] = decharge(F1204, T5X2, { capacite_mah: 1300, c: 100 });
    expect(avant!.niveau).toBe('ok');
    expect(apres).toEqual({
      controle: 'decharge', niveau: 'non_verifie', complements: [], manquants: [],
      message: { cle: 'cal.decharge.non_verifie_helice_grande', parametres: { batterie_a: 130, moteurs_a: 24, nombre: 4 } },
    });
    const palier = decharge(F1303, T35X2, { capacite_mah: 580, c: 50 });
    expect(palier.map((r) => [r.niveau, r.message.cle, r.message.parametres?.moteurs_a])).toEqual([
      ['non_verifie', 'cal.decharge.proche', 29.8], ['orange', 'cal.decharge.insuffisante', 29.8],
    ]);
  });
});

describe('moteur avec essai (BUG-039) : limite', () => {
  const essai = (s: number, diametre_po: number | undefined, autres: object = {}, courant_a = 20) =>
    ({ s, helice: { diametre_po, pas_po: 2, pales: 3, ...autres }, points: [{ gaz_pct: 100, poussee_g: 300, courant_a }] });
  const avec = (poussee: object[], helice: object, options = {}, classes = ['3po'], courant_max_a = 20) =>
    monter({ ...inventee('moteur', { kv: 4000, courant_max_a, s_max: 6, poussee }), classes }, inventee('helice', { pas_po: 2, pales: 3, ...helice }), 4, options);

  it('moteur inventé du PO : essai en 3,5 pouces, compris ; 3,6 refusé', () => {
    const esc = (helice: object) => niveaux(avec([essai(4, 3.5)], helice, { esc_a: 40 }))[0];
    expect(esc({ diametre_po: 3.5, pas_po: 2.5 })).toEqual(['ok', 'ok']);
    expect(esc({ diametre_po: 3.6 })).toEqual(GRANDE[0]);
  });

  it.each([
    ['essai plus petit que la taille : la taille décide', [essai(4, 2.5)], 3.1],
    ['essai plus grand : il décide, sans marge', [essai(4, 3.5)], 3.5],
    ['plusieurs essais : le plus grand', [essai(4, 2.5), essai(4, 3.5)], 3.5],
    ['essai à plus de S : retenu', [essai(6, 3.5, {}, 30)], 3.5],
    ['essai à moins de S : ignoré', [essai(3, 3.5), essai(4, 2.5)], 3.1],
    ['essai de vol 3D : ignoré', [essai(4, 3.5, { profil_3d: true }), essai(4, 2.5)], 3.1],
    ['essai sans diamètre : ignoré', [essai(4, undefined, {}, 10), essai(4, 2.5)], 3.1],
  ])('%s', (_cas, poussee, limite) => {
    // Pas de 2,1 : jamais l'essai exact.
    const a = (diametre_po: number) => niveaux(avec(poussee, { diametre_po, pas_po: 2.1 }));
    expect([a(limite), a((limite * 25.4) / 25.4), a(limite + 0.01)]).toEqual([OK, OK, GRANDE]);
  });

  it('bruit des décimales de l’essai ou de l’hélice : sans effet sur la limite', () => {
    const bruit = 3.4 + 0.1 + 4e-16;
    expect(bruit).toBeGreaterThan(3.5);
    expect(niveaux(avec([essai(4, 3.5)], { diametre_po: bruit, pas_po: 2.1 }))).toEqual(OK);
    expect(niveaux(avec([essai(4, 3.5 - 5e-16)], { diametre_po: 3.5, pas_po: 2.1 }))).toEqual(OK);
  });

  it('essai exact, au-dessus de la taille annoncée : inchangé', () => {
    expect(controler(avec([essai(4, 5)], { diametre_po: 5 })).map((r) => [r.niveau, r.complements])).toEqual([['ok', []], ['ok', []]]);
  });

  it('dimension manquante : demandée d’abord ; sous 2 pouces, le pas supposé n’évite pas la limite à l’ESC', () => {
    const lus = (build: BuildResolu) => controler(build).map((r) => [r.message.cle.replace('cal.', ''), ...r.manquants.map((m) => m.donnee)].join(' '));
    expect(lus(avec([essai(4, 2.5)], { diametre_po: 3.6, pas_po: undefined }))).toEqual(['helice.non_comparable pas_po', 'helice.non_comparable pas_po']);
    // Pas de 2,1 : l'essai est fait avec une autre hélice.
    expect(lus(avec([essai(4, 2.5)], { diametre_po: undefined, pas_po: 2.1 }))).toEqual(['helice.non_comparable diametre_po', 'helice.non_comparable diametre_po']);
    expect(lus(avec([essai(4, 1.2)], { diametre_po: 1.57, pas_po: undefined }, {}, ['65mm']))).toEqual(['esc.non_verifie_helice_grande', 'helice.non_comparable pas_po']);
  });

  it('hélice de vol 3D : seul son essai 3D relève la limite', () => {
    const a = (poussee: object[], diametre_po: number) => niveaux(avec(poussee, { diametre_po, pas_po: 2.1, profil_3d: true }));
    const essai3d = (diametre_po: number) => essai(4, diametre_po, { profil_3d: true });
    expect([a([essai3d(3.5)], 3.5), a([essai3d(3.5)], 3.51)]).toEqual([OK, GRANDE]);
    expect(a([essai3d(2.5), essai(4, 5)], 3.5)).toEqual(GRANDE);
  });

  it('rouge et orange gardés ; moteur sans taille annoncée : aucune limite', () => {
    const grande = { diametre_po: 5 };
    expect(niveaux(avec([essai(4, 2.5)], grande, { esc_a: 19, capacite_mah: 1000, c: 60 })).map(([n]) => n)).toEqual(['rouge', 'orange']);
    expect(niveaux(avec([essai(4, 2.5)], grande, { esc_a: 23 }))[0]![0]).toBe('orange');
    expect(niveaux(avec([essai(4, 2.5)], grande, {}, []))).toEqual(OK);
  });
});

it('catalogue, moteurs avec essai (BUG-039) : aucun « ok » sur la fiche au-dessus de la limite, rien ne change jusqu’à elle', () => {
  const vus = { sous: 0, dessus: 0 };
  const faux: string[] = [];
  for (const moteur of deCategorie('moteur').filter((m) => m.caracteristiques.courant_max_a && m.caracteristiques.poussee)) {
    const taille = Math.max(...moteur.classes.map((c) => MAXIMUMS[c]!));
    for (const s of [1, 2, 3, 4, 6]) {
      const essais = moteur.caracteristiques.poussee!.filter((e) => e.s >= s && !e.helice.profil_3d).map((e) => e.helice.diametre_po);
      if (essais.length === 0) continue;
      const limite = Math.max(taille, ...essais);
      for (const helice of deCategorie('helice').filter((h) => h.caracteristiques.diametre_po && !h.caracteristiques.profil_3d)) {
        // ESC et batterie sans limite : le cas le plus favorable à un « ok ».
        const [apres, avant] = [moteur, { ...moteur, classes: undefined }].map((m) => [controlerEsc, controlerDecharge].map((c) => c(monter(m, helice, s))));
        const dessus = helice.caracteristiques.diametre_po! > limite;
        vus[dessus ? 'dessus' : 'sous'] += 1;
        const juste = dessus ? apres!.every((r) => r.niveau !== 'ok' || !r.complements?.length) : JSON.stringify(apres) === JSON.stringify(avant);
        if (!juste) faux.push(`${moteur.id} ${s}S ${helice.id}`);
      }
    }
  }
  expect(faux).toEqual([]);
  expect(Math.min(vus.sous, vus.dessus)).toBeGreaterThan(1000);
});
