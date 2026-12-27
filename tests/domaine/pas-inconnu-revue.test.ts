/**
 * Revue de BUG-022 : hélice de moins de 2 pouces au pas inconnu. Chaque « ok » de l'ESC au catalogue est recalculé à
 * part, la décharge n'en rend aucun (PO, 2026-12-26), et un pas connu, quel qu'il soit, ne donne jamais un résultat plus sévère.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerDecharge, controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu } from '@/domaine/modele/build';

interface Essai {
  s: number;
  helice: { diametre_po: number; pas_po?: number; pales: number; profil_3d?: boolean };
  points: { gaz_pct: number; courant_a?: number }[];
}

const { pieces } = chargerCatalogue();
const deCategorie = (...categories: string[]) => pieces.filter((p) => categories.includes(p.categorie));
const inventee = (categorie: string, caracteristiques: object) => ({ id: categorie, categorie, nom: categorie, caracteristiques });
const monter = (moteur: object, helice: object, esc: object, batterie: object) =>
  ({
    id: 'essai',
    nom: 'essai',
    lignes: [
      { role: 'moteur', quantite: 4, piece: moteur },
      { role: 'helice', quantite: 4, piece: helice },
      { role: 'esc', quantite: 1, piece: esc },
      { role: 'batterie', quantite: 1, piece: batterie },
    ],
  }) as unknown as BuildResolu;
const batterieDe = (s: number, c = 100) => inventee('batterie', { s, capacite_mah: 1000, c });
const ESC = inventee('esc', { courant_continu_a: 200 });
const F1203 = 'moteur-t-motor-f1203-7000kv';
const estOk = ({ niveau }: { niveau: string }) => niveau === 'ok';
const fort = (essai: Essai) => Math.max(0, ...essai.points.map((p) => p.courant_a ?? 0));

describe('Gemfan 1609-4 au catalogue', () => {
  const helice = pieces.find((p) => p.id === 'helice-gemfan-1609-4')!;
  const jumelle = pieces.find((p) => p.id === 'helice-gemfan-1636-4')!;
  const cartes = deCategorie('esc', 'fc').filter((p) => (p.caracteristiques as { courant_continu_a?: number }).courant_continu_a);
  const batteries = deCategorie('batterie').map((p) => ({ piece: p, ...(p.caracteristiques as { s: number; capacite_mah: number; c?: number }) }));
  /** Pire cas, d'après la fiche : 4 pales, 1,57 pouce, pas compté × 1,25. */
  const couples = deCategorie('moteur').flatMap((moteur) => {
    const { courant_max_a = 0, poussee = [] } = moteur.caracteristiques as { courant_max_a?: number; poussee?: Essai[] };
    return [1, 2, 3, 4, 5, 6].flatMap((s) => {
      const retenus = poussee.filter((e) => e.s >= s && !e.helice.profil_3d && fort(e) > 0).map((e) => ({ ...e.helice, a: (fort(e) * s) / e.s }));
      if (retenus.length === 0) return [];
      const maximum = Math.max(...retenus.map(({ a }) => a));
      const pires = retenus.filter(({ a }) => maximum - a < 1e-9).map((e) => e.a * 1.2 ** Math.max(0, 4 - e.pales) * Math.max(1, 1.57 / e.diametre_po) ** 3 * 1.25);
      const releve = poussee.filter((e) => e.s <= s).map(fort);
      return [{ moteur, s, prudent_a: Math.max(courant_max_a, ...releve, ...pires) }];
    });
  });

  it('elle a bien un pas inconnu, et sa jumelle un pas de 3,5', () => {
    expect(helice.caracteristiques).toEqual({ diametre_po: 1.57, pales: 4 });
    expect(jumelle.caracteristiques).toEqual({ diametre_po: 1.57, pas_po: 3.5, pales: 4 });
  });

  it('ESC : chaque « ok » garde 20 % au-dessus du courant prudent, comme avec la jumelle', () => {
    let ok = 0;
    for (const { moteur, s, prudent_a } of couples) {
      for (const carte of cartes) {
        if (!estOk(controlerEsc(monter(moteur, helice, carte, batterieDe(s))))) continue;
        ok += 1;
        const { courant_continu_a } = carte.caracteristiques as { courant_continu_a: number };
        if (courant_continu_a < prudent_a * 1.2 - 1e-6) throw new Error(`« ok » sans marge : ${moteur.id}, ${s}S, ${carte.id}`);
        if (!estOk(controlerEsc(monter(moteur, jumelle, carte, batterieDe(s))))) throw new Error(`jumelle plus sévère : ${moteur.id}, ${s}S, ${carte.id}`);
      }
    }
    expect(ok).toBeGreaterThan(1000);
  });

  it('décharge : jamais « ok », le pas est demandé dès que la batterie suffirait à la fiche', () => {
    let demandes = 0;
    for (const { moteur, s, prudent_a } of couples) {
      for (const { piece, capacite_mah, c = 0 } of batteries.filter((b) => b.s === s)) {
        const { niveau, message, manquants } = controlerDecharge(monter(moteur, helice, ESC, piece));
        if (niveau === 'ok') throw new Error(`« ok » sans marge : ${moteur.id}, ${piece.id}`);
        if ((capacite_mah * c) / 1000 < prudent_a * 4) continue;
        // Courant du moteur déjà incertain (ticket 038) : cette raison passe avant celle de l'hélice.
        if (message.cle === 'cal.decharge.non_verifie' && manquants?.[0]?.donnee === 'courant_max_a') continue;
        demandes += 1;
        expect([message.cle, manquants]).toEqual(['cal.helice.non_comparable', [{ role: 'helice', donnee: 'pas_po', nom: helice.nom }]]);
      }
    }
    expect(demandes).toBeGreaterThan(200);
  });
});

