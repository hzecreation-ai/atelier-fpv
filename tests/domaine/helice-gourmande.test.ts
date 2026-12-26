/**
 * Hélice peut-être plus gourmande que celles des essais du moteur (PO, 2026-12-25, BUG-007) : exemples du
 * PO avec les moteurs et hélices du catalogue, puis cas limites de la règle. Pas inconnu sous 2 pouces : BUG-022.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantPrudent } from '@/domaine/calcul/courant-prudent';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';

import { avecBatteries, buildCompatible } from '../jeux/compatibilite';

type Dimensions = { diametre_po?: number; pas_po?: number; pales?: number };

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

/** Moteur du catalogue ; hélice du catalogue ou, si aucune n'a ces dimensions, inventée. */
function build(moteur: string, helice: string | Dimensions, s: number, { esc_a = 35, c = 75 } = {}): BuildResolu {
  const inventee = (categorie: string, caracteristiques: object) => ({ id: categorie, categorie, nom: categorie, caracteristiques });
  const lignes = [
    { role: 'moteur', quantite: 4, piece: piece(`moteur-${moteur}`) },
    { role: 'helice', quantite: 4, piece: typeof helice === 'string' ? piece(`helice-${helice}`) : inventee('helice', helice) },
    { role: 'esc', quantite: 1, piece: inventee('esc', { courant_continu_a: esc_a }) },
    { role: 'batterie', quantite: 1, piece: inventee('batterie', { s, capacite_mah: 1000, c }) },
  ];
  return { id: 'essai', nom: 'essai', lignes } as unknown as BuildResolu;
}

function controler(nom: 'esc' | 'decharge', b: BuildResolu) {
  const resultat = controlerCompatibilite(b).find((r) => r.controle === nom);
  if (!resultat) throw new Error(`Contrôle absent : ${nom}`);
  return resultat;
}

const DT90_4_PALES = 'hqprop-dt90mmx4';
const C224 = 'axisflying-c224-1900kv';
const SPEEDYBEE = 'speedybee-2006-1950kv';

