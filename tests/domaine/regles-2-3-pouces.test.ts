/**
 * @jest-environment node
 *
 * Lot 041-11 : règles des quads de 2 à 3 pouces. Rien ne change pour les autres tailles.
 */
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerKv } from '@/domaine/compatibilite/electrique';
import { HELICE_SANS_VOL_PUBLIE_PO, MARGE_BASSE_SANS_VOL_PUBLIE, MARGE_TEMPS_VOL } from '@/domaine/parametres';

import { i18n } from '@/i18n';

import { quadTaille, resultatsTaillesActuelles } from '../jeux/tailles-actuelles';
import { enEspacesSimples } from '../jeux/textes';
import avant from './reference-avant-041-11.json';

// Seules lignes changées depuis (règles du PO) : KV de 1,8 pouce, lu 45 mm (BUG-016) ; KV de 1,2, 1,38, 1,77 et 1,8 pouce (BUG-018).
it('whoops, 3,5 pouces, 5 pouces et diamètre inconnu : mêmes résultats qu’avant ce lot', () => {
  expect(avant).toHaveLength(270);
  expect(resultatsTaillesActuelles()).toEqual(avant);
});

/** Bas et haut de la fourchette, en part de la valeur centrale. */
const parts = ({ valeur = NaN, fourchette_min: f }: ReturnType<typeof tempsVol>) =>
  [f?.basse, f?.haute].map((n) => Number(((n ?? NaN) / valeur).toFixed(4)));

describe('temps de vol de 2 à 3 pouces : aucun vol publié', () => {
  it('valeurs fixées', () => {
    expect(HELICE_SANS_VOL_PUBLIE_PO).toEqual({ des: 2, sous: 3.3 });
    expect(MARGE_BASSE_SANS_VOL_PUBLIE).toEqual({ tableau: 0.5, repli: 0.6 });
  });

  it.each([2, 2.5, 3, 3.29])('%s pouces sans tableau : même valeur et même haut qu’en 3,5 pouces, bas à − 60 %%', (diametre) => {
    const temps = tempsVol(quadTaille(diametre, 4), 'freestyle');
    const voisin = tempsVol(quadTaille(3.5, 4), 'freestyle');
    expect(parts(temps)).toEqual([0.4, 1.5]);
    expect(temps.valeur).toBe(voisin.valeur);
    expect(temps.fourchette_min?.haute).toBe(voisin.fourchette_min?.haute);
    expect(temps).toMatchObject({ qualite: 'tres_approximative', explication: { cle: 'cal.temps_vol.repli' } });
  });

  // 6 g/W : tableau bien plus optimiste que le repli. Sa valeur centrale n'est pas confirmée par le repli.
  it.each([2, 2.5, 3, 3.29])('%s pouces, tableau optimiste : jamais « exacte », bas à − 50 %%', (diametre) => {
    const temps = tempsVol(quadTaille(diametre, 4, 6), 'freestyle');
    expect(parts(temps)).toEqual([0.5, 1 + MARGE_TEMPS_VOL.dans_tableau.haut]);
    expect(temps).toMatchObject({ qualite: 'tres_approximative', explication: { cle: 'cal.temps_vol.tableau' } });
    expect(tempsVol(quadTaille(3.5, 4, 6), 'freestyle').qualite).toBe('exacte');
  });

  it('tableau défavorable : le haut monte toujours jusqu’au repli (ticket 040), et le bas descend', () => {
    const temps = tempsVol(quadTaille(2.5, 4, 1.5), 'freestyle');
    expect(parts(temps)[0]).toBe(0.5);
    expect(temps.fourchette_min?.haute).toBe(tempsVol(quadTaille(2.5, 4), 'freestyle').valeur);
    expect(temps.explication.cle).toBe('cal.temps_vol.tableau_incertain');
  });

  it('hors de ces tailles, la fourchette ne bouge pas', () => {
    expect(parts(tempsVol(quadTaille(1.99, 4), 'freestyle'))).toEqual([0.5, 1.5]);
    expect(parts(tempsVol(quadTaille(3.3, 4), 'freestyle'))).toEqual([0.5, 1.5]);
    expect(parts(tempsVol(quadTaille(3.3, 4, 6), 'freestyle'))).toEqual([0.75, 1.15]);
  });

  const NOTES = [{ cle: 'cal.temps_vol.note_2_3_pouces', parametres: {} }];

  // Sans tableau, tableau optimiste (« tableau »), tableau défavorable (« tableau_incertain »).
  it.each([undefined, 6, 1.5])('note aux bords de la plage, tableau à %s g/W', (g_par_w) => {
    const notes = (diametre?: number) => tempsVol(quadTaille(diametre, 4, g_par_w), 'freestyle').notes;
    expect([2, 2.5, 3, 3.29].map(notes)).toEqual([NOTES, NOTES, NOTES, NOTES]);
    expect([1.99, 3.3, 3.5, 5.1, undefined].map(notes)).toEqual([undefined, undefined, undefined, undefined, undefined]);
  });

  it('aucun temps calculé : pas de note', () => {
    const sansStyle = tempsVol(quadTaille(2.5, 4), undefined);
    const absurde = tempsVol(quadTaille(2.5, 4), 'freestyle', 1e308);
    expect([sansStyle, absurde].map(({ valeur, notes }) => [valeur, notes])).toEqual([[undefined, undefined], [undefined, undefined]]);
    expect(absurde.explication.cle).toBe('cal.temps_vol.non_calculable');
  });

  it('texte du PO, mot pour mot', () => {
    expect(enEspacesSimples(i18n.t('cal.temps_vol.note_2_3_pouces'))).toBe(
      "L'appli n'a pu comparer ce calcul à aucun vol réel avec des hélices de 2 à 3 pouces. La fourchette est donc volontairement large vers le bas.",
    );
  });

  it('quad trop lourd pour son tableau : toujours bloqué, sans note', () => {
    const quad = quadTaille(2.5, 4, 3);
    const lourd = { ...quad, lignes: [...quad.lignes, { role: 'divers', quantite: 1, libelle_divers: 'Lest', poids_divers_g: 2000 } as const] };
    expect(tempsVol(lourd, 'freestyle')).toMatchObject({ qualite: 'manquante', alerte: 'ne_vole_pas' });
    expect(tempsVol(lourd, 'freestyle').notes).toBeUndefined();
  });
});

it.each([
  [2, 5500, 'ok'], [2, 6001, 'orange'], [2, 7501, 'rouge'],
  [2.5, 4800, 'ok'], [2.5, 5001, 'orange'], [2.5, 6301, 'rouge'],
])('KV en 4S, hélice de %s pouces, %s KV : %s', (diametre, kv, niveau) => {
  expect(controlerKv(quadTaille(diametre, 4, undefined, kv)).niveau).toBe(niveau);
});

// Les sources n'ont de plage qu'en 4S : rien n'est déduit pour les autres batteries.
it.each([2, 2.5].flatMap((diametre) => [1, 2, 3, 5, 6].map((s) => [diametre, s])))('KV, %s pouces en %sS : non vérifié', (diametre, s) => {
  expect(controlerKv(quadTaille(diametre, s, undefined, 30000)).niveau).toBe('non_verifie');
});
