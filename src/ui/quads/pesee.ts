/** Textes et écritures du poids pesé (ticket 021). */
import type { TFunction } from 'i18next';

import { ecartPesee } from '@/domaine/calcul/pesee';
import { ouvrirDonnees } from '@/donnees/ouverture';

import { ecrireJour, formaterDateAbregee, formaterDixieme } from '../nombres';
import { lireMesure } from '../pieces/saisie';
import { prevenirQuads } from './quads';

/** « 17,8 g de plus que le calcul ». */
export function texteEcart(t: TFunction, pese_g: number, calcule_g: number): string {
  const ecart_g = ecartPesee(pese_g, calcule_g);
  if (ecart_g === 0) return t('quad.poids.ecart_nul');
  return t(ecart_g > 0 ? 'quad.poids.ecart_plus' : 'quad.poids.ecart_moins', { ecart: formaterDixieme(Math.abs(ecart_g)) });
}

/** « Pesé », ou « Pesé le 14 nov. 2026 » quand la pesée est à refaire : le jour du téléphone, s'il est connu. */
export function textePese(t: TFunction, instant: string | null, aVerifier: boolean): string {
  const date = aVerifier && instant !== null ? formaterDateAbregee(ecrireJour(new Date(instant))) : undefined;
  return date === undefined ? t('quad.poids.pese') : t('quad.poids.pese_le', { date });
}

/** Poids saisi ; un champ vide est une erreur comme une autre. */
export function lirePesee(saisie: string) {
  const { valeur, erreur } = lireMesure(saisie, 'perso.poids.invalide');
  return valeur === undefined ? { erreur: erreur ?? ('perso.poids.invalide' as const) } : { valeur };
}

export async function peserQuad(id: string, poids_g: number): Promise<void> {
  await (await ouvrirDonnees()).quads.peser(id, poids_g);
  prevenirQuads();
}

export async function retirerPesee(id: string): Promise<void> {
  await (await ouvrirDonnees()).quads.retirerPesee(id);
  prevenirQuads();
}
