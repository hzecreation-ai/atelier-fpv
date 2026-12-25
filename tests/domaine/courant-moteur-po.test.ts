/**
 * Règle générale du courant moteur (PO, 2026-12-25, fiches 004 et BUG-008) : ses exemples, puis des
 * tirages au hasard (graine fixe) sur ses deux conséquences pour le contrôle 4.
 */
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { Controle } from '@/domaine/compatibilite/resultat';

import { buildCompatible } from '../jeux/compatibilite';

type Helice = { diametre_po: number; pas_po: number; pales: number };
type Essai = { s: number | undefined; helice: Helice; points: { gaz_pct: number; poussee_g: number; courant_a: number }[] };
interface Cas {
  s: number;
  poussee: Essai[];
  courant_max_a?: number;
  s_max?: number;
  esc_a?: number;
  batterie_a?: number;
}

const HELICE: Helice = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
const AUTRE: Helice = { ...HELICE, pas_po: 4 };
const essai = (s: number | undefined, helice: Helice, ...points: [gaz_pct: number, courant_a: number][]): Essai => ({
  s, helice, points: points.map(([gaz_pct, courant_a]) => ({ gaz_pct, poussee_g: 900, courant_a })),
});

const buildDuCas = ({ s, poussee, courant_max_a, s_max, esc_a = 60, batterie_a = 300 }: Cas) =>
  buildCompatible({
    moteur: { poussee, courant_max_a, s_max }, helice: HELICE, esc: { courant_continu_a: esc_a }, batterie: { s, capacite_mah: 1000, c: batterie_a },
  });

function controler(controle: Controle, cas: Cas) {
  const resultat = controlerCompatibilite(buildDuCas(cas)).find((r) => r.controle === controle);
  if (!resultat) {
    throw new Error(`Contrôle absent : ${controle}`);
  }
  return resultat;
}

describe('exemples du PO', () => {
  const FICHE = 'source_fiche';
  const MINIMUM = 'source_partielle';

  it.each<[string, Cas, [esc_a: number, niveau: string, courant_a?: number, source?: string][]]>([
    ['80 A en 4S, fiche 30 A', { s: 6, s_max: 6, poussee: [essai(4, HELICE, [100, 80])], courant_max_a: 30 },
      [[60, 'rouge', 80, MINIMUM], [90, 'orange', 80, MINIMUM], [100, 'non_verifie']]],
    ['tableau 6S, 80 A à 90 % et 30 A à 100 %', { s: 6, s_max: 6, poussee: [essai(6, HELICE, [90, 80], [100, 30])] },
      [[60, 'rouge', 80, MINIMUM], [100, 'non_verifie']]],
    ['tableau 6S 50 A, tableau 4S 40 A', { s: 6, s_max: 6, poussee: [essai(6, HELICE, [100, 50]), essai(4, HELICE, [100, 40])] },
      [[60, 'ok', 50]]],
    ['tableau 6S 50 A, tableau 4S 70 A', { s: 6, s_max: 6, poussee: [essai(6, HELICE, [100, 50]), essai(4, HELICE, [100, 70])] },
      [[60, 'rouge', 70, MINIMUM], [90, 'non_verifie']]],
    ['50 A à 90 %, fiche 50 A', { s: 6, s_max: 6, poussee: [essai(6, HELICE, [90, 50])], courant_max_a: 50 }, [[65, 'non_verifie']]],
    ['50 A à 90 %, fiche 60 A', { s: 6, s_max: 6, poussee: [essai(6, HELICE, [90, 50])], courant_max_a: 60 }, [[75, 'ok', 60, FICHE]]],
    ['build 4S, 80 A en 6S, fiche 30 A', { s: 4, s_max: 6, poussee: [essai(6, HELICE, [100, 80])], courant_max_a: 30 }, [[40, 'ok', 30, FICHE]]],
    ['autre hélice, 80 A en 6S, fiche 30 A', { s: 6, s_max: 6, poussee: [essai(6, AUTRE, [100, 80])], courant_max_a: 30 },
      [[60, 'rouge', 80, FICHE], [100, 'ok', 80, FICHE]]],
    ['autre hélice, 80 A en 6S, sans fiche', { s: 6, s_max: 6, poussee: [essai(6, AUTRE, [100, 80])] }, [[60, 'non_verifie'], [100, 'non_verifie']]],
    ['moteur « max 4S », fiche 40 A, sans tableau', { s: 6, s_max: 4, poussee: [], courant_max_a: 40 },
      [[35, 'rouge', 40, MINIMUM], [45, 'orange', 40, MINIMUM], [60, 'non_verifie']]],
    ['s_max inconnu, autre hélice en 4S seulement, fiche 40 A', { s: 6, poussee: [essai(4, AUTRE, [100, 30])], courant_max_a: 40 }, [[60, 'non_verifie']]],
    ['BUG-008 : 40 A en 4S, fiche 50 A', { s: 6, s_max: 6, poussee: [essai(4, HELICE, [100, 40])], courant_max_a: 50 }, [[65, 'non_verifie']]],
    ['S du tableau illisible, 80 A, fiche 30 A', { s: 6, s_max: 6, poussee: [essai(undefined, HELICE, [100, 80])], courant_max_a: 30 }, [[60, 'non_verifie']]],
  ])('contrôle 4, %s', (_cas, cas, attendus) => {
    for (const [esc_a, niveau, courant_a, source] of attendus) {
      const { niveau: obtenu, message, complements, manquants } = controler('esc', { ...cas, esc_a });
      expect([esc_a, obtenu]).toEqual([esc_a, niveau]);
      expect(complements.map((c) => c.cle)).toEqual(source ? [`cal.esc.${source}`] : []);
      if (niveau === 'non_verifie') {
        expect([message.cle, manquants.map((m) => m.donnee)]).toEqual(['cal.esc.non_verifie', ['courant_max_a']]);
      } else {
        expect(message.parametres).toEqual({ esc: esc_a, moteur: courant_a });
      }
    }
  });

  it('contrôle 8, 80 A en 4S, fiche 30 A : 320 A demandés au moins', () => {
    const cas = { s: 6, s_max: 6, poussee: [essai(4, HELICE, [100, 80])], courant_max_a: 30 };
    expect(controler('decharge', { ...cas, batterie_a: 300 })).toMatchObject({
      niveau: 'orange', message: { parametres: { moteurs_a: 320 } }, complements: [{ cle: `cal.esc.${MINIMUM}` }],
    });
    expect(controler('decharge', { ...cas, batterie_a: 400 })).toMatchObject({ niveau: 'non_verifie', manquants: [{ donnee: 'courant_max_a' }] });
  });
});

