import { inserer, lireAvecIllisibles, type Lecture, TABLES } from '../tables';
import type { LigneResistanceInterne, Saisie } from '../types';
import type { Contexte } from './contexte';

export type NouvelleResistance = Saisie<Omit<LigneResistanceInterne, 'id' | 'date'>> & { date?: string };

const TABLE = TABLES.resistanceInterne;
const estMesure = (valeur: unknown) => typeof valeur === 'number' && Number.isFinite(valeur) && valeur > 0;

/** Colonne qui ne peut pas être affichée, malgré un JSON lisible : la mesure est alors abîmée elle aussi. */
function colonneAbimee({ date, valeur_totale_mohm, valeurs_par_element_mohm: elements }: LigneResistanceInterne) {
  if (Number.isNaN(Date.parse(date))) return 'date';
  if (!estMesure(valeur_totale_mohm)) return 'valeur_totale_mohm';
  if (elements !== null && !(Array.isArray(elements) && elements.length > 0 && elements.every(estMesure))) {
    return 'valeurs_par_element_mohm';
  }
  return null;
}

export function depotResistancesInternes({ base, nouvelId, maintenant }: Contexte) {
  return {
    ajouter: ({ date = maintenant(), ...mesure }: NouvelleResistance): Promise<LigneResistanceInterne> =>
      inserer(base, TABLE, { ...mesure, date, id: nouvelId() }),
    /** La mesure la plus récente d'abord. */
    async lister(batterieId: string): Promise<Lecture<LigneResistanceInterne>> {
      const lues = await lireAvecIllisibles(base, TABLE, 'WHERE batterie_id = ? ORDER BY date DESC, rowid DESC', [batterieId]);
      const lecture: Lecture<LigneResistanceInterne> = { lignes: [], illisibles: [...lues.illisibles] };
      for (const ligne of lues.lignes) {
        const colonne = colonneAbimee(ligne);
        if (colonne === null) lecture.lignes.push(ligne);
        else lecture.illisibles.push({ table: TABLE.nom, id: ligne.id, colonne });
      }
      return lecture;
    },
    /** Efface une mesure mal saisie. */
    async supprimer(id: string): Promise<void> {
      await base.executer('DELETE FROM resistance_interne WHERE id = ?', [id]);
    },
    /** « Annuler » après `supprimer` : la mesure revient à l'identique. */
    async remettre(mesure: LigneResistanceInterne): Promise<void> {
      await inserer(base, TABLE, mesure);
    },
  };
}