/**
 * Seule exception trouvée : un essai de mêmes diamètre et pales, à moins de S que le build. Avec son pas exact, le
 * BUG-008 refuse le « ok » ; avec un pas inconnu, un autre essai peut couvrir le S. Le cas demande qu'à diamètre et
 * pales égaux, l'essai au plus grand S reste sous le `s_max` du moteur (PO, 2026-12-27, 041-18). Aucun moteur du catalogue
 * n'est concerné, et le pilote ne saisit pas d'essai. Si ce test échoue, soumettre le moteur ajouté au PO.
 */
it('sous 2 pouces, chaque diamètre et nombre de pales essayé l’est jusqu’au S maximal du moteur', () => {
  const aSoumettre = (moteurs: readonly { id: string; caracteristiques: object }[]) =>
    moteurs.flatMap(({ id, caracteristiques }) => {
      const { poussee = [], s_max } = caracteristiques as { poussee?: Essai[]; s_max?: number };
      const plusGrandS = new Map<string, number>();
      for (const { s, helice: h } of poussee.filter((e) => e.helice.diametre_po < 2)) {
        const cle = `${h.diametre_po} pouce, ${h.pales} pales`;
        plusGrandS.set(cle, Math.max(s, plusGrandS.get(cle) ?? 0));
      }
      return [...plusGrandS].filter(([, s]) => s_max === undefined || s < s_max).map(([cle]) => `${id} : ${cle}`);
    });
  expect(aSoumettre(deCategorie('moteur'))).toEqual([]);

  // Le contrôle voit bien le cas : F1203 sans son essai en 3S, ou sans S maximal.
  const f1203 = pieces.find((p) => p.id === F1203)!;
  const { poussee } = f1203.caracteristiques as unknown as { poussee: Essai[] };
  const avec = (modifs: object) => aSoumettre([{ id: 'f1203', caracteristiques: { ...f1203.caracteristiques, ...modifs } }]);
  expect(avec({ poussee: poussee.filter((e) => e.s === 2) })).toEqual(['f1203 : 1.98 pouce, 4 pales']);
  expect(avec({ s_max: undefined })).toEqual(['f1203 : 1.98 pouce, 4 pales']);
});

/** Seul moteur essayé sous 2 pouces à plusieurs S : 1,98 pouce, 4 pales, 7,16 A en 2S et 10,85 A en 3S. */
it('F1203, 1,98 pouce à 4 pales, en 2S et 3S : « ok » au pas inconnu, donc « ok » à tout pas connu', () => {
  const moteur = pieces.find((p) => p.id === F1203)!;
  const ok = { esc2S: 0, esc3S: 0, decharge: 0 };
  for (const s of [2, 3]) {
    for (let esc_a = 5; esc_a <= 60; esc_a += 0.5) {
      const avec = (pas_po?: number) => monter(moteur, inventee('helice', { diametre_po: 1.98, pales: 4, pas_po }), inventee('esc', { courant_continu_a: esc_a }), batterieDe(s, esc_a * 4));
      for (const controler of [controlerEsc, controlerDecharge]) {
        if (!estOk(controler(avec()))) continue;
        ok[controler === controlerDecharge ? 'decharge' : s === 2 ? 'esc2S' : 'esc3S'] += 1;
        for (const pas_po of [0.3, 0.8, 1.4, 2, 2.3, 3, 3.5, 6]) {
          if (!estOk(controler(avec(pas_po)))) throw new Error(`${controler.name}, ${s}S, ${esc_a} A, pas ${pas_po}`);
        }
      }
    }
  }
  // En 3S, l'essai atteint la fiche (10,85 A) : avec un pas inconnu, le courant du moteur n'est plus assez sûr (038).
  expect(ok.esc2S).toBeGreaterThan(50);
  expect([ok.esc3S, ok.decharge]).toEqual([0, 0]);
});

