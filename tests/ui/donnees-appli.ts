/**
 * Base de l'appli dans un test d'écran : sql.js à la place du téléphone. En tête du fichier de test :
 * `jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));`, puis `nouvelleBase()`
 * dans un `beforeEach`. L'importer aussi en tête (`import './donnees-appli';`) : `baseSqlJs` ajoute un `beforeAll`.
 */
import { creerDepotsDeTest } from '../baseSqlJs';

type Donnees = Awaited<ReturnType<typeof creerDepotsDeTest>>;

let donnees: Donnees | undefined;
let enPanne = false;

export async function nouvelleBase(options?: Parameters<typeof creerDepotsDeTest>[0]): Promise<Donnees> {
  enPanne = false;
  donnees = await creerDepotsDeTest(options);
  return donnees;
}

/** Ouverture impossible, jusqu'à `mettreEnPanne(false)`. */
export const mettreEnPanne = (panne = true) => void (enPanne = panne);

/** Même nom que dans `@/donnees/ouverture`, qu'il remplace. */
export async function ouvrirDonnees() {
  if (enPanne) throw new Error('base en panne');
  return (donnees ?? (await nouvelleBase())).depots;
}
