/**
 * Moteur de whoop sans essai utilisable : jamais « ok » au-dessus de sa plus petite taille annoncée (porteur, pilote,
 * 2026-12-28, ticket 071, S1). Les valeurs attendues viennent de la fiche.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { controlerDecharge, controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu } from '@/domaine/modele/build';
import { DIAMETRE_MAX_PAR_TAILLE_PO, DIAMETRE_WHOOP_SANS_ESSAI_PO } from '@/domaine/parametres';

const { pieces } = chargerCatalogue();
const deCategorie = <C extends 'moteur' | 'helice'>(categorie: C) => pieces.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie);

const piece = (categorie: string, caracteristiques: object, classes?: readonly string[]) => ({ id: categorie, categorie, nom: categorie, caracteristiques, classes });
const monter = (moteur: object, helice: object, s: number, { esc_a = 1e6, batterie_a = 1e6 } = {}) => ({
  id: 'essai', nom: 'essai',
  lignes: [
    { role: 'moteur', quantite: 4, piece: moteur }, { role: 'helice', quantite: 4, piece: helice },
    { role: 'esc', quantite: 1, piece: piece('esc', { courant_continu_a: esc_a }) },
    { role: 'batterie', quantite: 1, piece: piece('batterie', { s, capacite_mah: 1000, c: batterie_a }) },
  ],
}) as unknown as BuildResolu;

const juger = (build: BuildResolu) => [controlerEsc(build), controlerDecharge(build)];
const lus = (build: BuildResolu) => juger(build).map((v) => `${v.niveau} ${v.message.cle.replace('cal.', '')}`);
const OK = ['ok esc.ok', 'ok decharge.ok'];
const PLUS_GRANDE = ['non_verifie esc.non_verifie_helice', 'non_verifie decharge.non_verifie_helice'];
const TROP_GRANDE = ['non_verifie esc.non_verifie_helice_grande', 'non_verifie decharge.non_verifie_helice_grande'];

/** Moteur sans essai, 5 A sur sa fiche. */
const moteur = (classes: readonly string[] | undefined, autres: object = {}) => piece('moteur', { kv: 18000, courant_max_a: 5, s_max: 2, ...autres }, classes);
const helice = (diametre_po: number | undefined, autres: object = {}) => piece('helice', { diametre_po, pas_po: 1, pales: 3, ...autres });
const essai = (s: number, diametre_po: number, autres: object = {}) => ({ s, helice: { diametre_po, pas_po: 1, pales: 3, ...autres }, points: [{ gaz_pct: 100, poussee_g: 30, courant_a: 4 }] });

describe('limite', () => {
  it.each([
    // 31 mm = 1,2205 pouce ; 1,6 pouce = 40,64 mm, écriture courante d'une 40 mm.
    ['65 mm', ['65mm'], [1.2, 1.22, 31 / 25.4, 1.2205], [1.23, 1.25, 1.38, 1.4]],
    ['75 mm', ['75mm'], [1.22, 1.4, 1.57, 40 / 25.4, 1.6], [1.61, 1.77, 1.8]],
    ['65 et 75 mm', ['65mm', '75mm'], [1.2, 1.22], [1.4, 1.57, 1.6, 1.8]],
    ['ordre inverse', ['75mm', '65mm'], [1.2, 1.22], [1.4, 1.57, 1.6, 1.8]],
    ['75 mm et 2 pouces', ['75mm', '2po'], [1.57, 1.6], [1.8, 1.98, 2, 2.1]],
  ])('%s', (_nom, classes, admis, refuses) => {
    expect(admis.map((po) => [po, lus(monter(moteur(classes), helice(po), 1))])).toEqual(admis.map((po) => [po, OK]));
    expect(refuses.map((po) => [po, lus(monter(moteur(classes), helice(po), 1))])).toEqual(refuses.map((po) => [po, PLUS_GRANDE]));
  });

  it('au-dessus de la plus grande taille : le texte sur l’hélice trop grande reste (BUG-023)', () => {
    expect([lus(monter(moteur(['65mm']), helice(1.41), 1)), lus(monter(moteur(['75mm']), helice(1.81), 1)), lus(monter(moteur(['75mm', '2po']), helice(2.11), 1))]).toEqual([TROP_GRANDE, TROP_GRANDE, TROP_GRANDE]);
  });

  it('chiffres du build dans le texte, rien à compléter', () => {
    const [esc, decharge] = juger(monter(moteur(['65mm', '75mm']), helice(1.57), 1, { esc_a: 20, batterie_a: 60 }));
    expect(esc).toEqual({ niveau: 'non_verifie', manquants: [], message: { cle: 'cal.esc.non_verifie_helice', parametres: { esc: 20, moteur: 5 } } });
    expect(decharge).toEqual({ niveau: 'non_verifie', manquants: [], message: { cle: 'cal.decharge.non_verifie_helice', parametres: { batterie_a: 60, moteurs_a: 20, nombre: 4 } } });
  });

  it('la limite reste sous la plus grande hélice permise, et ne vaut que pour les whoops', () => {
    expect(DIAMETRE_WHOOP_SANS_ESSAI_PO).toEqual({ '65mm': 1.221, '75mm': 1.6 });
    for (const [taille, po] of Object.entries(DIAMETRE_WHOOP_SANS_ESSAI_PO)) expect(po).toBeLessThan(DIAMETRE_MAX_PAR_TAILLE_PO[taille]!);
  });
});

