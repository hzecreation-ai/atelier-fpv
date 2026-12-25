import { buildComplet, buildSans, helice, moteur, tableau } from '../../../tests/jeux/builds';

import type { TableauPoussee } from '../modele/piece';

import { pousseeMax, pousseeMaxDuBuild } from './poussee';

describe('pousseeMax', () => {
  it('combinaison présente dans le tableau : 4 × poussée à plein gaz, « exacte »', () => {
    const tableaux = [tableau(5, 3.6, 3, 6, 1500), tableau(5.1, 3.6, 3, 6, 1650), tableau(5.1, 3.6, 3, 4, 1100)];
    expect(pousseeMax(moteur(tableaux), helice(5.1, 3.6, 3), 6)).toEqual({
      valeur: 6600,
      qualite: 'exacte',
      manquants: [],
      explication: {
        cle: 'calcul.poussee.exacte',
        parametres: { nombre: 4, poussee_g: 1650, s: 6, diametre_po: 5.1, pas_po: 3.6, pales: 3 },
      },
    });
  });

  // Hélice du build : 5,1 × 3,6 pouces, 3 pales, en 6S.
  it.each<[string, TableauPoussee[], number]>([
    ['le diamètre passe avant le pas', [tableau(5.1, 4.9, 3, 6, 1000), tableau(5, 3.6, 3, 6, 1200)], 4000],
    ['puis le pas passe avant les pales', [tableau(5.1, 3.8, 2, 6, 1000), tableau(5.1, 4, 3, 6, 1200)], 4000],
    ['puis les pales', [tableau(5.1, 3.6, 5, 6, 1200), tableau(5.1, 3.6, 2, 6, 1000)], 4000],
    ['à égale distance (5,0 et 5,2), la poussée la plus faible', [tableau(5.2, 3.6, 3, 6, 1300), tableau(5, 3.6, 3, 6, 1200)], 4800],
  ])('combinaison absente : %s', (_cas, tableaux, attendu) => {
    for (const ordre of [tableaux, [...tableaux].reverse()]) {
      expect(pousseeMax(moteur(ordre), helice(5.1, 3.6, 3), 6)).toMatchObject({
        valeur: attendu,
        qualite: 'approchee',
        explication: { cle: 'calcul.poussee.approchee' },
      });
    }
  });

  it('pas inconnu : au mieux « approchée », et la donnée manquante est citée', () => {
    expect(pousseeMax(moteur([tableau(5.1, 3.6, 3, 6, 1650)]), helice(5.1, undefined, 3), 6)).toMatchObject({
      valeur: 6600,
      qualite: 'approchee',
      manquants: [{ role: 'helice', donnee: 'pas_po', nom: 'Hélice 5 pouces' }],
    });
  });

  it.each<[string, TableauPoussee[] | undefined]>([
    ['aucun tableau', undefined],
    ['tableau vide', []],
    ['autre nombre d’éléments seulement', [tableau(5.1, 3.6, 3, 4, 1100)]],
    ['pas de mesure à 100 % de gaz', [tableau(5.1, 3.6, 3, 6, null)]],
  ])('%s : manquante, sans chiffre', (_cas, tableaux) => {
    const poussee = pousseeMax(moteur(tableaux), helice(5.1, 3.6, 3), 6);
    expect(poussee.valeur).toBeUndefined();
    expect(poussee).toMatchObject({
      qualite: 'manquante',
      manquants: [{ role: 'moteur', donnee: 'poussee', nom: 'Moteur 2207' }],
    });
  });

  it('cite chaque pièce ou dimension indispensable absente', () => {
    expect(pousseeMax(undefined, undefined, undefined).manquants).toEqual([
      { role: 'moteur', donnee: 'piece' },
      { role: 'helice', donnee: 'piece' },
      { role: 'batterie', donnee: 's' },
    ]);
    const sansDiametre = pousseeMax(moteur([tableau(5.1, 3.6, 3, 6, 1650)]), helice(), 6);
    expect(sansDiametre.valeur).toBeUndefined();
    expect(sansDiametre.manquants).toEqual([{ role: 'helice', donnee: 'diametre_po', nom: 'Hélice 5 pouces' }]);
  });

  it('la valeur saisie (un moteur) passe avant le tableau, et suffit sans tableau', () => {
    const attendu = { valeur: 6000, qualite: 'saisie', manquants: [] };
    expect(pousseeMax(moteur([tableau(5.1, 3.6, 3, 6, 1650)]), helice(5.1, 3.6, 3), 6, 1500)).toMatchObject(attendu);
    expect(pousseeMax(moteur(), undefined, undefined, 1500)).toMatchObject(attendu);
  });

  it.each([0, -1, NaN])('une saisie de %s est ignorée', (saisie) => {
    expect(pousseeMax(moteur([tableau(5.1, 3.6, 3, 6, 1650)]), helice(5.1, 3.6, 3), 6, saisie)).toMatchObject({
      valeur: 6600,
      qualite: 'exacte',
    });
  });
});

describe('pousseeMaxDuBuild', () => {
  it('prend le moteur, l’hélice, la batterie et la saisie du build', () => {
    expect(pousseeMaxDuBuild(buildComplet())).toMatchObject({ valeur: 6600, qualite: 'exacte' });
    expect(pousseeMaxDuBuild(buildComplet({ poussee_saisie_g: 1500 }))).toMatchObject({ valeur: 6000, qualite: 'saisie' });
    expect(pousseeMaxDuBuild(buildSans('batterie')).manquants).toEqual([{ role: 'batterie', donnee: 's' }]);
  });
});
