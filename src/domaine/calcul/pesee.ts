/** Poids lu sur la balance, comparé au poids calculé (QUAD-2, ticket 021). Le quad se pèse sans sa batterie. */
import { PESEE } from '../parametres';

import { estPositif, sansBruit } from './nombres';
import type { PoidsTotal } from './poids';

const dixieme = (valeur: number) => Math.round(sansBruit(valeur * 10)) / 10;

/**
 * Pesé − calculé, au dixième. Les deux poids sont arrondis d'abord, comme à l'écran : la soustraction que le pilote
 * refait de tête tombe juste.
 */
export const ecartPesee = (pese_g: number, calcule_g: number) => dixieme(dixieme(pese_g) - dixieme(calcule_g));

/**
 * Le quad a-t-il été pesé avec sa batterie ? Vrai si la saisie est à moins d'une demi-batterie du calculé avec
 * batterie, bornes exclues. Une batterie trop légère ne compte pas : quelques grammes de câbles suffiraient.
 */
export function semblePeseAvecBatterie(saisie_g: number, { avecBatterie, sansBatterie }: PoidsTotal): boolean {
  if (!estPositif(avecBatterie.valeur) || !estPositif(sansBatterie.valeur)) return false;
  const batterie_g = sansBruit(avecBatterie.valeur - sansBatterie.valeur);
  if (batterie_g < PESEE.batterie_min_g) return false;
  return sansBruit(Math.abs(saisie_g - avecBatterie.valeur)) < sansBruit(batterie_g * PESEE.part_batterie);
}