// Contrôle 4 seul, sans les 7 autres dont le résultat était jeté : trois fois plus rapide (BUG-010).
describe('tirages au hasard, graine fixe', () => {
  const TIRAGES = 20000;

  /** Générateur mulberry32 : suite toujours identique pour une graine donnée. */
  function hasard(graine: number) {
    let etat = graine;
    const suivant = () => {
      etat = (etat + 0x6d2b79f5) | 0;
      let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const entier = (min: number, max: number) => min + Math.floor(suivant() * (max - min + 1));
    return { entier, parmi: <T>(...choix: T[]): T => choix[entier(0, choix.length - 1)], chance: (p: number) => suivant() < p };
  }

  it('aucune mesure, même hélice et même S ou moins, ne dépasse le courant d’un « ok »', () => {
    const { entier, parmi, chance } = hasard(4);
    let ok = 0;
    let ecartes = 0;
    for (let i = 0; i < TIRAGES; i++) {
      const s = entier(3, 6);
      const poussee = Array.from({ length: entier(0, 3) }, () =>
        essai(parmi(undefined, 2, 3, 4, 5, 6, 8, Number.NaN), parmi(HELICE, HELICE, AUTRE),
          ...Array.from({ length: entier(0, 3) }, (): [number, number] => [parmi(50, 90, 100, 100, Number.NaN), parmi(entier(10, 80), entier(10, 80), Number.NaN, -20)])),
      );
      const cas: Cas = { s, poussee, courant_max_a: chance(0.3) ? undefined : entier(10, 80), s_max: chance(0.3) ? undefined : entier(3, 8), esc_a: entier(10, 120) };
      const mesures = poussee.filter((t) => t.helice === HELICE && t.s !== undefined && t.s <= s).flatMap((t) => t.points.map((p) => p.courant_a)).filter((a) => a > 0);
      const { niveau, message } = controlerEsc(buildDuCas(cas));
      const plusForte = Math.max(0, ...mesures);
      if (niveau === 'ok') {
        ok++;
        const moteur_a = Number(message.parametres.moteur);
        if (plusForte > moteur_a || Number(cas.esc_a) < plusForte * 1.2 - 1e-6) {
          throw new Error(`Faux ok, tirage ${i} : ${JSON.stringify(cas)}`);
        }
      } else if (plusForte > 0) {
        ecartes++;
      }
    }
    // Le tirage doit vraiment atteindre les deux issues.
    expect(ok).toBeGreaterThan(TIRAGES / 20);
    expect(ecartes).toBeGreaterThan(TIRAGES / 20);
  });

  it('données complètes et cohérentes : jamais « non vérifié »', () => {
    const { entier, chance } = hasard(8);
    const niveaux = { rouge: 0, orange: 0, non_verifie: 0, ok: 0 };
    for (let i = 0; i < TIRAGES; i++) {
      const s = entier(3, 6);
      const s_max = entier(s, 8);
      const plein_a = entier(20, 60);
      // Courant qui monte avec les gaz et avec S ; l'autre hélice consomme un peu plus ou un peu moins.
      const montee = (helice: Helice, sEssai: number, facteur: number) =>
        essai(sEssai, helice, ...[50, 75, 100].map((gaz): [number, number] => [gaz, (plein_a * facteur * sEssai * gaz) / (s * 100)]));
      const exact = chance(0.5);
      const moinsDeS = chance(0.5);
      // Complet : sans tableau exact, un essai au S du build ou plus, ou aucun essai (BUG-008).
      const sMinAutre = exact || moinsDeS ? 2 : s;
      const poussee = [
        ...(exact ? [montee(HELICE, s, 1)] : []),
        ...(moinsDeS ? [montee(HELICE, s - 1, 1)] : []),
        ...(moinsDeS && !exact ? [montee(HELICE, s + 1, 1)] : []),
        ...(chance(0.5) ? [montee(AUTRE, entier(sMinAutre, s_max), entier(80, 130) / 100)] : []),
      ];
      // Sans tableau exact, la fiche est nécessaire ; cohérente, elle dépasse tous les essais à moins de S.
      const courant_max_a = exact && chance(0.5) ? undefined : plein_a + entier(0, 5);
      const { niveau } = controlerEsc(buildDuCas({ s, s_max, poussee, courant_max_a, esc_a: entier(10, 120) }));
      niveaux[niveau]++;
      if (niveau === 'non_verifie') {
        throw new Error(`Non vérifié à tort, tirage ${i} : ${JSON.stringify({ s, s_max, poussee, courant_max_a })}`);
      }
    }
    expect(Math.min(niveaux.rouge, niveaux.orange, niveaux.ok)).toBeGreaterThan(TIRAGES / 20);
  });
});
