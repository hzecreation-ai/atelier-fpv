import type { AnalyseValide, Refus } from '@/sauvegarde/import';
import type { Comparaison } from '@/sauvegarde/comparaison';
import type { Comptes } from '@/sauvegarde/comptes';

import type { NombreBrouillons } from '../brouillon';

/** Fichier lu et comparé à ce téléphone, à confirmer par le pilote. */
export interface FichierLu {
  etat: 'lu';
  analyse: AnalyseValide;
  comparaison: Comparaison;
  /** `null` : base de ce téléphone illisible. */
  ici: Comptes | null;
  fichier: Comptes;
  /** Rien d'autre que des réglages dans le fichier. */
  vide: boolean;
  /** Date de la sauvegarde après celle de ce téléphone. */
  dateFuture: boolean;
  /** Saisies en cours : l'import les efface. */
  brouillons: NombreBrouillons;
}
export type FichierChoisi = FichierLu | { etat: 'refuse'; cle: Refus | 'sauvegarde.import.lecture_impossible' };

/** Passe de l'écran Sauvegarde à la page d'import, trop gros pour un paramètre d'adresse. Jamais écrit sur le téléphone. */
let choisi: FichierChoisi | null = null;
export const deposerFichier = (fichier: FichierChoisi | null) => void (choisi = fichier);
export const fichierDepose = () => choisi;
