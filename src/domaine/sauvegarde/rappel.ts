/**
 * Rappel de sauvegarde mensuel (SAV-3, ticket 032). Fonctions pures : elles disent quoi planifier et quoi afficher,
 * `src/rappels/sauvegarde` parle au téléphone.
 */
import { MS_PAR_HEURE, type Fuseau } from '../batteries/fuseau';
import { HEURE_RAPPEL_SAUVEGARDE, JOURS_AVANT_RAPPEL_SAUVEGARDE, RAPPELS_SAUVEGARDE_PLANIFIES } from '../parametres';

export type ChoixRappelSauvegarde = 'mensuel' | 'jamais';

export interface DonneesRappelSauvegarde {
  /** Texte en base, `null` si jamais réglé. Tout ce qui n'est pas « jamais » vaut « tous les mois ». */
  reglage: string | null;
  /** Date ISO de la dernière sauvegarde notée. */
  derniere: string | null;
  /** Dates ISO de création de ce qui peut être sauvegardé ; aucune : rien à sauvegarder. */
  creations: readonly string[];
}

export interface RappelSauvegarde {
  choix: ChoixRappelSauvegarde;
  /** Mention de l'onglet Plus, une fois l'échéance passée. */
  repere: 'a_faire' | 'a_refaire' | null;
  /** `false` : « Jamais », ou rien à sauvegarder. */
  actif: boolean;
  /** Dernière sauvegarde retenue ; `null` si aucune n'est notée, ou si sa date est illisible ou dans le futur. */
  derniere: string | null;
  /** Ce qui est compté : un rappel déjà planifié pour autre chose ne vaut plus. */
  reference: string;
  /** Jour local de l'échéance ; `null` : aucune date sûre. */
  jour: number | null;
}

/** Rappel déjà planifié sur le téléphone. */
export interface RappelEnPlace {
  reference: string;
  jour: number;
}

const heureDuRappel = (jour: number, fuseau: Fuseau) =>
  fuseau.versInstant({ jour, heure_ms: HEURE_RAPPEL_SAUVEGARDE * MS_PAR_HEURE });

/** Moment d'un rappel, à 18 h ce jour-là : un changement d'heure ne le décale pas. */
export const momentDuRappel = (jour: number, fuseau: Fuseau) => new Date(heureDuRappel(jour, fuseau));

export function lireRappelSauvegarde(
  { reglage, derniere, creations }: DonneesRappelSauvegarde,
  maintenant: Date,
  fuseau: Fuseau,
): RappelSauvegarde {
  const maintenant_ms = maintenant.getTime();
  // Illisible, ou dans le futur : l'heure du téléphone était fausse, la date ne compte pas.
  const instantSur = (date: string | null) => {
    const instant_ms = Date.parse(date ?? '');
    return instant_ms <= maintenant_ms ? [instant_ms] : [];
  };
  const [sauvegarde_ms] = instantSur(derniere);
  const depuis_ms = sauvegarde_ms ?? creations.flatMap(instantSur).reduce<number | undefined>((a, b) => Math.min(a ?? b, b), undefined);
  const jour = depuis_ms === undefined ? null : fuseau.versLocal(depuis_ms).jour + JOURS_AVANT_RAPPEL_SAUVEGARDE;
  const choix = reglage === 'jamais' ? 'jamais' : 'mensuel';
  const actif = choix === 'mensuel' && creations.length > 0;
  const passee = jour !== null && heureDuRappel(jour, fuseau) <= maintenant_ms;
  return {
    choix,
    actif,
    repere: actif && passee ? (sauvegarde_ms === undefined ? 'a_faire' : 'a_refaire') : null,
    derniere: sauvegarde_ms === undefined ? null : derniere,
    reference: String(depuis_ms ?? 'inconnue'),
    jour,
  };
}

/**
 * Jours des rappels à planifier, un tous les 30 jours à partir de l'échéance. Échéance passée : au prochain créneau de
 * 18 h, sauf si ses rappels sont déjà en place. Leur suite continue alors, sans relance à chaque ouverture de l'appli.
 */
export function joursDesRappels(
  { actif, reference, jour }: RappelSauvegarde,
  enPlace: readonly RappelEnPlace[],
  maintenant: Date,
  fuseau: Fuseau,
): number[] {
  if (!actif) return [];
  const aVenir = (j: number) => heureDuRappel(j, fuseau) > maintenant.getTime();
  const aujourdhui = fuseau.versLocal(maintenant.getTime()).jour;
  const auPlusTard = aujourdhui + JOURS_AVANT_RAPPEL_SAUVEGARDE;
  const premier = () => {
    if (jour !== null && aVenir(jour)) return jour;
    // Plus loin, il a été planifié avec une heure fausse.
    const suite = enPlace.filter((r) => r.reference === reference && aVenir(r.jour) && r.jour <= auPlusTard);
    if (suite.length > 0) return Math.min(...suite.map((r) => r.jour));
    if (jour === null) return auPlusTard;
    return aVenir(aujourdhui) ? aujourdhui : aujourdhui + 1;
  };
  const debut = premier();
  return Array.from({ length: RAPPELS_SAUVEGARDE_PLANIFIES }, (_, n) => debut + n * JOURS_AVANT_RAPPEL_SAUVEGARDE);
}
