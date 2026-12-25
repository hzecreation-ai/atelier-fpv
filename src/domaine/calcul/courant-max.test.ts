import { buildCompatible } from '../../../tests/jeux/compatibilite';

import { courantMaxMoteur } from './courant-max';

const HELICE = { diametre_po: 5.1, pas_po: 3.6, pales: 3 };
const AUTRE = { ...HELICE, pas_po: 4 };
type Point = [gaz_pct: unknown, courant_a: unknown];
const essai = (s: unknown, helice: unknown, ...points: Point[]) => ({
  helice, s, points: points.map(([gaz_pct, courant_a]) => ({ gaz_pct, poussee_g: 900, courant_a })),
});
/** Build 6S avec l'hélice `HELICE` ; moteur de `s_max` 6 et fiche à 45 A, sauf mention. */
const courant = (poussee: unknown, moteur: object = {}, autres: object = {}) =>
  courantMaxMoteur(buildCompatible({ moteur: { poussee, ...moteur }, ...autres }));

const tableau = (courant_a: number, okPossible = true) => ({ courant_a, source: 'tableau', okPossible });
const fiche = (courant_a: number, okPossible = true) => ({ courant_a, source: 'fiche', okPossible });
const minimum = (courant_a: number) => ({ courant_a, source: 'minimum', okPossible: false });
const SANS_FICHE = { courant_max_a: undefined };

