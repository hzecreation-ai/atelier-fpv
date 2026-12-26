/**
 * Fichier de sauvegarde sur le téléphone (ticket 031a) : export par le partage du système, lecture d'un
 * fichier choisi. Aucun import d'Expo ici : l'accès au téléphone passe par `FichiersTelephone`
 * (`fichiersExpo.ts` dans l'appli, un faux dans les tests).
 *
 * Rien n'est écrit dans la base : `importerSauvegarde` reste à appeler après la confirmation du pilote.
 */
import { fuseauDuTelephone } from '@/domaine/batteries/fuseau';
import type { Depots } from '@/donnees/depots';

import { ErreurExportTropGros, exporterSauvegarde, type OptionsExport } from './export';
import { type Manque, TAILLE_MAX } from './format';
import { type AnalyseValide, analyserSauvegarde, type Refus } from './import';

/**
 * Le partage se referme dès que le pilote a choisi une appli, alors que celle-ci peut encore lire le
 * fichier (envoi vers un cloud, mail en cours d'écriture). Il est donc gardé ce temps-là.
 */
export const DELAI_EFFACEMENT_MS = 60 * 60_000;

/** Taille en UTF-8, sans copier un texte qui peut faire 50 Mo. `JSON.stringify` n'y laisse aucun demi-caractère. */
function compterOctets(texte: string): number {
  let total = texte.length;
  for (const [unite] of texte.matchAll(/[\u0080-\uffff]/g)) {
    // Un émoji fait deux unités, et quatre octets.
    total += unite < '\u0800' || (unite >= '\ud800' && unite <= '\udfff') ? 1 : 2;
  }
  return total;
}

/** Accès au téléphone. Toute opération peut lever une erreur. */
export interface FichiersTelephone {
  partageDisponible(): Promise<boolean>;
  /** Écrit un fichier seul dans son dossier d'export ; rend sa taille réelle, en octets. */
  ecrireExport(dossier: string, nomFichier: string, contenu: string): Promise<{ uri: string; taille: number }>;
  /** Dossiers d'export encore présents. */
  listerExports(): string[];
  existe(uri: string): boolean;
  /** Sans effet si le dossier n'existe plus. */
  effacerExport(dossier: string): void;
  /** Se termine quand le partage se referme. Le système ne dit pas si le pilote a annulé. */
  partager(uri: string): Promise<void>;
  /** Ouvre le choix d'un fichier ; `null` si le pilote annule. Le fichier rendu est une copie. */
  choisir(): Promise<string | null>;
  /** En octets, sans lire le contenu. */
  taille(uri: string): number;
  lire(uri: string): Promise<string>;
  /** Efface une copie rendue par `choisir`. */
  effacerCopie(uri: string): void;
  /** Efface les copies laissées par un arrêt brutal ou un choix qui a échoué. */
  effacerCopiesOubliees(): void;
}

/** Un autre export ou import n'est pas terminé, par exemple après un double appui. */
type DejaEnCours = { etat: 'deja_en_cours' };
/** Panne du téléphone : place insuffisante, fichier inaccessible… À ne pas afficher telle quelle. */
type Echec = { etat: 'echec'; erreur: unknown };

/** Fichier prêt à partager. Ses manques sont à montrer au pilote **avant** le partage. */
export interface Preparation {
  readonly dossier: string;
  readonly uri: string;
  readonly nomFichier: string;
  /** En octets. */
  readonly taille: number;
  readonly manques: readonly Manque[];
  /** Date de création, ISO 8601 UTC. */
  readonly exporteLe: string;
}

export type ResultatPreparation =
  | { etat: 'pret'; preparation: Preparation }
  | { etat: 'trop_gros'; cle: ErreurExportTropGros['cle'] }
  | { etat: 'partage_indisponible' }
  | DejaEnCours
  | Echec;