describe('exemples du PO', () => {
  it.each<[moteur: string, s: number, helice: string | Dimensions, fiche_a: number, prudent_a: number, des_a: number, refuse_a: number | null, ok_a: number]>([
    [C224, 6, DT90_4_PALES, 16.1, 19.32, 23.18, 20, 35],
    ['iflight-xing2-2207-1855kv', 6, 'gemfan-hurricane-51455-4', 35.08, 45.14, 54.16, 50, 55],
    ['axisflying-af2207-5-1960kv', 6, 'gemfan-hurricane-51499-3', 42.81, 49.95, 59.93, 55, 60],
    ['axisflying-af2207-5-1960kv', 6, 'hqprop-racing-r37-5-1x3-7x3', 42.81, 42.81, 51.37, null, 55],
    ['axisflying-c227-2207-1960kv', 6, 'gemfan-hurricane-mck-51466-3', 42.74, 45.36, 54.43, 52, 55],
    ['axisflying-c224-2750kv', 5, DT90_4_PALES, 34, 34, 40.8, null, 45],
    ['betafpv-0702-champion-2026-36000kv', 1, 'gemfan-1219-3', 7.17, 8.96, 10.76, 10, 12],
    [SPEEDYBEE, 6, 'hqprop-dt90mmx3', 21.63, 21.63, 25.96, null, 35],
    [SPEEDYBEE, 6, DT90_4_PALES, 21.63, 25.96, 31.15, 30, 35],
    [SPEEDYBEE, 6, 'hqprop-duct-89mmx8', 21.63, 53.82, 64.59, 55, 65],
  ])('contrôle 4 : %s, %iS, %s', (moteur, s, helice, fiche_a, prudent_a, des_a, refuse_a, ok_a) => {
    const { courant_a } = courantPrudent(build(moteur, helice, s), fiche_a);
    // Le PO arrondit au centième.
    expect(Math.abs(courant_a - prudent_a)).toBeLessThan(0.0051);
    expect(Math.abs(courant_a * 1.2 - des_a)).toBeLessThan(0.0051);
    expect(controler('esc', build(moteur, helice, s, { esc_a: ok_a }))).toMatchObject({
      niveau: 'ok', message: { cle: 'cal.esc.ok', parametres: { esc: ok_a, moteur: fiche_a } }, complements: [{ cle: 'cal.esc.source_fiche' }],
    });
    if (refuse_a !== null) {
      expect(controler('esc', build(moteur, helice, s, { esc_a: refuse_a }))).toEqual({
        controle: 'esc', niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie_helice', parametres: { esc: refuse_a, moteur: fiche_a } }, complements: [], manquants: [],
      });
    }
  });

  it('contrôle 8 : C224 1900KV, 6S, 4 pales', () => {
    const decharge = (c: number) => controler('decharge', build(C224, DT90_4_PALES, 6, { c }));
    expect(decharge(75)).toEqual({
      controle: 'decharge', niveau: 'non_verifie', complements: [], manquants: [],
      message: { cle: 'cal.decharge.non_verifie_helice', parametres: { batterie_a: 75, moteurs_a: 64.4, nombre: 4 } },
    });
    expect(decharge(80)).toMatchObject({ niveau: 'ok', message: { parametres: { moteurs_a: 64.4 } } });
    expect(decharge(60)).toMatchObject({ niveau: 'orange', message: { cle: 'cal.decharge.insuffisante' }, complements: [{ cle: 'cal.esc.source_fiche' }] });
  });

  // BUG-022 : 9 A à l'essai (3 pales) × 1,2 pour la 4e pale × 1,25 pour le pas inconnu = 13,5 A.
  it('Gemfan 1609-4, pas inconnu, moteur avec essai : ESC « ok » au courant prudent du plafond, décharge jamais « ok »', () => {
    const avec = (options: { esc_a?: number; c?: number }) => build('betafpv-0802-champion-2026-28000kv', 'gemfan-1609-4', 1, options);
    expect(courantPrudent(avec({}), 9)).toEqual({ courant_a: expect.closeTo(13.5, 6), dimensionsManquantes: [], pasSuppose: true });

    expect(controler('esc', avec({ esc_a: 16.2 }))).toMatchObject({ niveau: 'ok', message: { cle: 'cal.esc.ok' }, complements: [{ cle: 'cal.esc.source_fiche' }] });
    expect(controler('esc', avec({ esc_a: 16.1 }))).toEqual({
      controle: 'esc', niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie_helice', parametres: { esc: 16.1, moteur: 9 } }, complements: [], manquants: [],
    });
    // La décharge n'a aucune marge : le pas est demandé, quelle que soit la batterie.
    for (const c of [36, 53.9, 54, 200]) {
      expect(controler('decharge', avec({ c }))).toEqual({
        controle: 'decharge', niveau: 'non_verifie', message: { cle: 'cal.helice.non_comparable', parametres: {} }, complements: [],
        manquants: [{ role: 'helice', donnee: 'pas_po', nom: '1609-4' }],
      });
    }
    // Pas connu et fort (3,5) : inchangé.
    expect(controler('decharge', build('betafpv-0802-champion-2026-28000kv', 'gemfan-1636-4', 1, { c: 54 })).niveau).toBe('ok');
    // Les alertes ne dépendent pas du courant prudent.
    expect(controler('esc', avec({ esc_a: 8 })).niveau).toBe('rouge');
    expect(controler('esc', avec({ esc_a: 10 })).niveau).toBe('orange');
    expect(controler('decharge', avec({ c: 35 })).niveau).toBe('orange');
  });
});

