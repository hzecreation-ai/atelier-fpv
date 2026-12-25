import type { LigneReglage } from '../types';
import type { Contexte } from './contexte';

export type CleReglage = 'jours_rappel_stockage' | 'derniere_sauvegarde' | 'rappel_sauvegarde';

/** Réglages en texte ; la valeur par défaut appartient au domaine (`null` = jamais réglé). */
export function depotReglages({ base }: Contexte) {
  return {
    async lire(cle: CleReglage): Promise<string | null> {
      const [ligne] = await base.lire<LigneReglage>('SELECT cle, valeur FROM reglage WHERE cle = ?', [cle]);
      return ligne?.valeur ?? null;
    },
    async ecrire(cle: CleReglage, valeur: string): Promise<void> {
      await base.executer(
        'INSERT INTO reglage (cle, valeur) VALUES (?, ?) ON CONFLICT (cle) DO UPDATE SET valeur = excluded.valeur',
        [cle, valeur],
      );
    },
  };
}
