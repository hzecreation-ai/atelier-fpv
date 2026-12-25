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
        cle: 'cal.poussee.exacte',
        parametres: { nombre: 4, poussee_g: 1650, s: 6, diametre_po: 5.1, pas_po: 3.6, pales: 3 },
      },
    });
  });

  // Hélice du build : 5,1 × 3,6 pouces, 3 pales, en 6S.
  it.each<[string, TableauPoussee[], number]>([
    ['le diamètre passe avant le pas', [tableau(5.1, 4.1, 3, 6, 1300), tableau(5, 3.6, 3, 6, 1200)], 5200],
    ['puis le pas le plus proche', [tableau(5.1, 3.8, 3, 6, 1300), tableau(5.1, 4, 3, 6, 1200)], 5200],
    ['un autre nombre de pales est écarté, même plus proche', [tableau(5.1, 3.6, 2, 6, 1000), tableau(5, 3.6, 3, 6, 1200)], 4800],
    ['à égale distance (5,0 et 5,2), la poussée la plus faible', [tableau(5.2, 3.6, 3, 6, 1300), tableau(5, 3.6, 3, 6, 1200)], 4800],
  ])('combinaison absente : %s', (_cas, tableaux, attendu) => {
    for (const ordre of [tableaux, [...tableaux].reverse()]) {
      expect(pousseeMax(moteur(ordre), helice(5.1, 3.6, 3), 6)).toMatchObject({
        valeur: attendu,
        qualite: 'approchee',
        explication: { cle: 'cal.poussee.approchee' },
      });
    }
  });

  // Exemples du PO (ticket 002, 2026-12-25) : [diamètre, pas, pales] du build, puis du tableau.
  it.each<[string, [number, number, number], [number, number, number], 'approchee' | 'manquante']>([
    ['5,1 / 5,0 po (2,0 %)', [5.1, 3.6, 3], [5, 3.6, 3], 'approchee'],
    ['5,1 / 4,9 po (3,9 %)', [5.1, 3.6, 3], [4.9, 3.6, 3], 'approchee'],
    ['5,0 / 5,2 po (4,0 %, limite)', [5, 3.6, 3], [5.2, 3.6, 3], 'approchee'],
    ['5,0 / 5,25 po (5,0 %)', [5, 3.6, 3], [5.25, 3.6, 3], 'manquante'],
    ['3,5 / 3,6 po (2,9 %)', [3.5, 2, 3], [3.6, 2, 3], 'approchee'],
    ['3,5 / 3,0 po (14,3 %)', [3.5, 2, 3], [3, 2, 3], 'manquante'],
    ['3,0 / 5,0 po (66,7 %)', [3, 2, 3], [5, 2, 3], 'manquante'],
    ['31 mm / 1,2 po (1,6 %)', [1.22, 1, 3], [1.2, 1, 3], 'approchee'],
    ['31 / 32 mm (3,3 %)', [1.22, 1, 3], [1.26, 1, 3], 'approchee'],
    ['31 / 35 mm (13,1 %)', [1.22, 1, 3], [1.38, 1, 3], 'manquante'],
    ['40 / 41 mm (2,5 %)', [1.57, 1, 3], [1.61, 1, 3], 'approchee'],
    ['40 / 42 mm (5,1 %)', [1.57, 1, 3], [1.65, 1, 3], 'manquante'],
    ['40 / 31 mm (22,3 %)', [1.57, 1, 3], [1.22, 1, 3], 'manquante'],
    ['pas 3,6 / 4,1 (13,9 %)', [5.1, 3.6, 3], [5.1, 4.1, 3], 'approchee'],
    ['pas 4,0 / 4,6 (15,0 %, limite)', [5.1, 4, 3], [5.1, 4.6, 3], 'approchee'],
    ['pas 3,6 / 4,3 (19,4 %)', [5.1, 3.6, 3], [5.1, 4.3, 3], 'manquante'],
    ['3 / 2 pales', [5.1, 3.6, 3], [5.1, 3.6, 2], 'manquante'],
  ])('limites d’écart, %s', (_cas, duBuild, duTableau, qualite) => {
    const poussee = pousseeMax(moteur([tableau(...duTableau, 6, 1000)]), helice(...duBuild), 6);
    expect(poussee.qualite).toBe(qualite);
    expect(poussee.valeur).toBe(qualite === 'approchee' ? 4000 : undefined);
  });

  it('pales inconnues : au mieux « approchée », et la donnée manquante est citée', () => {
    expect(pousseeMax(moteur([tableau(5.1, 3.6, 2, 6, 1650)]), helice(5.1, 3.6), 6)).toMatchObject({
      valeur: 6600,
      qualite: 'approchee',
      manquants: [{ role: 'helice', donnee: 'pales', nom: 'Hélice 5 pouces' }],
    });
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