describe('courant prudent', () => {
  const HELICE = { diametre_po: 5, pas_po: 4, pales: 3 };
  const essai = (s: unknown, helice: object | null, ...courants: unknown[]) => ({ s, helice, points: courants.map((courant_a) => ({ gaz_pct: 100, poussee_g: 900, courant_a })) });
  const prudent = (poussee: unknown, helice: object | null = HELICE, fiche_a = 10) =>
    courantPrudent(buildCompatible({ moteur: { poussee }, helice }), fiche_a);
  const courant = (...args: Parameters<typeof prudent>) => prudent(...args).courant_a;

  it.each<[string, unknown, number]>([
    ['même hélice', [essai(6, HELICE, 40)], 10],
    ['plus grande des trois côtés', [essai(6, { diametre_po: 5.1, pas_po: 4.5, pales: 4 }, 40)], 10],
    ['une pale de moins', [essai(6, { ...HELICE, pales: 2 }, 40)], 48],
    ['pas plus petit', [essai(6, { ...HELICE, pas_po: 2 }, 40)], 80],
    ['diamètre plus petit', [essai(6, { ...HELICE, diametre_po: 4 }, 40)], 78.125],
    ['une dimension plus grande ne compense pas', [essai(6, { diametre_po: 6, pas_po: 2, pales: 3 }, 40)], 80],
    ['jamais sous la fiche', [essai(6, { ...HELICE, pales: 2 }, 5)], 10],
    ['couverte à moitié par deux essais', [essai(6, { ...HELICE, pales: 2 }, 40), essai(6, { ...HELICE, diametre_po: 4 }, 30)], 48],
    ['essai en 8S ramené à 6S', [essai(8, { ...HELICE, pales: 2 }, 40)], 36],
    ['le plus fort une fois ramené au S', [essai(8, { ...HELICE, pales: 2 }, 40), essai(6, { ...HELICE, pas_po: 2 }, 35)], 70],
    ['égalité : le résultat le plus élevé', [essai(6, { ...HELICE, pales: 2 }, 30), essai(8, { ...HELICE, pas_po: 2 }, 40)], 60],
    ['mesure la plus forte de l’essai', [essai(6, { ...HELICE, pales: 2 }, 20, 40, Number.NaN)], 48],
    ['essai à moins de S : laissé de côté', [essai(4, { ...HELICE, pales: 2 }, 40)], 10],
    ['essai au S illisible : laissé de côté', [essai('6', { ...HELICE, pales: 2 }, 40)], 10],
    ['essai sans courant lisible : ne couvre rien', [essai(6, HELICE), essai(6, { ...HELICE, pales: 2 }, 40)], 48],
    ['essai le plus fort sans pas', [essai(6, { diametre_po: 5, pales: 3 }, 40), essai(6, { ...HELICE, pales: 2 }, 30)], Infinity],
    ['essai sans pas, mais pas le plus fort', [essai(6, { diametre_po: 5, pales: 3 }, 30), essai(6, { ...HELICE, pales: 2 }, 40)], 48],
    ['essai sans hélice', [essai(6, null, 40)], Infinity],
    ['aucun essai, 3 pales', undefined, 10],
    ['essais abîmés', [null, 'essai'], 10],
  ])('%s', (_cas, poussee, attendu) => {
    expect(courant(poussee)).toBeCloseTo(attendu, 6);
    expect(prudent(poussee).dimensionsManquantes).toEqual([]);
  });

  it('effet du pas plafonné à + 25 % sous 2 pouces seulement', () => {
    const deuxFoisLePas = (diametre_po: number) => courant([essai(6, { diametre_po, pas_po: 2, pales: 3 }, 40)], { diametre_po, pas_po: 4, pales: 3 });
    expect(deuxFoisLePas(1.99)).toBeCloseTo(50, 6);
    expect(deuxFoisLePas(2)).toBeCloseTo(80, 6);
    expect(courant([essai(6, { diametre_po: 1.5, pas_po: 2, pales: 3 }, 40)], { diametre_po: 1.5, pas_po: 2.2, pales: 3 })).toBeCloseTo(44, 6);
  });

  describe('sous 2 pouces, seul le pas inconnu (BUG-022)', () => {
    const PETITE = { diametre_po: 1.57, pas_po: undefined, pales: 3 };
    const mesuree = (dimensions: object = {}, a = 40) => essai(6, { diametre_po: 1.57, pas_po: 1.4, pales: 3, ...dimensions }, a);

    it.each<[string, unknown[], number]>([
      ['mêmes diamètre et pales : le plafond du pas', [mesuree()], 50],
      ['essai plus grand partout : ne couvre jamais', [mesuree({ diametre_po: 1.9, pas_po: 9, pales: 5 })], 50],
      ['une pale de plus que l’essai', [mesuree({ pales: 2 })], 60],
      ['diamètre plus grand que l’essai', [mesuree({ diametre_po: 0.785 })], 400],
      ['jamais sous la fiche', [mesuree({}, 5)], 10],
      ['essai le plus fort sans pas : incomparable', [mesuree({ pas_po: undefined }), mesuree({}, 30)], Infinity],
    ])('%s', (_cas, poussee, attendu) => {
      expect(courant(poussee, PETITE)).toBeCloseTo(attendu, 6);
      expect(prudent(poussee, PETITE).dimensionsManquantes).toEqual([]);
    });

    it.each([undefined, null, 0, -1, Number.NaN])('pas illisible (%s) : même règle', (pas_po) => {
      expect(prudent([mesuree()], { ...PETITE, pas_po })).toEqual({ courant_a: 50, dimensionsManquantes: [], pasSuppose: true });
    });

    it('un pas connu n’est jamais plus sévère', () => {
      const essais = [mesuree(), mesuree({ diametre_po: 1.4, pas_po: 0.6 }, 38)];
      const inconnu_a = courant(essais, PETITE);
      for (let pas_po = 0.1; pas_po < 10; pas_po += 0.1) {
        expect(courant(essais, { ...PETITE, pas_po })).toBeLessThanOrEqual(inconnu_a);
      }
    });

    it('pas connu, ou aucun essai : rien n’est supposé', () => {
      expect(prudent([mesuree()], { ...PETITE, pas_po: 3.5 })).not.toHaveProperty('pasSuppose');
      expect(prudent(undefined, PETITE)).not.toHaveProperty('pasSuppose');
      const sansEssai = buildCompatible({ moteur: { poussee: undefined, courant_max_a: 5 }, helice: PETITE });
      expect(controler('decharge', sansEssai).niveau).toBe('ok');
    });

    it('2 pouces et plus, diamètre ou pales inconnus, vol 3D : le pas reste demandé', () => {
      const manquantes = (helice: object, poussee: unknown[] = [mesuree()]) => prudent(poussee, { ...PETITE, ...helice });
      expect(manquantes({ diametre_po: 1.99 }).dimensionsManquantes).toEqual([]);
      expect(manquantes({ diametre_po: 2 })).toEqual({ courant_a: Infinity, dimensionsManquantes: ['pas_po'] });
      expect(manquantes({ diametre_po: undefined }).dimensionsManquantes).toEqual(['diametre_po', 'pas_po']);
      expect(manquantes({ pales: undefined }).dimensionsManquantes).toEqual(['pas_po', 'pales']);
      expect(manquantes({ profil_3d: true }, [mesuree({ profil_3d: true })])).toEqual({ courant_a: Infinity, dimensionsManquantes: ['pas_po'] });
    });
  });

  it('dimensions de l’hélice inconnues : les trois avec un essai, les pales seulement sans essai, moteur sans taille', () => {
    const essais = [essai(6, HELICE, 40)];
    expect(prudent(essais, { diametre_po: undefined, pas_po: Number.NaN, pales: 0 }).dimensionsManquantes).toEqual(['diametre_po', 'pas_po', 'pales']);
    expect(prudent(essais, { ...HELICE, pas_po: undefined }).dimensionsManquantes).toEqual(['pas_po']);
    expect(prudent(undefined, { diametre_po: undefined, pas_po: undefined, pales: 3 })).toEqual({ courant_a: 10, dimensionsManquantes: [], moteurSansTaille: true });
    expect(prudent(undefined, { ...HELICE, pales: undefined }).dimensionsManquantes).toEqual(['pales']);
    expect(prudent(undefined, { ...HELICE, pales: 2 }).courant_a).toBe(10);
  });
});

