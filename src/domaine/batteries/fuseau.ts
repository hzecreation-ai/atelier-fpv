/**
 * Passage entre un instant et l'heure affichée par le téléphone.
 *
 * Les rappels se comptent en jours du calendrier local : ajouter 24 h par jour décalerait
 * l'heure au changement d'heure. Le fuseau est un paramètre, ce qui permet de tester ce cas
 * quel que soit le réglage de la machine.
 */

export const MS_PAR_HEURE = 3_600_000;
export const MS_PAR_JOUR = 24 * MS_PAR_HEURE;

export interface DateHeureLocale {
  /** Numéro du jour dans le calendrier local (0 = 1er janvier 1970). */
  jour: number;
  /** Heure affichée, en millisecondes depuis 00:00 (12:00 = 12 h, même un jour de changement d'heure). */
  heure_ms: number;
}

export interface Fuseau {
  versLocal(instant_ms: number): DateHeureLocale;
  /** Une heure sautée au passage à l'heure d'été est décalée d'autant (02:30 devient 03:30). */
  versInstant(local: DateHeureLocale): number;
}

/** Fuseau réglé sur le téléphone, changements d'heure compris. */
export const fuseauDuTelephone: Fuseau = {
  versLocal(instant_ms) {
    const d = new Date(instant_ms);
    return {
      jour: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_PAR_JOUR,
      heure_ms:
        d.getHours() * MS_PAR_HEURE +
        d.getMinutes() * 60_000 +
        d.getSeconds() * 1000 +
        d.getMilliseconds(),
    };
  },
  versInstant({ jour, heure_ms }) {
    const d = new Date(jour * MS_PAR_JOUR);
    return new Date(
      d.getUTCFullYear(),
      d.getUTCMonth(),
      d.getUTCDate(),
      0,
      0,
      0,
      heure_ms,
    ).getTime();
  },
};