export type ResultatPartage =
  /** Enregistré, envoyé ou annulé : le système ne le dit pas. */
  | { etat: 'referme' }
  /** Abandonné, effacé après son délai ou par le système : à préparer de nouveau. */
  | { etat: 'fichier_absent' }
  | DejaEnCours
  | Echec;

export type ResultatChoix =
  | { etat: 'annule' }
  | { etat: 'refuse'; refus: Refus }
  /** À confirmer par le pilote, manques à l'appui, puis à passer à `importerSauvegarde`. */
  | { etat: 'lu'; analyse: AnalyseValide }
  | DejaEnCours
  | Echec;

export interface Environnement {
  maintenant?: () => number;
  planifier?: (action: () => void, delai_ms: number) => void;
  tailleMax?: number;
}

export function creerFichiersSauvegarde(
  telephone: FichiersTelephone,
  { maintenant = Date.now, planifier = setTimeout, tailleMax = TAILLE_MAX }: Environnement = {},
) {
  let enCours = false;
  /** Exports de cette session. Échéance infinie : préparé ou en cours de partage. */
  const suivis = new Map<string, { echeance_ms: number; partage: boolean }>();

  async function seul<R>(operation: () => Promise<R>): Promise<R | DejaEnCours | Echec> {
    if (enCours) return { etat: 'deja_en_cours' };
    enCours = true;
    try {
      effacerRestes();
      return await operation();
    } catch (erreur) {
      return { etat: 'echec', erreur };
    } finally {
      enCours = false;
    }
  }

  /** Un effacement raté ne change pas le résultat : il est retenté à la prochaine utilisation. */
  function sansEchec(action: () => void) {
    try {
      action();
    } catch {
      // Voir ci-dessus.
    }
  }

  /** Efface le dossier si son échéance est passée, sinon y revient à ce moment-là. */
  function traiterEcheance(dossier: string) {
    // Le dossier porte l'heure de l'export : elle sert après un redémarrage.
    const suivi = suivis.get(dossier);
    const echeance_ms = suivi?.echeance_ms ?? Number(dossier) + DELAI_EFFACEMENT_MS;
    if (echeance_ms === Infinity) return;
    let reste_ms = echeance_ms - maintenant();
    if (suivi && reste_ms > DELAI_EFFACEMENT_MS) {
      // L'heure du téléphone a reculé : le délai repart, une autre appli lit peut-être encore le fichier.
      reste_ms = DELAI_EFFACEMENT_MS;
      suivi.echeance_ms = maintenant() + reste_ms;
    }
    // Après un redémarrage, un recul d'une heure au plus est toléré. Au-delà, ou si le nom est illisible,
    // le dossier est effacé aussitôt plutôt que gardé sans fin.
    if (reste_ms > 0 && reste_ms <= 2 * DELAI_EFFACEMENT_MS) planifier(() => traiterEcheance(dossier), reste_ms);
    else effacerExport(dossier);
  }

  function effacerExport(dossier: string) {
    suivis.delete(dossier);
    sansEchec(() => telephone.effacerExport(dossier));
  }

  function effacerRestes() {
    sansEchec(() => telephone.effacerCopiesOubliees());
    sansEchec(() => telephone.listerExports().forEach(traiterEcheance));
  }

  /** Un fichier déjà partagé est peut-être encore lu par une autre appli : il garde son délai. */
  function abandonner(dossier: string) {
    if (suivis.get(dossier)?.partage === false) effacerExport(dossier);
  }

  /**
   * La limite de l'export compte des caractères, celle de la lecture des octets : un accent en prend
   * deux. Un fichier trop gros à relire est refait avec moins de photos.
   */
  async function ecrire(dossier: string, depots: Pick<Depots, 'sauvegarde'>, options: OptionsExport) {
    let limite = tailleMax;
    for (;;) {
      const { nomFichier, contenu, manques } = await exporterSauvegarde(depots, options, { tailleMax: limite });
      const { uri, taille } = await telephone.ecrireExport(dossier, nomFichier, contenu);
      if (taille !== compterOctets(contenu)) throw new Error('Fichier de sauvegarde écrit en partie.');
      if (taille <= tailleMax) return { uri, nomFichier, taille, manques };
      limite = contenu.length - (taille - tailleMax);
    }
  }

  return {
    /**
     * Écrit la sauvegarde dans un fichier temporaire, sans rien partager. Le fichier reste jusqu'à
     * `abandonner`, la préparation suivante ou la fin du délai qui suit un partage.
     */
    preparer: (
      depots: Pick<Depots, 'sauvegarde'>,
      options: Omit<OptionsExport, 'exporteLe' | 'momentLocal'>,
    ): Promise<ResultatPreparation> =>
      seul<ResultatPreparation>(async () => {
        if (!(await telephone.partageDisponible())) return { etat: 'partage_indisponible' };
        [...suivis.keys()].forEach(abandonner);
        const instant_ms = maintenant();
        const exporteLe = new Date(instant_ms).toISOString();
        const dossier = String(instant_ms);
        suivis.set(dossier, { echeance_ms: Infinity, partage: false });
        try {
          const ecrit = await ecrire(dossier, depots, {
            ...options,
            exporteLe,
            momentLocal: fuseauDuTelephone.versLocal(instant_ms),
          });
          return { etat: 'pret', preparation: { dossier, exporteLe, ...ecrit } };
        } catch (erreur) {
          effacerExport(dossier);
          if (erreur instanceof ErreurExportTropGros) return { etat: 'trop_gros', cle: erreur.cle };
          throw erreur;
        }
      }),

    /** Ouvre le partage du fichier préparé. Peut être rappelé avec la même préparation, même après un échec. */
    partager: ({ dossier, uri }: Preparation): Promise<ResultatPartage> =>
      seul<ResultatPartage>(async () => {
        const avant = suivis.get(dossier);
        if (!avant || !telephone.existe(uri)) return { etat: 'fichier_absent' };
        // Pas d'échéance tant que le partage est ouvert.
        suivis.set(dossier, { echeance_ms: Infinity, partage: true });
        let partage = avant.partage;
        try {
          await telephone.partager(uri);
          partage = true;
          return { etat: 'referme' };
        } finally {
          suivis.set(dossier, { echeance_ms: partage ? maintenant() + DELAI_EFFACEMENT_MS : Infinity, partage });
          traiterEcheance(dossier);
        }
      }),

    /** Efface le fichier préparé ; s'il a déjà été partagé, il l'est à la fin de son délai. */
    abandonner: ({ dossier }: Preparation): void => abandonner(dossier),

    /** Fait choisir un fichier et l'analyse. Ne change aucune donnée du pilote. */
    choisir: (): Promise<ResultatChoix> =>
      seul<ResultatChoix>(async () => {
        let uri: string | null = null;
        try {
          uri = await telephone.choisir();
          if (uri === null) return { etat: 'annule' };
          // Avant la lecture : une vidéo choisie par erreur ne doit pas remplir la mémoire.
          if (telephone.taille(uri) > tailleMax) return { etat: 'refuse', refus: 'sauvegarde.refus.trop_gros' };
          const analyse = analyserSauvegarde(await telephone.lire(uri));
          return analyse.valide ? { etat: 'lu', analyse } : { etat: 'refuse', refus: analyse.refus };
        } finally {
          const copie = uri;
          if (copie !== null) sansEchec(() => telephone.effacerCopie(copie));
          // Le téléphone peut aussi laisser une copie commencée quand le choix échoue (place insuffisante).
          sansEchec(() => telephone.effacerCopiesOubliees());
        }
      }),

    /** Efface les fichiers d'une utilisation interrompue. Fait aussi au début de chaque opération. */
    nettoyer(): void {
      if (!enCours) effacerRestes();
    },
  };
}
