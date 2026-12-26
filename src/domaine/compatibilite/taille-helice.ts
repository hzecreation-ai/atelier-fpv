/** Taille d'une hélice lue et écrite par les contrôles : en mm pour un whoop, sinon en pouces. */
import { sansBruit } from '../calcul/nombres';
import type { Explication } from '../modele/estimation';
import { TAILLES_WHOOP_MM, TOLERANCE_TAILLE_WHOOP_MM } from '../parametres';

const MM_PAR_POUCE = 25.4;

/** Taille vendue si le diamètre en est proche (« 1,4 pouce » est une 35 mm), sinon le mm entier (BUG-016). */
export function tailleHelice_mm(diametre_po: number): number {
  const diametre_mm = diametre_po * MM_PAR_POUCE;
  return (
    TAILLES_WHOOP_MM.find((taille) => sansBruit(Math.abs(diametre_mm - taille)) <= TOLERANCE_TAILLE_WHOOP_MM) ??
    Math.round(diametre_mm)
  );
}

export const enMm = (taille: number): Explication => ({ cle: 'cal.taille_helice.mm', parametres: { taille } });

export const enPouces = (taille: number): Explication => ({ cle: 'cal.taille_helice.po', parametres: { taille } });
