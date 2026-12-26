/** Contrôles rappelés avant de créer une fiche : elle ne les montrera plus. */
import type { BuildPret } from '@/pieces';

import type { CompteControles } from '../builds/comparaison';
import { preparerCompatibilite } from '../builds/compatibilite';

/**
 * Chaque niveau et son nombre, du plus grave au moins grave. Ceux qui attendent une pièce comptent parmi les non
 * vérifiés. Les OK ne sont dits que si tout est OK et qu'aucune pièce n'est introuvable : ils passeraient pour un feu vert.
 */
export function compterNiveaux(pret: BuildPret): readonly CompteControles[] {
  const { lignes, enAttente, ok } = preparerCompatibilite(pret);
  const signales = [...lignes, ...enAttente];
  if (signales.length === 0) return pret.introuvables.length > 0 ? [] : [{ niveau: 'ok', nombre: ok.length }];
  return (['rouge', 'orange', 'non_verifie'] as const)
    .map((niveau) => ({ niveau, nombre: signales.filter((controle) => controle.niveau === niveau).length }))
    .filter(({ nombre }) => nombre > 0);
}
