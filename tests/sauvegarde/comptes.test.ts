/** Nombres du tableau et du bilan de l'import (ticket 031d). */
import { compter, estVide } from '@/sauvegarde/comptes';

import { lireFichier, retirerBatterie } from '../jeux/sauvegardes';

it('ni cycle annulé, ni pièce retirée ; quads archivés compris', () => {
  const { donnees } = lireFichier((d) => {
    d.piecesPerso[0].archive = 1;
    d.piecesPerso[1].archive = 0;
  }).sauvegarde;
  expect(donnees.cycles).toHaveLength(2);
  expect(donnees.quads.map(({ archive }) => archive)).toEqual([0, 1]);
  expect(compter(donnees)).toEqual({ batteries: 2, cycles: 1, quads: 2, builds: 2, pieces: 1 });
});

it('vide : seulement des réglages ; une seule batterie suffit pour ne pas l’être', () => {
  const vider = (garderBatterie: boolean) =>
    lireFichier((d) => {
      if (!garderBatterie) d.batteries.forEach(({ id }) => retirerBatterie(d, String(id)));
      for (const table of ['piecesPerso', 'builds', 'buildPieces', 'quads', 'quadPieces', 'quadHistorique', 'batteriesQuads'] as const) d[table] = [];
      d.cycles.forEach((cycle) => (cycle.quad_id = null));
    }).sauvegarde.donnees;
  expect(estVide(vider(false))).toBe(true);
  expect(estVide(vider(true))).toBe(false);
});
