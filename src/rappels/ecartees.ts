import { estProposable } from '@/domaine/batteries/etats';
import type { Batterie } from '@/domaine/modele/batterie';

type EtatDeBatterie = Pick<Batterie, 'id' | 'etat'>;

/**
 * Batteries **écartées** : passées « Gonflée » ou « Retirée », ou écartées par un import, depuis la dernière mise à
 * jour réussie des rappels (ticket 052). Un ancien rappel de stockage ne doit plus les compter, même si la base ne se
 * lit plus. En mémoire seulement : la base reste la seule vérité, relue à chaque ouverture de l'appli.
 */
export function creerEcartees() {
  /** Dernier état noté de chaque batterie. Le numéro date la modification : il augmente à chacune. */
  const notes = new Map<string, { ecartee: boolean; numero: number }>();
  let numero = 0;
  /** Seules batteries qu'un ancien rappel peut encore compter depuis le dernier import. Sert une seule fois. */
  let importEnAttente: Set<string> | null = null;
  /** Aucune réussite depuis l'ouverture de l'appli : un import a pu précéder l'arrêt sans que rien d'ici le sache. */
  let jamaisReussie = true;
  /**
   * Batteries à rappeler, d'après la dernière lecture de la base, tant que la liste du téléphone n'a pas été lue après
   * elle (BUG-029). Une batterie ajoutée depuis ne peut pas être prise pour une disparue : aucun rappel ne la compte
   * avant une nouvelle lecture de la base, qui remplace celle-ci. `depuis` : un état noté ensuite l'emporte.
   */
  let baseEnAttente: { ids: Set<string>; depuis: number } | null = null;
  /** Batteries comptées par une écriture abandonnée faute de réponse : elle peut encore aboutir. */
  const enSuspens = new Set<readonly string[]>();

  const noter = (id: string, ecartee: boolean) => void notes.set(id, { ecartee, numero: ++numero });
  const estEcartee = (id: string) => notes.get(id)?.ecartee === true;
  const ecartees = () => [...notes].filter(([, note]) => note.ecartee);

  return {
    estEcartee,
    quelquUne: () => ecartees().length > 0,

    /** Juste après l'écriture de l'état en base, et juste avant de replanifier. */
    noterEtat(id: string, etat: Batterie['etat']): void {
      noter(id, !estProposable(etat));
      if (estProposable(etat)) importEnAttente?.add(id);
    },

    /** Même moment, après un import réussi. `batteries` : toutes, avec leur état d'**après** l'import. */
    noterImport(batteries: readonly EtatDeBatterie[]): void {
      for (const { id, etat } of batteries) noter(id, !estProposable(etat));
      importEnAttente = new Set(batteries.filter(({ etat }) => estProposable(etat)).map(({ id }) => id));
    },

    /** Écriture sur le téléphone restée sans réponse. Rend la fonction à appeler si elle aboutit quand même. */
    suspendre(batterieIds: readonly string[]): () => void {
      const ecriture = [...batterieIds];
      enSuspens.add(ecriture);
      return () => void enSuspens.delete(ecriture);
    },

    /** À appeler au début de chaque mise à jour : ce qui est noté ensuite revient à la suivante. */
    commencer() {
      const depuis = numero;
      let aComparer = importEnAttente;
      /** Batteries à rappeler d'après la base, jusqu'à la première réussite. */
      let enBase = baseEnAttente;
      /** Ce que cette mise à jour peut oublier en cas de réussite. */
      const connues = new Map(ecartees().map(([id, note]) => [id, note.numero]));
      const noteeDepuis = (id: string, date = depuis) => (notes.get(id)?.numero ?? 0) > date;
      const ecarter = (id: string) => {
        if (estEcartee(id)) return;
        noter(id, true);
        connues.set(id, numero);
      };
      return {
        /** Un ancien rappel peut être fautif. */
        aCorriger: () => aComparer !== null || enBase !== null || ecartees().length > 0,

        /** Base relue : après un arrêt brutal, elle seule sait encore qui est écarté. Un état noté depuis l'emporte. */
        lireBase(batteries: readonly EtatDeBatterie[]): void {
          for (const { id, etat } of batteries) if (!estProposable(etat) && !noteeDepuis(id)) ecarter(id);
          if (!jamaisReussie) return;
          enBase = { ids: new Set(batteries.filter(({ etat }) => estProposable(etat)).map(({ id }) => id)), depuis };
          baseEnAttente = enBase;
        },

        /**
         * Liste du téléphone lue, avant toute écriture de cette mise à jour : une batterie ajoutée après l'import n'y
         * est pas encore. `comptees` : batteries des rappels de stockage en place.
         */
        lireTelephone(comptees: readonly string[]): void {
          // Remplacé par un autre import : la mise à jour suivante comparera avec le bon.
          if (aComparer !== null && aComparer === importEnAttente) {
            for (const id of [...comptees, ...[...enSuspens].flat()]) if (!aComparer.has(id)) ecarter(id);
            importEnAttente = null;
          }
          aComparer = null;
          if (enBase !== null) for (const id of comptees) if (!enBase.ids.has(id) && !noteeDepuis(id, enBase.depuis)) ecarter(id);
          baseEnAttente = null;
        },

        /** Mise à jour réussie : les rappels ne comptent plus ces batteries, sauf si une écriture peut encore aboutir. */
        reussir(): void {
          jamaisReussie = false;
          if (enSuspens.size > 0) return;
          for (const [id, connue] of connues) if (notes.get(id)?.numero === connue) notes.delete(id);
        },
      };
    },
  };
}

export type Ecartees = ReturnType<typeof creerEcartees>;