it('moteurs tirés au hasard, hors exception : « ok » au pas inconnu, donc « ok » à tout pas connu', () => {
  let graine = 7;
  const parmi = <T,>(choix: readonly T[]): T => {
    graine = (graine * 1103515245 + 12345) % 2147483648;
    return choix[Math.floor((graine / 2147483648) * choix.length)]!;
  };
  let ok = 0;
  for (let n = 0; n < 4000; n += 1) {
    const poussee = Array.from({ length: parmi([1, 2, 3]) }, () => ({
      s: parmi([2, 4, 6]),
      helice: { diametre_po: parmi([1.4, 1.57, 1.8]), pas_po: parmi([0.8, 1.4, 3.5, undefined]), pales: parmi([2, 3, 4]) },
      points: [{ gaz_pct: 100, courant_a: parmi([5, 6, 7, 8, 9, 10]), poussee_g: 50 }],
    }));
    const moteur = inventee('moteur', { kv: 10000, courant_max_a: parmi([6, 8, 10]), s_max: 6, poussee });
    const esc = inventee('esc', { courant_continu_a: parmi([12, 16, 20, 60]) });
    const s = parmi([2, 3, 4, 6]);
    const batterie = batterieDe(s, parmi([40, 60, 200]));
    const dimensions = { diametre_po: parmi([1.4, 1.57]), pales: parmi([3, 4]) };
    if (poussee.some((e) => e.s < s && e.helice.diametre_po === dimensions.diametre_po && e.helice.pales === dimensions.pales)) continue;
    const avec = (pas_po?: number) => monter(moteur, inventee('helice', { ...dimensions, pas_po }), esc, batterie);
    for (const controler of [controlerEsc, controlerDecharge]) {
      if (!estOk(controler(avec()))) continue;
      ok += 1;
      for (const pas_po of [0.3, 0.8, 1.4, 2, 3.5]) {
        if (!estOk(controler(avec(pas_po)))) throw new Error(JSON.stringify({ controle: controler.name, pas_po, dimensions, moteur, esc, batterie }));
      }
    }
  }
  expect(ok).toBeGreaterThan(500);
});

/** 8 A à l'essai (3 pales) × 1,2 × 1,25 = 12 A : « ok » dès 14,4 A d'ESC. */
describe('cas limites, aux deux contrôles', () => {
  const essai: Essai = { s: 4, helice: { diametre_po: 1.57, pas_po: 0.8, pales: 3 }, points: [{ gaz_pct: 100, courant_a: 8 }] };
  const moteur = { courant_max_a: 10, s_max: 4, poussee: [essai] };
  const reponses = (dimensions: object, options: { moteur?: object; esc_a?: number; c?: number; batteries?: number } = {}) => {
    const build = monter(
      inventee('moteur', { ...moteur, ...options.moteur }),
      inventee('helice', dimensions),
      inventee('esc', { courant_continu_a: options.esc_a ?? 200 }),
      batterieDe(4, options.c ?? 200),
    );
    const batterie = build.lignes.find(({ role }) => role === 'batterie')!;
    batterie.quantite = options.batteries ?? 1;
    return [controlerEsc(build), controlerDecharge(build)].map(({ niveau, message, manquants }) =>
      [niveau, message.cle, ...(manquants ?? []).map(({ donnee }) => donnee)].join(' '),
    );
  };
  const demande = (...donnees: string[]) => ['non_verifie cal.helice.non_comparable', ...donnees].join(' ');
  const PETITE = { diametre_po: 1.57, pales: 4 };

  it('seul le pas manque : ESC jugé, décharge jamais « ok »', () => {
    expect(reponses(PETITE, { esc_a: 14.4 })).toEqual(['ok cal.esc.ok', demande('pas_po')]);
    expect(reponses(PETITE, { esc_a: 14.3 })).toEqual(['non_verifie cal.esc.non_verifie_helice', demande('pas_po')]);
    expect(reponses({ ...PETITE, diametre_po: 1.99 })).toEqual(['ok cal.esc.ok', demande('pas_po')]);
  });

  it.each([
    ['2 pouces pile', { diametre_po: 2, pales: 4 }, ['pas_po']],
    ['pas et pales', { diametre_po: 1.57 }, ['pas_po', 'pales']],
    ['pas et diamètre', { pales: 4 }, ['diametre_po', 'pas_po']],
  ])('%s : tout ce qui manque est cité, aux deux contrôles', (_cas, dimensions, donnees) => {
    expect(reponses(dimensions)).toEqual([demande(...donnees), demande(...donnees)]);
  });

  it('moteur sans essai : « ok » gardé, sans demander le pas', () => {
    expect(reponses(PETITE, { moteur: { poussee: undefined } })).toEqual(['ok cal.esc.ok', 'ok cal.decharge.ok']);
  });

  it('vol 3D, plusieurs batteries, courant du moteur incertain : une autre raison passe avant le pas', () => {
    for (const reponse of [
      ...reponses({ ...PETITE, profil_3d: true }),
      ...reponses(PETITE, { batteries: 2 }),
      ...reponses(PETITE, { moteur: { courant_max_a: undefined } }),
    ]) {
      expect(reponse).toMatch(/^non_verifie /);
      expect(reponse).not.toContain('pas_po');
    }
  });

  it('orange et rouge : inchangés', () => {
    expect(reponses(PETITE, { esc_a: 11, c: 39 })).toEqual(['orange cal.esc.orange', 'orange cal.decharge.insuffisante']);
    expect(reponses(PETITE, { esc_a: 9 })[0]).toBe('rouge cal.esc.rouge');
  });
});