describe('ce qui ne change pas', () => {
  it('insuffisance certaine : rouge ou orange', () => {
    const niveaux = (esc_a: number, batterie_a: number) => juger(monter(moteur(['65mm', '75mm']), helice(1.8), 1, { esc_a, batterie_a })).map((v) => v.niveau);
    expect([niveaux(4.9, 19.9), niveaux(5.9, 10), niveaux(6, 20)]).toEqual([['rouge', 'orange'], ['orange', 'orange'], ['non_verifie', 'non_verifie']]);
  });

  it('moteur annoncé à partir de 2 pouces, ou sans taille annoncée', () => {
    for (const [classes, po] of [[['2po'], 2.1], [['2po', '2.5po'], 2.5], [['3po'], 3.1], [undefined, 1.8], [[], 1.8]] as const) {
      expect([classes, lus(monter(moteur(classes), helice(po), 1))]).toEqual([classes, OK]);
    }
  });

  it('un essai utilisable, même plus petit, garde les règles du BUG-007 et du BUG-039', () => {
    expect(lus(monter(moteur(['65mm', '75mm'], { poussee: [essai(1, 1.22)] }), helice(1.57), 1))).toEqual(OK);
    expect(lus(monter(moteur(['65mm', '75mm'], { poussee: [essai(1, 1.57)] }), helice(1.57), 1))).toEqual(OK);
  });

  // Fiche prévue pour moins de S (BUG-008) : la raison est plus précise, elle passe avant.
  it('essai fait seulement à moins de S : déjà « non vérifié »', () => {
    expect(lus(monter(moteur(['65mm', '75mm'], { poussee: [essai(1, 1.22)] }), helice(1.57), 2))).toEqual(['non_verifie esc.non_verifie', 'non_verifie decharge.non_verifie']);
  });

  it('palier de la décharge (062), hélice de 2 pouces : ni « ok » ni alerte de plus', () => {
    const build = monter(moteur(['75mm', '2po']), helice(2), 1, { batterie_a: 18 });
    expect(lus(build)[1]).toBe('non_verifie decharge.proche');
    expect(controlerDecharge(monter(moteur(['75mm', '2po']), helice(2), 1, { batterie_a: 15.9 })).niveau).toBe('orange');
  });
});

it('diamètre de l’hélice inconnu : ses tailles ne suffisent plus à dire « ok », il est demandé', () => {
  const sans = (classesMoteur: string[], classesHelice?: string[]) => juger(monter(moteur(classesMoteur), { ...helice(undefined), classes: classesHelice }, 1));
  for (const verdict of [...sans(['65mm'], ['65mm']), ...sans(['75mm', '2po'], ['2po']), ...sans(['75mm'])]) {
    expect(verdict).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.helice.non_comparable' }, manquants: [{ role: 'helice', donnee: 'diametre_po' }] });
  }
  expect(sans(['75mm'], ['5po']).map((v) => v.message.cle)).toEqual(['cal.esc.non_verifie_helice_grande', 'cal.decharge.non_verifie_helice_grande']);
});

/**
 * Limite connue, dite au porteur : le pire essai de S1 (M1002 18000KV, 3,1 A en 1,4 pouce, 4,4 A en 1,57) n'est pas
 * couvert, car 1,57 pouce est la taille annoncée d'un moteur de 75 mm.
 */
it('S1 : + 42 % de 1,4 à 1,57 pouce, « ok » gardé pour un moteur de 75 mm seul, refusé dès qu’il est aussi annoncé en 65 mm', () => {
  const s1 = (classes: string[], po: number) => lus(monter(moteur(classes, { courant_max_a: 3.1 }), helice(po, { pas_po: 3.5 }), 1, { esc_a: 3.72, batterie_a: 12.4 }));
  expect([s1(['75mm'], 1.57), s1(['65mm', '75mm'], 1.57), s1(['75mm'], 1.77)]).toEqual([OK, PLUS_GRANDE, PLUS_GRANDE]);
});

it('catalogue : aucun « ok » au-dessus de la limite, tous gardés jusqu’à elle, avec ESC et batterie sans limite', () => {
  const limites: Record<string, number> = { '65mm': 1.22, '75mm': 1.6 };
  const moteurs = deCategorie('moteur').filter((m) => m.caracteristiques.courant_max_a && !m.caracteristiques.poussee && m.classes.some((c) => limites[c]));
  const helices = deCategorie('helice').filter((h) => h.caracteristiques.diametre_po && h.caracteristiques.pales && !h.caracteristiques.profil_3d);
  expect(moteurs).toHaveLength(9);
  const vus = { ok: 0, refus: 0 };
  for (const m of moteurs) {
    const limite = Math.min(...m.classes.flatMap((c) => limites[c] ?? []));
    for (const h of helices) {
      const admise = h.caracteristiques.diametre_po! <= limite;
      const niveaux = juger(monter(m, h, 1)).map((v) => v.niveau);
      expect([m.id, h.id, niveaux]).toEqual([m.id, h.id, admise ? ['ok', 'ok'] : ['non_verifie', 'non_verifie']]);
      vus[admise ? 'ok' : 'refus'] += 1;
    }
  }
  expect(Math.min(vus.ok, vus.refus)).toBeGreaterThan(100);
});
