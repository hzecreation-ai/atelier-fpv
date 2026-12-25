import { buildComplet } from '../../../tests/jeux/builds';
import { buildCompatible } from '../../../tests/jeux/compatibilite';

import { controlerCompatibilite } from './controler';
import { CONTROLES } from './resultat';

const niveaux = (...args: Parameters<typeof buildCompatible>) =>
  controlerCompatibilite(buildCompatible(...args)).map((r) => [r.controle, r.niveau]);

describe('controlerCompatibilite', () => {
  it('build compatible : 8 contrôles ok, dans l’ordre de CAL-5', () => {
    expect(niveaux()).toEqual(CONTROLES.map((controle) => [controle, 'ok']));
  });

  it('trie rouge, orange, non vérifié, ok, puis dans l’ordre de CAL-5', () => {
    expect(niveaux({ batterie: { c: 50 }, moteur: { kv: 3000, entraxe_mm: [12, 12] }, camera: { format: undefined }, helice: { diametre_po: 5.2 } })).toEqual([
      ['entraxe_moteur', 'rouge'],
      ['kv', 'rouge'],
      ['helice', 'orange'],
      ['decharge', 'orange'],
      ['camera', 'non_verifie'],
      ['entraxe_pile', 'ok'],
      ['esc', 'ok'],
      ['elements', 'ok'],
    ]);
  });

  it('build vide : tout est non vérifié, avec des données citées', () => {
    const resultats = controlerCompatibilite(buildComplet({ lignes: [] }));
    expect(resultats.map((r) => r.controle)).toEqual(CONTROLES);
    for (const { niveau, manquants } of resultats) {
      expect(niveau).toBe('non_verifie');
      expect(manquants.length).toBeGreaterThan(0);
      expect(manquants.every((m) => m.donnee === 'piece')).toBe(true);
    }
  });

  it.each([undefined, null, 'abîmé', 3, []])('caractéristiques %j partout : non vérifié, sans exception', (caracteristiques) => {
    const { lignes } = buildComplet();
    const abime = lignes.map((l) => (l.role === 'divers' ? l : { ...l, piece: { ...l.piece, caracteristiques } }));
    const resultats = controlerCompatibilite(buildComplet({ lignes: abime as typeof lignes }));
    expect(new Set(resultats.map((r) => r.niveau))).toEqual(new Set(['non_verifie']));
  });

  it('ne modifie pas le build', () => {
    const build = buildCompatible();
    const copie = structuredClone(build);
    controlerCompatibilite(build);
    expect(build).toEqual(copie);
  });
});
