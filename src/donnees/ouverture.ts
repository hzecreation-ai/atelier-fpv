import { randomUUID } from 'expo-crypto';

import { ouvrirBaseExpo } from './baseExpo';
import { creerDepots } from './depots';
import { appliquerMigrations } from './migrations';

type Donnees = ReturnType<typeof creerDepots>;

let ouverture: Promise<Donnees> | null = null;

async function ouvrir(): Promise<Donnees> {
  const base = await ouvrirBaseExpo();
  await appliquerMigrations(base);
  return creerDepots({ base, nouvelId: randomUUID, maintenant: () => new Date().toISOString() });
}

/**
 * Point d'entrée de l'appli : ouvre la base, la met à jour et rend les dépôts.
 * Une seule ouverture partagée ; après un échec, l'appel suivant réessaie.
 */
export function ouvrirDonnees(): Promise<Donnees> {
  ouverture ??= ouvrir().catch((erreur) => {
    ouverture = null;
    throw erreur;
  });
  return ouverture;
}
