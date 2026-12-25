import { MIGRATION_001 } from './001';

export interface Migration {
  version: number;
  sql: string;
}

/**
 * Migrations dans l'ordre. **Ne jamais modifier une migration déjà livrée** : ajouter `002.ts`…
 *
 * Le SQL est dans une chaîne d'un module TypeScript, et non dans un fichier `.sql` : Metro et
 * Jest le chargent alors comme n'importe quel code, sans configuration ni lecture de fichier.
 */
export const MIGRATIONS: readonly Migration[] = [{ version: 1, sql: MIGRATION_001 }];