describe('aucune hélice choisie (réponse du PO avant la QA)', () => {
  const A_CHOISIR = {
    niveau: 'non_verifie', message: { cle: 'cal.helice.a_choisir', parametres: {} }, complements: [], manquants: [{ role: 'helice', donnee: 'piece' }],
  };

  /** Le même build du catalogue, sans la ligne de l'hélice. */
  const sansHelice = (moteur: string, options: { esc_a?: number; c?: number }) => {
    const b = build(moteur, DT90_4_PALES, 6, options);
    return { ...b, lignes: b.lignes.filter((l) => l.role !== 'helice') };
  };

  it.each([C224, SPEEDYBEE])('%s : l’hélice est demandée aux contrôles 4 et 8', (moteur) => {
    // C224 : son essai atteint la fiche, ce qui citait à tort le courant du moteur.
    const b = sansHelice(moteur, { esc_a: 60, c: 200 });
    expect(controler('esc', b)).toEqual({ controle: 'esc', ...A_CHOISIR });
    expect(controler('decharge', b)).toEqual({ controle: 'decharge', ...A_CHOISIR });
  });

  it('rouge et orange restent affichés', () => {
    expect(controler('esc', sansHelice(C224, { esc_a: 16 }))).toMatchObject({ niveau: 'rouge', message: { cle: 'cal.esc.rouge' } });
    expect(controler('esc', sansHelice(C224, { esc_a: 19 }))).toMatchObject({ niveau: 'orange', message: { cle: 'cal.esc.orange' } });
    expect(controler('decharge', sansHelice(C224, { c: 60 }))).toMatchObject({ niveau: 'orange', message: { cle: 'cal.decharge.insuffisante' } });
  });

  it('ordre : ESC ou moteur inconnu, puis S de la batterie, puis hélice, puis courant du moteur', () => {
    const cle = (modifs: Parameters<typeof buildCompatible>[0]) => controler('esc', buildCompatible({ helice: null, ...modifs })).message.cle;
    expect(cle({ esc: { courant_continu_a: undefined }, batterie: null })).toBe('cal.esc.non_verifie');
    expect(cle({ moteur: { courant_max_a: undefined, poussee: undefined } })).toBe('cal.esc.non_verifie');
    expect(cle({ batterie: null })).toBe('cal.esc.non_verifie_s');
    expect(cle({ batterie: { s: undefined } })).toBe('cal.esc.non_verifie_s');
    expect(cle({})).toBe('cal.helice.a_choisir');
    expect(cle({ moteur: { s_max: 4 } })).toBe('cal.helice.a_choisir');
    expect(cle({ helice: {}, moteur: { s_max: 4, poussee: undefined } })).toBe('cal.esc.non_verifie');
    const decharge = (modifs: Parameters<typeof buildCompatible>[0]) => controler('decharge', buildCompatible({ helice: null, ...modifs })).message.cle;
    expect(decharge({ batterie: { s: undefined, c: 200 } })).toBe('cal.esc.non_verifie_s');
    expect(decharge({ batterie: { c: 200 } })).toBe('cal.helice.a_choisir');
  });
});

