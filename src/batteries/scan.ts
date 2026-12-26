/** Ce que vaut un QR code lu par la caméra (BAT-3). */
import type { Depots } from '@/donnees/depots';
import { ErreurLigneIllisible } from '@/donnees/tables';
import { lireContenuQr } from '@/qr/contenu';

export type Scan =
  /** Code d'une autre appli, ou tronqué : rien n'en est ouvert. */
  | { type: 'etranger' }
  | { type: 'trouvee'; id: string }
  /** Son état ne se lit plus : elle est peut-être gonflée, il faut le choisir avant tout. */
  | { type: 'illisible'; id: string }
  | { type: 'inconnue'; code: string };

export async function identifierScan(contenu: string, ouvrir: () => Promise<Pick<Depots, 'batteries'>>): Promise<Scan> {
  const code = lireContenuQr(contenu);
  if (code === null) return { type: 'etranger' };
  try {
    const batterie = await (await ouvrir()).batteries.trouverParCode(code);
    return batterie ? { type: 'trouvee', id: batterie.id } : { type: 'inconnue', code };
  } catch (erreur) {
    if (erreur instanceof ErreurLigneIllisible) return { type: 'illisible', id: erreur.ligne.id };
    throw erreur;
  }
}
