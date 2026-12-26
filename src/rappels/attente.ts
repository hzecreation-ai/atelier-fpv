/** Attente bornée et passage un par un, communs aux deux sortes de rappels (batteries, sauvegarde). */

/**
 * Attente maximale de chaque réponse de la base ou du téléphone. Plus longue que la limite d'une
 * transaction bloquée (`DELAI_INACTIVITE_MS`), pour laisser la base se débloquer d'elle-même.
 */
export const DELAI_REPONSE_MS = 30_000;

type Source = 'base' | 'telephone';

export class ErreurSansReponse extends Error {
  constructor(readonly source: Source) {
    super(`Rappels abandonnés : aucune réponse ${source === 'base' ? 'de la base' : 'du téléphone'} après ${DELAI_REPONSE_MS / 1000} s.`);
    this.name = 'ErreurSansReponse';
  }
}

/** Le téléphone ne répond plus : chaque opération suivante attendrait aussi le délai entier. */
export const estMuet = (erreur: unknown) => erreur instanceof ErreurSansReponse && erreur.source === 'telephone';

/**
 * Échoue avec `ErreurSansReponse` après le délai. `siAbandonnee` est alors appelé ; la fonction qu'il rend l'est à son
 * tour si l'opération finit ensuite.
 */
export function attendre<T>(operation: Promise<T>, source: Source, siAbandonnee?: () => () => void): Promise<T> {
  return new Promise((resoudre, rejeter) => {
    let siEnRetard: (() => void) | undefined;
    let abandonnee = false;
    const minuterie = setTimeout(() => {
      abandonnee = true;
      siEnRetard = siAbandonnee?.();
      rejeter(new ErreurSansReponse(source));
    }, DELAI_REPONSE_MS);
    const finir = (rendre: () => void) => {
      clearTimeout(minuterie);
      if (abandonnee) siEnRetard?.();
      else rendre();
    };
    operation.then(
      (valeur) => finir(() => resoudre(valeur)),
      (erreur: unknown) => finir(() => rejeter(erreur)),
    );
  });
}

/**
 * Une mise à jour à la fois : deux en même temps pourraient laisser un rappel périmé ou en effacer un neuf. Un appel
 * fait pendant une mise à jour en attend une nouvelle, qui relira la base ; les appels suivants la partagent.
 *
 * Une écriture abandonnée faute de réponse peut encore aboutir, et défaire ce que la mise à jour suivante a fait :
 * `travail` appelle alors `siEcritureEnRetard`, et une nouvelle est lancée pour remettre les rappels en ordre.
 *
 * `siFinie` reçoit l'issue de chacune, même de celles que personne n'attend, avant l'appelant.
 */
export function unParUn<T>(
  travail: (siEcritureEnRetard: () => void) => Promise<T>,
  siFinie: (reussie: boolean) => void = () => {},
): () => Promise<T> {
  let enCours: Promise<unknown> = Promise.resolve();
  let enAttente: Promise<T> | null = null;
  let derniere = 0;

  function lancer(): Promise<T> {
    enAttente ??= enCours.then(() => {
      enAttente = null;
      const numero = ++derniere;
      const resultat = travail(() => {
        if (derniere > numero) void lancer().catch(() => {});
      });
      enCours = resultat.then(
        () => siFinie(true),
        () => siFinie(false),
      );
      return resultat;
    });
    return enAttente;
  }
  return lancer;
}
