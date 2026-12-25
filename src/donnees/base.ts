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
   * Dans `operation`, passer **uniquement** par la base reçue en paramètre : un appel attendu
   * sur la base extérieure resterait en file derrière la transaction, qui ne finirait jamais.
   * Une transaction dans une transaction devient un point de sauvegarde (SAVEPOINT).
   */
  transaction<T>(operation: (tx: BaseSql) => Promise<T>): Promise<T>;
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

  /** Une opération à la fois : sans cela, une écriture concurrente tomberait dans la transaction d'une autre. */
  function enFile<T>(operation: () => Promise<T>): Promise<T> {
    if (ferme) {
      return Promise.reject(new Error('Transaction déjà terminée : une opération n’a pas été attendue.'));
    }
    const resultat = file.then(operation);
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
          const resultat = await operation(interieur.base);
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
