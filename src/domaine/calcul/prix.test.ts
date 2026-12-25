import { buildAio, buildAvecPiece, buildComplet, buildSans } from '../../../tests/jeux/builds';

import { prixTotal } from './prix';

describe('prixTotal', () => {
  it('additionne les prix en centimes (moteurs × 4, hélices × 4)', () => {
    expect(prixTotal(buildComplet())).toMatchObject({
      valeur: 36400,
      qualite: 'exacte',
      incomplet: false,
      manquants: [],
      diversNonComptes: 1,
    });
  });

  it('carte tout-en-un : son prix compte une fois, sans rôle intégré manquant', () => {
    expect(prixTotal(buildAio())).toMatchObject({ valeur: 32400, qualite: 'exacte', incomplet: false, manquants: [] });
  });

  it('prix manquant : somme des prix connus, signalée « incomplet »', () => {
    expect(prixTotal(buildAvecPiece('moteur', { prix_centimes: undefined }))).toMatchObject({
      valeur: 27600, // 36 400 − 4 × 2 200
      qualite: 'approchee',
      incomplet: true,
      manquants: [{ role: 'moteur', donnee: 'prix_centimes', nom: 'Moteur 2207' }],
      explication: { cle: 'cal.prix.incomplet' },
    });
  });

  it('accepte un prix de 0 (pièce offerte ou récupérée)', () => {
    expect(prixTotal(buildAvecPiece('batterie', { prix_centimes: 0 }))).toMatchObject({ valeur: 33200, incomplet: false });
  });

  it.each([null, -100, NaN])('un prix de %s n’est pas un prix connu', (prix_centimes) => {
    expect(prixTotal(buildAvecPiece('batterie', { prix_centimes }))).toMatchObject({ valeur: 33200, incomplet: true });
  });

  it('aucun prix connu : pas de « 0 € »', () => {
    const chassis = buildAvecPiece('chassis', { prix_centimes: undefined }).lignes.slice(0, 1);
    const prix = prixTotal(buildComplet({ lignes: chassis }));
    expect(prix.valeur).toBeUndefined();
    expect(prix).toMatchObject({ qualite: 'manquante', incomplet: true });
  });

  it('build vide : pas de valeur, et rien d’incomplet', () => {
    const prix = prixTotal(buildComplet({ lignes: [] }));
    expect(prix.valeur).toBeUndefined();
    expect(prix).toMatchObject({ qualite: 'manquante', incomplet: false, manquants: [] });
  });

  it('un rôle sans pièce choisie ne rend pas le prix incomplet', () => {
    expect(prixTotal(buildSans('camera'))).toMatchObject({ valeur: 33900, incomplet: false });
  });
});
