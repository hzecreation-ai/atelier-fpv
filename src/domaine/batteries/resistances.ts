/**
 * Mesures de résistance interne d'une batterie (BAT-6). Aucun jugement ici : ni seuil, ni tendance. L'appli
 * n'a pas de source pour dire si une valeur est bonne.
 */
import { COURBE_RESISTANCE } from '../parametres';
import { type Fuseau, MS_PAR_HEURE } from './fuseau';

/** Résistance de la batterie : somme de ses éléments en série, arrondie au dixième. */
export function sommeElements(valeurs_mohm: readonly number[]): number {
  // En millièmes entiers : la somme de 3,8 et 3,7 n'est pas exacte en virgule flottante.
  const millimes = valeurs_mohm.reduce((somme, valeur) => somme + Math.round(valeur * 1000), 0);
  return Math.round(millimes / 100) / 10;
}

/**
 * Date à enregistrer pour une mesure faite le jour `jour` (compté comme dans `Fuseau`) : l'heure du téléphone
 * si c'est aujourd'hui, midi sinon. Si ce jour a déjà une mesure plus tardive, 1 ms après elle : la dernière
 * saisie reste ainsi la première de la liste, même après « Annuler » ou un import.
 */
export function dateDeMesure(jour: number, dates: readonly string[], maintenant_ms: number, fuseau: Fuseau): string {
  const voulue =
    fuseau.versLocal(maintenant_ms).jour === jour ? maintenant_ms : fuseau.versInstant({ jour, heure_ms: 12 * MS_PAR_HEURE });
  const derniere = dates
    .map((date) => Date.parse(date))
    .filter((instant) => fuseau.versLocal(instant).jour === jour)
    .reduce((max, instant) => Math.max(max, instant), -Infinity);
  if (derniere < voulue) return new Date(voulue).toISOString();
  const suivante = fuseau.versLocal(derniere + 1).jour === jour ? derniere + 1 : derniere;
  return new Date(suivante).toISOString();
}

/** Point de la courbe, de 0 à 1 : `x` de la première à la dernière date, `y` de zéro à la plus grande valeur. */
export interface PointDeCourbe {
  x: number;
  y: number;
}

/**
 * Points de la courbe, de la plus ancienne mesure à la plus récente ; aucun s'il n'y a pas assez de mesures ou de
 * jours différents pour montrer une évolution. `mesures` : la plus récente d'abord.
 */
export function pointsDeCourbe(
  mesures: readonly { date: string; valeur_totale_mohm: number }[],
  fuseau: Fuseau,
): PointDeCourbe[] {
  // En jours : deux mesures faites le même jour sont l'une au-dessus de l'autre.
  const jours = mesures.map(({ date }) => fuseau.versLocal(Date.parse(date)).jour);
  if (mesures.length < COURBE_RESISTANCE.mesures_min || new Set(jours).size < COURBE_RESISTANCE.jours_min) return [];
  const premier = Math.min(...jours);
  const duree = Math.max(...jours) - premier;
  const maximum = Math.max(...mesures.map((mesure) => mesure.valeur_totale_mohm));
  return mesures
    .map(({ valeur_totale_mohm }, rang) => ({
      x: (jours[rang] - premier) / duree,
      y: valeur_totale_mohm / maximum,
    }))
    .reverse();
}