describe('essai sans aucun courant lisible (réponse du PO avant la QA)', () => {
  const HELICE = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
  const essai = (s: number, courant_a: number | null, pas_po = 3.6) => ({ s, helice: { ...HELICE, pas_po }, points: [{ gaz_pct: 100, poussee_g: 900, courant_a }] });
  const avec = (poussee: unknown, courant_continu_a: number, batterie: object = {}) =>
    buildCompatible({ moteur: { poussee, courant_max_a: 30 }, helice: HELICE, esc: { courant_continu_a }, batterie });
  const REFUS = { niveau: 'non_verifie', complements: [], manquants: [{ role: 'moteur', donnee: 'courant_max_a' }] };
  const SEUL_EN_4S = [essai(4, null)];

  it.each<[string, unknown, number, string]>([
    ['un seul, 4S', SEUL_EN_4S, 40, 'non_verifie'],
    ['un seul, 6S', [essai(6, null)], 40, 'non_verifie'],
    ['autre hélice en 6S à 28 A, et 4S illisible', [essai(6, 28, 4), essai(4, null)], 40, 'non_verifie'],
    ['tableau exact à 30 A, et un essai illisible', [essai(6, 30), essai(4, null)], 40, 'ok'],
    ['aucun essai', [], 40, 'ok'],
    ['un seul, 4S, ESC trop juste', SEUL_EN_4S, 32, 'orange'],
    ['un seul, 4S, ESC trop faible', SEUL_EN_4S, 25, 'rouge'],
    ['liste des essais illisible', 'abîmée', 40, 'non_verifie'],
  ])('contrôle 4, %s, ESC %#', (_cas, poussee, esc_a, niveau) => {
    const obtenu = controler('esc', avec(poussee, esc_a));
    expect(obtenu.niveau).toBe(niveau);
    if (niveau === 'non_verifie') {
      expect(obtenu).toMatchObject({ ...REFUS, message: { cle: 'cal.esc.non_verifie' } });
    }
  });

  it('contrôle 8, un seul essai en 4S', () => {
    const decharge = (capacite_mah: number) => controler('decharge', avec(SEUL_EN_4S, 40, { capacite_mah, c: 100 }));
    expect(decharge(1500)).toMatchObject({ ...REFUS, message: { cle: 'cal.decharge.non_verifie' } });
    expect(decharge(1000)).toMatchObject({ niveau: 'orange', message: { parametres: { batterie_a: 100, moteurs_a: 120 } } });
  });
});

