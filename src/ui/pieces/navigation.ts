/** Adresses des écrans de pièces, et écran d'où l'on vient : le bouton de retour porte son nom. */
import type { ParseKeys } from 'i18next';
import type { Href } from 'expo-router';

import type { CategoriePiece } from '@/catalogue/schema';

import { estCategorie } from '../catalogue/listes';

/** Écran d'où une fiche a été ouverte ; absent : la catégorie de la pièce. */
export type Depuis = 'accueil' | 'mes-pieces' | CategoriePiece;

export const lienFiche = (id: string, depuis?: Depuis) =>
  ({ pathname: '/catalogue/piece/[id]', params: { id, ...(depuis && { depuis }) } }) as const;

export const lienModifier = (id: string) => ({ pathname: '/catalogue/modifier/[id]', params: { id } }) as const;

/** `nom` : texte cherché, repris tel que tapé. */
export const lienAjouter = (depuis: Depuis, nom = '') => ({ pathname: '/catalogue/ajouter', params: { depuis, nom } }) as const;

/** Paramètre d'adresse, donc quelconque. */
export const lireDepuis = (texte: string | undefined): Depuis | undefined =>
  texte === 'accueil' || texte === 'mes-pieces' || estCategorie(texte) ? texte : undefined;

/** Écran de retour et son nom. */
export function retourVers(depuis: Depuis): { adresse: Href; libelle: ParseKeys } {
  switch (depuis) {
    case 'accueil':
      return { adresse: '/plus/catalogue', libelle: 'cat.titre' };
    case 'mes-pieces':
      return { adresse: '/catalogue/mes-pieces', libelle: 'perso.titre' };
    default:
      return {
        adresse: { pathname: '/catalogue/[categorie]', params: { categorie: depuis } },
        libelle: `cat.categorie.${depuis}`,
      };
  }
}
