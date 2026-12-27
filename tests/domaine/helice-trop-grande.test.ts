/**
 * Moteur sans essai utilisable et hélice plus grande que celles prévues pour lui (PO, 2026-12-26, BUG-023) : le
 * courant de la fiche ne suffit plus à dire « ok ». Les valeurs attendues viennent de la fiche du ticket.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { classeQuad, type PieceCatalogueDe } from '@/catalogue/schema';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import { DIAMETRE_MAX_PAR_TAILLE_PO } from '@/domaine/parametres';

import { avecBatteries, avecTailles, buildCompatible } from '../jeux/compatibilite';

const MAXIMUMS: Record<string, number> = { '65mm': 1.4, '75mm': 1.8, '2po': 2.1, '2.5po': 2.6, '3po': 3.1, '3.5po': 3.7, '5po': 5.3, '7po': 7.4 };
const { pieces } = chargerCatalogue();
const deCategorie = <C extends 'moteur' | 'helice'>(categorie: C) => pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);

function controler(build: BuildResolu) {
  const resultats = controlerCompatibilite(build);
  return (['esc', 'decharge'] as const).map((nom) => resultats.find((r) => r.controle === nom)!);
}
const niveaux = (build: BuildResolu) => controler(build).map((r) => [r.niveau, r.message.cle.split('.')[2]]);
const OK = [['ok', 'ok'], ['ok', 'ok']];
const GRANDE = [['non_verifie', 'non_verifie_helice_grande'], ['non_verifie', 'non_verifie_helice_grande']];

/** Build du pilote, 40 A annoncés sans essai : ESC et batterie largement suffisants. */
const sansEssai = (helice: object = {}, moteur: object = {}) =>
  buildCompatible({ moteur: { poussee: undefined, courant_max_a: 40, ...moteur }, helice, esc: { courant_continu_a: 100 }, batterie: { c: 200 } });

it('chaque taille du catalogue a son diamètre maximal', () => {
  expect(DIAMETRE_MAX_PAR_TAILLE_PO).toEqual(MAXIMUMS);
  expect(Object.keys(DIAMETRE_MAX_PAR_TAILLE_PO).sort()).toEqual([...classeQuad.options].sort());
});

it.each(Object.entries(MAXIMUMS))('moteur %s : %f pouces passe, 0,1 de plus est refusé', (taille, max) => {
  const avec = (diametre_po: number) => avecTailles(sansEssai({ diametre_po }), { moteur: [taille] });
  expect(niveaux(avec(max))).toEqual(OK);
  expect(controler(avec(max)).map((r) => r.complements.map((c) => c.cle))).toEqual([['cal.esc.source_fiche'], ['cal.esc.source_fiche']]);
  expect(niveaux(avec(max + 0.1))).toEqual(GRANDE);
});

it.each(Object.entries(MAXIMUMS))('moteur %s, limite de %f pouces : un centième de chaque côté, et valeur convertie des millimètres', (taille, max) => {
  const avec = (diametre_po: number) => niveaux(avecTailles(sansEssai({ diametre_po }), { moteur: [taille] }));
  const mm = Number((max * 25.4).toFixed(2));
  expect([avec(max - 0.01), avec(max + 0.01), avec(mm / 25.4), avec((mm + 0.1) / 25.4)]).toEqual([OK, GRANDE, OK, GRANDE]);
});

it('whoops : 35 mm passe en 65 mm, 45 mm en 75 mm seulement', () => {
  const avec = (mm: number, taille: string) => niveaux(avecTailles(sansEssai({ diametre_po: mm / 25.4 }), { moteur: [taille] }));
  expect([avec(35, '65mm'), avec(45, '65mm'), avec(45, '75mm'), avec(51, '75mm')]).toEqual([OK, GRANDE, OK, GRANDE]);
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

  it('aucun « ok » au-dessus du diamètre maximal ; en dessous, jamais refusé pour sa taille', () => {
    const helices = deCategorie('helice').filter((h) => h.caracteristiques.pales && !h.caracteristiques.profil_3d);
    expect([moteurs.length > 60, helices.length > 140]).toEqual([true, true]);
    const vus = new Map<string, number>();
    for (const moteur of moteurs) {
      const max = Math.max(...moteur.classes.map((c) => MAXIMUMS[c]!));
      for (const helice of helices) {
        for (const s of [1, 2, 4, 6].filter((n) => n <= (moteur.caracteristiques.s_max ?? 8))) {
          for (const [niveau, cle] of niveaux(build(moteur, helice, s))) {
            const cas = `${diametre(helice) > max ? 'trop grande' : 'prévue'} : ${niveau} ${cle}`;
            vus.set(cas, (vus.get(cas) ?? 0) + 1);
          }
        }
      }
    }
    expect([...vus.keys()].sort()).toEqual(['prévue : ok ok', 'trop grande : non_verifie non_verifie_helice_grande']);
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
