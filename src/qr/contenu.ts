/**
 * Contenu du QR code d'une batterie : `AFPV:B:<code>` (architecture §8, ADR 0007).
 * Module pur ; la génération d'image et la planche arrivent au ticket 025.
 */
import { estCodeBatterie } from '@/domaine/batteries/code';

const PREFIXE_BATTERIE = 'AFPV:B:';

/** Refuse un code mal formé : une étiquette imprimée avec serait illisible à vie. */
export function construireContenuQr(code: string): string {
  if (!estCodeBatterie(code)) throw new Error(`Code de batterie invalide : « ${code} »`);
  return PREFIXE_BATTERIE + code;
}

/** Rend le code de la batterie, ou `null` si le contenu scanné n'est pas un de nos codes. */
export function lireContenuQr(contenu: string): string | null {
  if (!contenu.startsWith(PREFIXE_BATTERIE)) return null;
  const code = contenu.slice(PREFIXE_BATTERIE.length);
  return estCodeBatterie(code) ? code : null;
}
