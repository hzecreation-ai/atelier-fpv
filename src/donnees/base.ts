/**
 * Interface minimale d'accès à SQLite (architecture §3, ADR 0003).
 *
 * Les dépôts ne connaissent que `BaseSql`. Chaque moteur (expo-sqlite dans l'appli,
 * sql.js dans les tests) ne fournit que trois opérations brutes (`MoteurSql`) ; la file
 * d'attente et les transactions sont écrites une seule fois ici, donc testées sous Windows.
 */

export type ValeurSql = string | number | null;

/** Opérations brutes fournies par un moteur SQLite. */
export interface MoteurSql {
  /** Exécute une instruction et rend le nombre de lignes modifiées. */
  executer(sql: string, parametres: ValeurSql[]): Promise<number>;
  lire(sql: string, parametres: ValeurSql[]): Promise<unknown[]>;
  /** Exécute plusieurs instructions sans paramètre. */
  executerScript(sql: string): Promise<void>;
}

export interface BaseSql {
  /** Exécute une instruction et rend le nombre de lignes modifiées. */
  executer(sql: string, parametres?: ValeurSql[]): Promise<number>;
  lire<T>(sql: string, parametres?: ValeurSql[]): Promise<T[]>;
  /** Exécute plusieurs instructions sans paramètre (migrations). */
  executerScript(sql: string): Promise<void>;
  /**
   * Tout ou rien : si `operation` échoue, rien n'est écrit et l'erreur est relancée.
   *
   * Dans `operation`, passer **uniquement** par la base reçue en paramètre, et n'attendre rien
   * d'autre (fichier, réponse du pilote…) : un appel attendu sur la base extérieure resterait en
   * file derrière la transaction. Après `DELAI_INACTIVITE_MS` sans activité, elle est annulée et
   * échoue avec `ErreurTransactionBloquee` ; l'appel extérieur, lui, s'exécute ensuite seul.
   * Une transaction dans une transaction devient un point de sauvegarde (SAVEPOINT).
   */
  transaction<T>(operation: (tx: BaseSql) => Promise<T>): Promise<T>;
}

/**
 * Temps maximal passé dans une transaction **sans aucune opération en cours**, et non durée totale :
 * un import ou un ajout en série, même très long, enchaîne les opérations et n'est jamais coupé.
 * Entre deux opérations il n'y a que du calcul en mémoire (quelques millisecondes) : 10 s laissent
 * une marge très large, tout en rendant la main avant que le pilote ne ferme l'appli.
 */
export const DELAI_INACTIVITE_MS = 10_000;

export class ErreurTransactionBloquee extends Error {
  constructor() {
    super(
      `Transaction annulée après ${DELAI_INACTIVITE_MS / 1000} s sans activité : ` +
        'elle attend sans doute la base ou un dépôt extérieur au lieu de ceux reçus en paramètre.',
    );
    this.name = 'ErreurTransactionBloquee';
  }
}

function commandesTransaction(profondeur: number) {
  if (profondeur === 0) {
    return { debut: 'BEGIN IMMEDIATE', fin: 'COMMIT', annulation: 'ROLLBACK' };
  }
  const nom = `niveau_${profondeur}`;
  return {
    debut: `SAVEPOINT ${nom}`,
    fin: `RELEASE ${nom}`,
    annulation: `ROLLBACK TO ${nom}; RELEASE ${nom}`,
  };
}

function creerNiveau(moteur: MoteurSql, profondeur: number) {
  let file: Promise<unknown> = Promise.resolve();
  let ferme = false;
  let enCours = 0;
  let minuterie: ReturnType<typeof setTimeout> | undefined;
  /** Défini pendant l'exécution d'une transaction seulement. */
  let signalerBlocage: (() => void) | undefined;

  function surveillerInactivite() {
    clearTimeout(minuterie);
    if (signalerBlocage && enCours === 0) minuterie = setTimeout(signalerBlocage, DELAI_INACTIVITE_MS);
  }

  /** Une opération à la fois : sans cela, une écriture concurrente tomberait dans la transaction d'une autre. */
  function enFile<T>(operation: () => Promise<T>): Promise<T> {
    if (ferme) {
      return Promise.reject(new Error('Transaction déjà terminée : une opération n’a pas été attendue.'));
    }
    enCours++;
    surveillerInactivite();
    const resultat = file.then(operation).finally(() => {
      enCours--;
      surveillerInactivite();
    });
    file = resultat.catch(() => undefined);
    return resultat;
  }

  const base: BaseSql = {
    executer: (sql, parametres = []) => enFile(() => moteur.executer(sql, parametres)),
    lire: <T>(sql: string, parametres: ValeurSql[] = []) =>
      enFile(() => moteur.lire(sql, parametres) as Promise<T[]>),
    executerScript: (sql) => enFile(() => moteur.executerScript(sql)),
    transaction: (operation) =>
      enFile(async () => {
        const { debut, fin, annulation } = commandesTransaction(profondeur);
        const interieur = creerNiveau(moteur, profondeur + 1);
        await moteur.executerScript(debut);
        try {
          const resultat = await interieur.surveiller(operation);
          await interieur.fermer();
          await moteur.executerScript(fin);
          return resultat;
        } catch (erreur) {
          await interieur.fermer();
          try {
            await moteur.executerScript(annulation);
          } catch {
            // SQLite a parfois déjà annulé lui-même (disque plein…) : l'erreur d'origine prime.
          }
          throw erreur;
        }
      }),
  };

  return {
    base,
    /** Exécute `operation` sur ce niveau ; échoue si elle reste trop longtemps sans rien demander à la base. */
    async surveiller<T>(operation: (tx: BaseSql) => Promise<T>): Promise<T> {
      const blocage = new Promise<never>((_, rejeter) => {
        signalerBlocage = () => rejeter(new ErreurTransactionBloquee());
      });
      surveillerInactivite();
      try {
        return await Promise.race([operation(base), blocage]);
      } finally {
        signalerBlocage = undefined;
        clearTimeout(minuterie);
      }
    },
    /** Refuse toute nouvelle opération et attend celles déjà lancées. */
    async fermer() {
      ferme = true;
      await file;
    },
  };
}

export function creerBaseSql(moteur: MoteurSql): BaseSql {
  return creerNiveau(moteur, 0).base;
}
