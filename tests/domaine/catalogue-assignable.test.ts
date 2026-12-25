/**
 * Les pièces du catalogue (ticket 005) alimentent directement le moteur : elles doivent rester
 * assignables à `Piece`. Le contrôle de types est fait par `npm run typecheck`, pas par Jest.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { CategoriePiece as CategorieCatalogue, PieceCatalogue, PieceCatalogueDe } from '@/catalogue/schema';
import { poidsTotal } from '@/domaine/calcul/poids';
import type { LigneBuild } from '@/domaine/modele/build';
import type { CaracteristiquesParCategorie, CategoriePiece, Piece } from '@/domaine/modele/piece';

import { buildComplet } from '../jeux/builds';

/** Caractéristiques du catalogue inconnues de `Piece` : TypeScript les accepterait en silence. */
type ChampsInconnus = {
  [C in CategorieCatalogue]: Exclude<keyof PieceCatalogueDe<C>['caracteristiques'], keyof CaracteristiquesParCategorie[C]>;
}[CategorieCatalogue];
type ChampsDePieceInconnus = Exclude<keyof PieceCatalogue, keyof Piece>;

/** Ne compile que si `T` est vide ; sinon l'erreur cite le champ oublié. */
function aucun<T extends never>(): T[] {
  return [];
}

const pieces: readonly Piece[] = chargerCatalogue().pieces;

describe('catalogue embarqué et modèle du domaine', () => {
  it('charge des pièces assignables à Piece, sans champ inconnu (contrôle de types)', () => {
    expect(pieces.length).toBeGreaterThan(0);
    expect([...aucun<ChampsInconnus>(), ...aucun<ChampsDePieceInconnus>()]).toEqual([]);
  });

  it.each(pieces.map((piece) => [piece.id, piece] as const))('« %s » est comptée dans un build', (_id, piece) => {
    const categorie: CategoriePiece = piece.categorie;
    const base = buildComplet();
    const lignes = [
      ...base.lignes.filter((l) => l.role !== categorie),
      // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
      { role: categorie, quantite: 1, piece } as LigneBuild,
    ];
    const { avecBatterie } = poidsTotal({ ...base, lignes });
    expect(avecBatterie).toMatchObject({ qualite: 'exacte', manquants: [] });
  });
});
