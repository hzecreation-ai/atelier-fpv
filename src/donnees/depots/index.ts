import { depotBatteries } from './batteries';
import { depotBatteriesQuads } from './batteriesQuads';
import { depotBuilds } from './builds';
import type { Contexte } from './contexte';
import { depotCycles } from './cycles';
import { depotPiecesPerso } from './piecesPerso';
import { depotQuads } from './quads';
import { depotReglages } from './reglages';
import { depotResistancesInternes } from './resistancesInternes';
import { depotSauvegarde } from './sauvegarde';

export type { Contexte } from './contexte';

function assembler(contexte: Contexte) {
  return {
    piecesPerso: depotPiecesPerso(contexte),
    builds: depotBuilds(contexte),
    quads: depotQuads(contexte),
    batteries: depotBatteries(contexte),
    cycles: depotCycles(contexte),
    batteriesQuads: depotBatteriesQuads(contexte),
    resistancesInternes: depotResistancesInternes(contexte),
    reglages: depotReglages(contexte),
    sauvegarde: depotSauvegarde(contexte),
  };
}

export type Depots = ReturnType<typeof assembler>;

export function creerDepots(contexte: Contexte) {
  return {
    ...assembler(contexte),
    /**
     * Enchaîne des opérations de plusieurs dépôts, tout ou rien.
     * N'utiliser que les dépôts reçus en paramètre (voir `BaseSql.transaction`).
     */
    enTransaction: <T>(operation: (depots: Depots) => Promise<T>): Promise<T> =>
      contexte.base.transaction((tx) => operation(assembler({ ...contexte, base: tx }))),
  };
}
