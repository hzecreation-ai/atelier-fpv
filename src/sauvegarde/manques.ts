/**
 * Liste des manques à montrer au pilote (maquettes 031 à 033, §5 ; fiche 011) : une ligne par batterie,
 * quad ou build, pas une par cycle. Fichier pur : rend des clés de texte.
 */
import type { NomTable } from '@/donnees/depots/sauvegarde';

import type { Manque } from './format';

/** Ordre d'affichage. Dans une même sorte, la première clé qui s'applique donne la ligne. */
const SORTES = {
  batterie: ['batterie', 'historique_batterie', 'charge', 'batterie_double', 'mesure_batterie', 'lien_quad', 'champ'],
  quad: ['quad', 'pieces_quad', 'photo', 'champ'],
  build: ['build', 'pieces_build', 'champ'],
  piece: ['piece', 'champ'],
  reglage: ['reglage'],
  inconnu: ['inconnu'],
} as const;
type Sorte = keyof typeof SORTES;
type Cle = (typeof SORTES)[Sorte][number];

export interface LigneManque {
  cle: `sauvegarde.manque.${Cle}`;
  /** `null` : illisible, à remplacer par `sauvegarde.manque.sans_nom`. */
  nom: string | null;
}

const SORTE_PAR_TABLE: Record<NomTable, Sorte> = {
  batteries: 'batterie',
  cycles: 'batterie',
  evenementsBatteries: 'batterie',
  resistancesInternes: 'batterie',
  batteriesQuads: 'batterie',
  quads: 'quad',
  quadPieces: 'quad',
  quadHistorique: 'quad',
  builds: 'build',
  buildPieces: 'build',
  piecesPerso: 'piece',
  reglages: 'reglage',
};

/** Ligne écartée d'une table qui dépend d'une batterie, d'un quad ou d'un build. */
const CLE_ENFANT: Partial<Record<NomTable, Cle>> = {
  cycles: 'historique_batterie',
  evenementsBatteries: 'historique_batterie',
  resistancesInternes: 'mesure_batterie',
  batteriesQuads: 'lien_quad',
  quadPieces: 'pieces_quad',
  quadHistorique: 'pieces_quad',
  buildPieces: 'pieces_build',
};

function choisirCle({ table, id, champ, effet }: Manque, gardees: ReadonlySet<string>): Cle {
  if (table === null) return 'inconnu';
  if (table === 'reglages') return 'reglage';
  // Copie abîmée d'une pièce de quad : gardée vide (BUG-013), son poids et son prix sont perdus.
  if (table === 'quadPieces' && champ === 'instantane') return 'pieces_quad';
  if (effet === 'champ_vide') {
    if (table === 'batteries' && champ === 'chargee_depuis') return 'charge';
    if (table === 'quads' && (champ === 'photo' || champ === 'photo_chemin')) return 'photo';
    return 'champ';
  }
  if (table === 'batteries') return id !== null && gardees.has(id) ? 'batterie_double' : 'batterie';
  if (table === 'quads') return 'quad';
  if (table === 'builds') return 'build';
  if (table === 'piecesPerso') return 'piece';
  return CLE_ENFANT[table] ?? 'champ';
}

interface Groupe {
  sorte: Sorte;
  nom: string | null;
  /** Clés de chaque batterie, quad ou build de ce nom, par identifiant. */
  propres: Map<string, Cle[]>;
  /** Clés des cycles, pièces… : leur manque ne donne que le nom du parent. */
  enfants: Cle[];
}

/** @param batteriesGardees identifiants présents dans la sauvegarde : une batterie écartée y a alors un double. */
export function resumerManques(
  manques: readonly Manque[],
  batteriesGardees: ReadonlySet<string> = new Set(),
): LigneManque[] {
  const groupes = new Map<string, Groupe>();
  manques.forEach((manque, position) => {
    const { table, id, nom } = manque;
    const sorte = table === null ? 'inconnu' : SORTE_PAR_TABLE[table];
    const enfant = table === null || CLE_ENFANT[table] !== undefined;
    // Sans nom, rien ne relie un cycle à sa batterie : deux groupes.
    const cleGroupe = `${sorte}/${nom === null ? `sans nom ${enfant}` : `nom ${nom}`}`;
    const groupe: Groupe = groupes.get(cleGroupe) ?? { sorte, nom, propres: new Map(), enfants: [] };
    groupes.set(cleGroupe, groupe);
    const cle = choisirCle(manque, batteriesGardees);
    if (enfant) groupe.enfants.push(cle);
    else {
      const identifiant = id ?? `illisible ${position}`;
      groupe.propres.set(identifiant, [...(groupe.propres.get(identifiant) ?? []), cle]);
    }
  });

  const lignes = [...groupes.values()].flatMap(({ sorte, nom, propres, enfants }) => {
    const ordre: readonly Cle[] = SORTES[sorte];
    const premiere = (cles: readonly Cle[]) => ordre.find((cle) => cles.includes(cle))!;
    const parElement = [...propres.values()];
    // Plusieurs éléments du même nom : impossible de savoir auquel sont les cycles ou les pièces.
    const ensembles =
      parElement.length === 1 ? [[...parElement[0], ...enfants]] : [...parElement, ...(enfants.length > 0 ? [enfants] : [])];
    return ensembles.map((cles) => ({ sorte, cle: premiere(cles), nom }));
  });

  // Les simples « une information » viennent après les pièces, avant les réglages.
  const rang = ({ sorte, cle }: { sorte: Sorte; cle: Cle }) =>
    cle === 'champ' ? 3.5 : Object.keys(SORTES).indexOf(sorte);
  return lignes
    .sort((a, b) => rang(a) - rang(b))
    .map(({ cle, nom }) => ({ cle: `sauvegarde.manque.${cle}`, nom }));
}