describe('ce qui ne change pas', () => {
  it('ESC et batterie exactement à la limite : ok, malgré les décimales du S', () => {
    // 40 A en 6S : 26,67 A en 4S, × 1,5 pour le pas = 40 A.
    const poussee = [{ s: 6, helice: { diametre_po: 3.5, pas_po: 2.4, pales: 3 }, points: [{ gaz_pct: 100, poussee_g: 900, courant_a: 40 }] }];
    const limite = (esc_a: number, c: number) => buildCompatible({
      moteur: { poussee, courant_max_a: 30 }, helice: { diametre_po: 3.5 }, esc: { courant_continu_a: esc_a }, batterie: { s: 4, capacite_mah: 1000, c },
    });
    expect([controler('esc', limite(48, 160)).niveau, controler('decharge', limite(48, 160)).niveau]).toEqual(['ok', 'ok']);
    expect([controler('esc', limite(47.99, 159.9)).niveau, controler('decharge', limite(47.99, 159.9)).niveau]).toEqual(['non_verifie', 'non_verifie']);
  });

  it('tableau exact, alerte, S inconnu et plusieurs batteries passent avant', () => {
    expect(controler('esc', buildCompatible())).toMatchObject({ niveau: 'ok', complements: [] });
    const gourmande = { helice: { pales: 8 } };
    expect(controler('esc', buildCompatible({ ...gourmande, esc: { courant_continu_a: 50 } }))).toMatchObject({ niveau: 'orange' });
    expect(controler('esc', buildCompatible({ ...gourmande, esc: { courant_continu_a: 40 } }))).toMatchObject({ niveau: 'rouge' });
    expect(controler('esc', buildCompatible({ ...gourmande, batterie: { s: undefined } }))).toMatchObject({ message: { cle: 'cal.esc.non_verifie_s' } });
    for (const nom of ['esc', 'decharge'] as const) {
      for (const helice of [{ pas_po: undefined }, null]) {
        expect(controler(nom, avecBatteries(2, { helice, moteur: { courant_max_a: 50 }, esc: { courant_continu_a: 80 } }))).toMatchObject({ message: { cle: 'cal.batteries.non_verifie' }, manquants: [] });
      }
    }
  });
});
