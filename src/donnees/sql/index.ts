import { MIGRATION_001 } from './001';
import { MIGRATION_002 } from './002';

export interface Migration {
  version: number;
  sql: string;
}

/**
 * Migrations dans l'ordre. **Ne jamais modifier une migration déjà livrée** : ajouter `003.ts`…
 *
 * Le SQL est dans une chaîne d'un module TypeScript, et non dans un fichier `.sql` : Metro et
 * Jest le chargent alors comme n'importe quel code, sans configuration ni lecture de fichier.
 */
export const MIGRATIONS: readonly Migration[] = [
  { version: 1, sql: MIGRATION_001 },
  { version: 2, sql: MIGRATION_002 },
];