describe('courantMaxMoteur', () => {
  it.each<[string, unknown, object, object | undefined]>([
    // 1. Valeur de départ : tableau exact.
    ['plein gaz, même hélice, même S', [essai(6, HELICE, [50, 9], [100, 38])], {}, tableau(38)],
    ['plusieurs pleins gaz : le plus élevé', [essai(6, HELICE, [100, 38], [100, 41]), essai(6, HELICE, [100, 39])], {}, tableau(41)],
    ['un plein gaz illisible sur deux : tableau douteux', [essai(6, HELICE, [100, 48], [100, Number.NaN])], {}, minimum(48)],
    // 1. Valeur de départ : fiche.
    ['pas de tableau', undefined, {}, fiche(45)],
    ['tableau absent', null, {}, fiche(45)],
    ['aucun essai', [], {}, fiche(45)],
    // 7. Essai sans aucun courant lisible, quel que soit son S (BUG-007).
    ['tableaux illisibles', 'aucun', {}, fiche(45, false)],
    ['tableau null', [null], {}, fiche(45, false)],
    ['points illisibles', [{ helice: HELICE, s: 6, points: 'abîmé' }], {}, fiche(45, false)],
    ['point null', [{ helice: HELICE, s: 6, points: [null] }], {}, fiche(45, false)],
    ['courant négatif', [essai(6, HELICE, [100, -50])], {}, fiche(45, false)],
    ['autre hélice plus faible', [essai(6, AUTRE, [100, 38])], {}, fiche(45)],
    ['autre hélice plus forte : fiche relevée', [essai(6, AUTRE, [100, 50])], {}, fiche(50)],
    ['autre hélice plus forte, à moins de S', [essai(4, AUTRE, [90, 50]), essai(6, AUTRE, [100, 30])], {}, fiche(50)],
    ['autre hélice, à plus de S : ne prouve rien', [essai(8, AUTRE, [100, 50])], {}, fiche(45)],
    ['hélice d’essai inconnue, plus forte : fiche relevée, sans « ok »', [essai(6, undefined, [100, 50])], {}, fiche(50, false)],
    ['hélice d’essai inconnue, égale à la fiche', [essai(6, undefined, [100, 45])], {}, fiche(45, false)],
    ['hélice d’essai inconnue, sous la fiche', [essai(6, undefined, [100, 44.9])], {}, fiche(45)],
    ['hélice d’essai inconnue, à plus de S : ne prouve rien', [essai(8, undefined, [100, 50])], {}, fiche(45)],
    ['hélice d’essai inconnue, sous la fiche relevée par une autre', [essai(6, undefined, [100, 50]), essai(6, AUTRE, [100, 52])], {}, fiche(52)],
    ['pas inconnu, mais autre diamètre : autre hélice', [essai(6, { diametre_po: 3.5, pales: 3 }, [100, 50])], {}, fiche(50)],
    ['pas inconnu, plus fort que le tableau exact', [essai(6, HELICE, [100, 48]), essai(6, { diametre_po: 5.1, pales: 3 }, [100, 50])], {}, tableau(48, false)],
    ['pas inconnu, égal au tableau exact', [essai(6, HELICE, [100, 48]), essai(6, { diametre_po: 5.1, pales: 3 }, [100, 48])], {}, tableau(48)],
    ['pas inconnu, sans fiche', [essai(6, { diametre_po: 5.1, pales: 3 }, [100, 50])], SANS_FICHE, undefined],
    ['autre hélice seule, sans fiche', [essai(6, AUTRE, [100, 50])], SANS_FICHE, undefined],
    // 2. La fiche ne couvre pas le S du build.
    ['s_max 4', undefined, { s_max: 4 }, minimum(45)],
    ['s_max 4, essai en 6S avec une autre hélice', [essai(6, AUTRE, [100, 30])], { s_max: 4 }, minimum(45)],
    ['s_max 6, essais en 4S seulement', [essai(4, AUTRE, [100, 30])], {}, minimum(45)],
    ['même hélice en 4S seulement', [essai(4, HELICE, [100, 30])], {}, minimum(45)],
    ['même hélice en 5S, juste sous le S du build', [essai(5, HELICE, [100, 30])], {}, minimum(45)],
    ['même hélice en 4S, autre hélice en 6S', [essai(4, HELICE, [100, 30]), essai(6, AUTRE, [100, 40])], {}, minimum(45)],
    ['hélice inconnue en 4S, autre hélice en 6S', [essai(4, undefined, [100, 30]), essai(6, AUTRE, [100, 40])], {}, minimum(45)],
    ['même hélice en 4S, hélice inconnue en 6S', [essai(4, HELICE, [100, 30]), essai(6, undefined, [100, 40])], {}, fiche(45)],
    ['même hélice en 4S et en 8S', [essai(4, HELICE, [100, 30]), essai(8, HELICE, [100, 60])], {}, fiche(45)],
    ['même hélice en 6S sans plein gaz', [essai(4, HELICE, [100, 30]), essai(6, HELICE, [90, 40])], {}, fiche(45)],
    ['autre hélice en 4S, même hélice au S illisible', [essai(4, AUTRE, [100, 30]), essai(null, HELICE, [100, 40])], {}, minimum(45)],
    ['autre hélice en 6S, même hélice au S illisible', [essai(6, AUTRE, [100, 30]), essai(null, HELICE, [100, 40])], {}, fiche(45)],
    ['s_max inconnu, sans tableau', undefined, { s_max: undefined }, fiche(45)],
    ['s_max inconnu, essais en 4S seulement', [essai(4, AUTRE, [100, 30])], { s_max: undefined }, minimum(45)],
    ['s_max illisible, essais en 4S seulement', [essai(4, AUTRE, [100, 30])], { s_max: Number.NaN }, minimum(45)],
    ['s_max inconnu, un essai en 6S', [essai(4, AUTRE, [100, 30]), essai(6, AUTRE, [100, 40])], { s_max: undefined }, fiche(45)],
    ['s_max inconnu, un essai au S illisible en plus', [essai(4, AUTRE, [100, 30]), essai(null, AUTRE, [100, 40])], { s_max: undefined }, minimum(45)],
    ['s_max 4, mais tableau exact', [essai(6, HELICE, [100, 38])], { s_max: 4 }, tableau(38)],
    // 7. Essai sans aucun courant lisible (BUG-007) : jamais « ok » sur la fiche, source inchangée.
    ['essai en 6S sans mesure, autre hélice en 4S', [essai(6, HELICE), essai(4, AUTRE, [100, 30])], {}, fiche(45, false)],
    ['essai en 4S sans mesure, seul', [essai(4, HELICE, [100, Number.NaN])], {}, minimum(45)],
    ['essai en 8S sans mesure, autre hélice en 6S', [essai(8, HELICE), essai(6, AUTRE, [100, 30])], {}, fiche(45, false)],
    ['essai au S illisible et sans mesure', [essai(null, HELICE), essai(6, AUTRE, [100, 30])], {}, fiche(45, false)],
    ['essai sans mesure, mais tableau exact', [essai(4, HELICE), essai(6, HELICE, [100, 38])], {}, tableau(38)],
    // 3. Mesure plus forte dans des conditions moins exigeantes.
    ['au-dessus de la fiche', [essai(6, HELICE, [80, 40], [90, 50])], {}, minimum(50)],
    ['égale à la fiche', [essai(6, HELICE, [90, 45])], {}, minimum(45)],
    ['sous la fiche', [essai(6, HELICE, [90, 44.9])], {}, fiche(45)],
    ['au-dessus de la fiche annoncée, sous la fiche relevée', [essai(6, HELICE, [90, 50]), essai(6, AUTRE, [100, 52])], {}, fiche(52)],
    ['sans fiche', [essai(6, HELICE, [90, 20])], SANS_FICHE, minimum(20)],
    ['gaz illisible, courant lisible', [essai(6, HELICE, [null, 50])], {}, minimum(50)],
    ['à moins de S', [essai(4, HELICE, [100, 50])], {}, minimum(50)],
    ['à plus de S : ne prouve rien', [essai(8, HELICE, [100, 50])], {}, fiche(45)],
    ['contredit son propre plein gaz', [essai(6, HELICE, [90, 50], [100, 48])], {}, minimum(50)],
    ['égale au tableau exact', [essai(6, HELICE, [90, 48], [100, 48])], {}, tableau(48)],
    ['contredit le tableau exact, à moins de S', [essai(4, HELICE, [100, 50]), essai(6, HELICE, [100, 48])], {}, minimum(50)],
    ['aucune mesure lisible, sans fiche', [essai(6, HELICE, [90, -50])], SANS_FICHE, undefined],
    // 5. S d'un essai illisible.
    ['S illisible, plus fort que la fiche', [essai('6', HELICE, [100, 50])], {}, fiche(45, false)],
    ['S illisible, égal à la fiche', [essai(undefined, HELICE, [100, 45])], {}, fiche(45, false)],
    ['S illisible, autre hélice, égal à la fiche', [essai(undefined, AUTRE, [100, 45])], {}, fiche(45)],
    ['S illisible, autre hélice, plus fort que la fiche', [essai(undefined, AUTRE, [100, 50])], {}, fiche(45, false)],
    ['S illisible, hélice inconnue, égal à la fiche', [essai(undefined, undefined, [100, 45])], {}, fiche(45, false)],
    ['S illisible, sous la fiche', [essai(undefined, HELICE, [100, 44.9])], {}, fiche(45)],
    ['S illisible, égal au tableau exact', [essai(undefined, HELICE, [100, 48]), essai(6, HELICE, [100, 48])], {}, tableau(48)],
    ['S non entier, plus fort que le tableau exact', [essai(5.5, AUTRE, [100, 50]), essai(6, HELICE, [100, 48])], {}, tableau(48, false)],
    ['S illisible, sans fiche', [essai(null, HELICE, [100, 50])], SANS_FICHE, undefined],
  ])('%s', (_cas, poussee, moteur, attendu) => {
    expect(courant(poussee, moteur)).toEqual(attendu);
  });

  it('hélice du build incomplète : aucun essai n’est « de la même hélice »', () => {
    expect(courant([essai(6, HELICE, [100, 38])], {}, { helice: { pales: undefined } })).toEqual(fiche(45));
    expect(courant([essai(6, HELICE, [100, 50])], {}, { helice: { pales: undefined } })).toEqual(fiche(50, false));
  });

  it('S du build absent ou illisible : fiche seule, jamais de « ok » (ticket 038)', () => {
    for (const batterie of [null, { s: undefined }, { s: Number.NaN }]) {
      expect(courant([essai(6, HELICE, [100, 38])], {}, { batterie })).toEqual(fiche(45, false));
      expect(courant([essai(6, HELICE, [100, 50])], {}, { batterie })).toEqual(fiche(45, false));
    }
  });

  it('rien de connu : indéfini', () => {
    expect(courantMaxMoteur(buildCompatible({ moteur: null }))).toBeUndefined();
  });
});
