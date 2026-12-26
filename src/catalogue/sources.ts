/** D'où viennent les pièces du catalogue, pour l'écran « À propos » (ticket 033a). */
import type { Catalogue } from './chargeur';
import type { SourcePiece } from './schema';

export type NombresParSource = Record<SourcePiece['type'], number> & { total: number };

/** Pièces que le catalogue propose, donc sans les pièces retirées. Le total est la somme des sources. */
export function compterParSource({ pieces }: Pick<Catalogue, 'pieces'>): NombresParSource {
  const nombres: NombresParSource = { fabricant: 0, boutique: 0, mesure_porteur: 0, total: 0 };
  for (const { source, retiree } of pieces) {
    if (retiree) continue;
    nombres[source.type] += 1;
    nombres.total += 1;
  }
  return nombres;
}
