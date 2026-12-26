/**
 * Ce que l'import va changer, à montrer au pilote **avant** sa confirmation (ticket 031b).
 * Rend des données, aucun texte. Les états sont relus pendant l'import : voir `importerSauvegarde`.
 */
import { type LigneBrute, NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';

import { chercherBatteries, comparerEtats, type EtatsCompares, type LigneNommee, nommer } from './etats';
import type { AnalyseValide } from './import';

/** Données de ce téléphone absentes du fichier, ou différentes. Ce que le fichier a en plus n'en est pas une. */
export interface Pertes {
  /** Sauf les gonflées et les illisibles, rendues à part : `etats.gonfleesDisparues` et `etats.illisiblesDisparues`. */
  batteries: LigneNommee[];
  /** Archivés compris. */
  quads: LigneNommee[];
  builds: LigneNommee[];
  /** Ajoutées ou corrigées, non archivées. */
  pieces: LigneNommee[];
  /** Cycles non annulés, sur les batteries gardées seulement. */
  cycles: number;
  /** Toute autre donnée absente ou différente. */
  autres: boolean;
}

export type Comparaison =
  | { situation: 'base_illisible' }
  | { situation: 'telephone_vide' | 'aucune_perte' | 'pertes'; etats: EtatsCompares; pertes: Pertes };

/** Une ligne perdue avec l'un de ses parents est déjà annoncée par le nom de celui-ci. */
const PARENTS: Readonly<Partial<Record<NomTable, readonly { table: NomTable; colonne: string }[]>>> = {
  buildPieces: [{ table: 'builds', colonne: 'build_id' }],
  quadPieces: [{ table: 'quads', colonne: 'quad_id' }],
  quadHistorique: [{ table: 'quads', colonne: 'quad_id' }],
  cycles: [{ table: 'batteries', colonne: 'batterie_id' }],
  batteriesQuads: [{ table: 'batteries', colonne: 'batterie_id' }, { table: 'quads', colonne: 'quad_id' }],
  resistancesInternes: [{ table: 'batteries', colonne: 'batterie_id' }],
  evenementsBatteries: [{ table: 'batteries', colonne: 'batterie_id' }],
};

function cleDe(table: NomTable, ligne: LigneBrute): string {
  if (table === 'reglages') return String(ligne.cle);
  return table === 'batteriesQuads' ? `${ligne.batterie_id}/${ligne.quad_id}` : String(ligne.id);
}

/** L'ordre des clés d'un objet JSON ne compte pas ; une colonne illisible (`undefined`) n'est égale à rien du fichier. */
function sontEgales(a: unknown, b: unknown): boolean {
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return a === b;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const cles = Object.keys(a);
  return (
    cles.length === Object.keys(b).length &&
    cles.every((cle) => Object.hasOwn(b, cle) && sontEgales((a as LigneBrute)[cle], (b as LigneBrute)[cle]))
  );
}

/**
 * Compare tout le contenu de la base (`lireTout`) à ce que le fichier permet d'importer, donc après son tri.
 * `ici` à `null` : la lecture de la base a échoué, on ne peut rien dire de ce qui sera perdu.
 */
export function comparerSauvegarde(
  ici: Record<NomTable, LigneBrute[]> | null,
  { sauvegarde: { donnees, photos } }: Pick<AnalyseValide, 'sauvegarde'>,
): Comparaison {
  if (ici === null) return { situation: 'base_illisible' };
  const etats = comparerEtats(ici.batteries, donnees.batteries);
  const pertes: Pertes = { batteries: [], quads: [], builds: [], pieces: [], cycles: 0, autres: false };
  const batterieGardee = chercherBatteries(donnees.batteries);
  const aPart = new Set([...etats.gonfleesDisparues, ...etats.illisiblesDisparues].map(({ id }) => id));
  const gardees = new Set(ici.batteries.filter(batterieGardee).map((ligne) => ligne.id));
  /** Lignes d'ici perdues et annoncées par leur nom, sous la forme « table/identifiant ». */
  const nommees = new Set<string>();

  /** Rend `false` si aucune annonce précise ne couvre cette absence. */
  function annoncer(table: NomTable, ligne: LigneBrute): boolean {
    if (PARENTS[table]?.some((parent) => nommees.has(`${parent.table}/${ligne[parent.colonne]}`))) return true;
    switch (table) {
      case 'batteries': {
        if (batterieGardee(ligne)) return false;
        const batterie = nommer(table, ligne);
        if (!aPart.has(batterie.id)) pertes.batteries.push(batterie);
        break;
      }
      case 'quads':
      case 'builds':
        pertes[table].push(nommer(table, ligne));
        break;
      case 'piecesPerso':
        if (ligne.archive === 1) return false;
        pertes.pieces.push(nommer(table, ligne));
        break;
      case 'cycles':
        if (ligne.annule === 1 || !gardees.has(ligne.batterie_id)) return false;
        pertes.cycles += 1;
        return true;
      default:
        return false;
    }
    nommees.add(`${table}/${ligne.id}`);
    return true;
  }

  function estIdentique(table: NomTable, ligne: LigneBrute, autre: LigneBrute): boolean {
    if (table !== 'quads') return sontEgales(ligne, autre);
    // Le chemin d'une photo dépend du téléphone : seule compte sa présence dans le fichier.
    const photoPerdue = ligne.photo_chemin !== null && !Object.hasOwn(photos, String(ligne.id));
    return !photoPerdue && sontEgales({ ...ligne, photo_chemin: null }, { ...autre, photo_chemin: null });
  }

  // Parents avant enfants : ceux-ci ont besoin de savoir si leur parent est annoncé.
  for (const table of NOMS_TABLES) {
    const duFichier = new Map(donnees[table].map((ligne) => [cleDe(table, { ...ligne }), { ...ligne } as LigneBrute]));
    for (const ligne of ici[table]) {
      if (table === 'reglages' && ligne.cle === 'derniere_sauvegarde') continue;
      const autre = duFichier.get(cleDe(table, ligne));
      if (autre === undefined ? !annoncer(table, ligne) : !estIdentique(table, ligne, autre)) pertes.autres = true;
    }
  }

  if (NOMS_TABLES.every((table) => table === 'reglages' || ici[table].length === 0) && !pertes.autres) {
    return { situation: 'telephone_vide', etats, pertes };
  }
  const { cycles, autres, ...listes } = pertes;
  const rien = !autres && cycles === 0 && aPart.size === 0 && Object.values(listes).every((l) => l.length === 0);
  return { situation: rien ? 'aucune_perte' : 'pertes', etats, pertes };
}
