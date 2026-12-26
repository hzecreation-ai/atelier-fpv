/** Valide un build en quad (CAL-7) : une fiche entière, ou rien. */
import type { creerDepots } from '@/donnees/depots';
import { lireBuildPret } from '@/pieces';

import { copierPieces } from './index';

export interface NouvelleFiche {
  nom: string;
  /** AAAA-MM-JJ ; `null` : non renseignée. */
  date_construction: string | null;
}

/**
 * Rend l'identifiant du quad, ou `null` s'il reste une pièce à régler : rien n'est alors créé. Le build est relu dans
 * la transaction, pour copier ce qui est en base et non ce qu'un écran montrait. Il n'est pas modifié.
 */
export const validerBuild = (
  depots: Pick<ReturnType<typeof creerDepots>, 'enTransaction'>,
  buildId: string,
  fiche: NouvelleFiche,
): Promise<string | null> =>
  depots.enTransaction(async (tx) => {
    const pret = await lireBuildPret(tx, buildId);
    if (!pret) throw new Error(`Build introuvable : ${buildId}`);
    const copie = copierPieces(pret);
    if (!copie.complet) return null;
    const { style_vol } = pret.build;
    return (await tx.quads.creer({ ...fiche, style_vol, build_origine_id: buildId }, copie.pieces)).id;
  });
