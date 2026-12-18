/** Choix de la langue de l'appli (ADR 0009) : pur, sans dépendance à Expo. */

export const LANGUES_DISPONIBLES = ['fr'] as const;
export type Langue = (typeof LANGUES_DISPONIBLES)[number];
export const LANGUE_PAR_DEFAUT: Langue = 'fr';

function estDisponible(code: string): code is Langue {
  return (LANGUES_DISPONIBLES as readonly string[]).includes(code);
}

/**
 * Première langue du téléphone que l'appli sait afficher, sinon le français.
 * @param codesTelephone codes de langue du téléphone par ordre de préférence (ex. « fr », « en »).
 */
export function choisirLangue(codesTelephone: readonly (string | null | undefined)[]): Langue {
  for (const code of codesTelephone) {
    const court = code?.toLowerCase().split(/[-_]/)[0];
    if (court && estDisponible(court)) {
      return court;
    }
  }
  return LANGUE_PAR_DEFAUT;
}
