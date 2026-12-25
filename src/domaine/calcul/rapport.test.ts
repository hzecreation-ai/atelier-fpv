import { buildAvecPiece, buildComplet, buildSans, moteur, tableau } from '../../../tests/jeux/builds';

import { etiquettePousseePoids, rapportPousseePoids, type EtiquettePousseePoids } from './rapport';

describe('etiquettePousseePoids', () => {
  it.each<[number, EtiquettePousseePoids]>([
    [0.5, 'insuffisant'],
    [1.999, 'insuffisant'],
    [2, 'juste'],
    [2.999, 'juste'],
    [3, 'tranquille'],
    [4.999, 'tranquille'],
    [5, 'freestyle'],
    [8, 'freestyle'],
    [8.001, 'tres_nerveux'],
    [14, 'tres_nerveux'],
  ])('%s:1 → %s', (rapport, attendu) => {
    expect(etiquettePousseePoids(rapport)).toBe(attendu);
  });
});

describe('rapportPousseePoids', () => {
  // Poids avec batterie : 530,5 g. Poussée saisie pour un moteur = rapport × 530,5 ÷ 4.
  it.each<[number, number, EtiquettePousseePoids, string]>([
    [132.625, 1, 'insuffisant', 'orange'],
    [265.25, 2, 'juste', 'neutre'],
    [397.875, 3, 'tranquille', 'neutre'],
    [663.125, 5, 'freestyle', 'neutre'],
    [1061, 8, 'freestyle', 'neutre'],
    [1326.25, 10, 'tres_nerveux', 'neutre'],
  ])('%s g par moteur → %s:1, « %s » (%s)', (poussee_saisie_g, valeur, etiquette, niveau) => {
    expect(rapportPousseePoids(buildComplet({ poussee_saisie_g }))).toMatchObject({
      valeur,
      etiquette,
      niveau,
      qualite: 'saisie',
    });
  });

  it('divise la poussée du tableau par le poids avec batterie', () => {
    const rapport = rapportPousseePoids(buildComplet());
    expect(rapport.valeur).toBeCloseTo(12.441, 3); // 6 600 ÷ 530,5
    expect(rapport).toMatchObject({
      qualite: 'exacte',
      explication: { cle: 'calcul.rapport.explication', parametres: { poussee_g: 6600, poids_g: 530.5 } },
    });
  });

  it('garde la qualité « approchée » de la poussée', () => {
    const { caracteristiques } = moteur([tableau(5, 3.6, 3, 6, 1500)]);
    expect(rapportPousseePoids(buildAvecPiece('moteur', { caracteristiques })).qualite).toBe('approchee');
  });

  it('poids ou poussée manquants : ni valeur ni étiquette', () => {
    const sansPoids = rapportPousseePoids(buildAvecPiece('vtx', { poids_g: undefined }));
    const sansTableau = rapportPousseePoids(buildAvecPiece('moteur', { caracteristiques: {} }));
    for (const rapport of [sansPoids, sansTableau]) {
      expect(rapport.valeur).toBeUndefined();
      expect(rapport.etiquette).toBeUndefined();
      expect(rapport.qualite).toBe('manquante');
    }
    expect(sansPoids.manquants).toEqual([{ role: 'vtx', donnee: 'poids_g', nom: 'VTX' }]);
    expect(sansTableau.manquants).toEqual([{ role: 'moteur', donnee: 'poussee', nom: 'Moteur 2207' }]);
  });

  it('une pièce absente des deux calculs n’est citée qu’une fois', () => {
    expect(rapportPousseePoids(buildSans('moteur')).manquants).toEqual([{ role: 'moteur', donnee: 'piece' }]);
  });
});
