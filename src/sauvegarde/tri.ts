/**
 * Tri des données abîmées, le même à l'export et à l'import (réponse 2 du PO, ticket 011) :
 * garder tout ce qui peut l'être, ne rien deviner, et noter chaque manque.
 */
import { type DonneesPilote, type LigneBrute, NOMS_TABLES, type NomTable, TABLES_PILOTE } from '@/donnees/depots/sauvegarde';

import { creerControle, estJsonSain } from './controle';
import { batteriesContradictoires } from './doublons';
import { estIdManque, estObjet, type Manque, NOM_MAX, SCHEMAS_LIGNES } from './format';

/** Niveau d'une colonne dans le fichier : racine, `donnees`, table, ligne. */
const PROFONDEUR_COLONNE = 4;

/** Table et colonne qui donnent à une ligne le nom montré au pilote : le sien, ou celui de son parent. */
const PARENTS: Readonly<Partial<Record<NomTable, { table: 'builds' | 'quads' | 'batteries'; colonne: string }>>> = {
  buildPieces: { table: 'builds', colonne: 'build_id' },
  quadPieces: { table: 'quads', colonne: 'quad_id' },
  quadHistorique: { table: 'quads', colonne: 'quad_id' },
  cycles: { table: 'batteries', colonne: 'batterie_id' },
  batteriesQuads: { table: 'batteries', colonne: 'batterie_id' },
  resistancesInternes: { table: 'batteries', colonne: 'batterie_id' },
  evenementsBatteries: { table: 'batteries', colonne: 'batterie_id' },
};

/** Une valeur qui n'est pas un texte peut faire échouer la conversion (objet du fichier avec un champ `toString`). */
const enTexte = (valeur: unknown) => (typeof valeur === 'string' ? valeur : '');

function identifier(table: NomTable, ligne: LigneBrute): string | null {
  const id =
    table === 'batteriesQuads'
      ? `${enTexte(ligne.batterie_id)}/${enTexte(ligne.quad_id)}`
      : enTexte(table === 'reglages' ? ligne.cle : ligne.id);
  return estIdManque(id) ? id : null;
}

export function nomPropre(table: NomTable, ligne: LigneBrute): string | null {
  const nom = table === 'batteries' ? ligne.numero : ligne.nom;
  if (typeof nom !== 'string' || nom.trim() === '') return null;
  // Compté en caractères entiers, pour ne pas couper un émoji en deux.
  return Array.from(nom.slice(0, 2 * NOM_MAX)).slice(0, NOM_MAX).join('');
}

/** Cherche les noms dans les données brutes : une batterie écartée doit encore être nommée. */
function creerNommage(tout: Record<NomTable, readonly unknown[]>) {
  const noms = new Map<string, string | null>();
  for (const table of ['builds', 'quads', 'batteries'] as const) {
    for (const ligne of tout[table]) {
      if (!estObjet(ligne)) continue;
      const cle = `${table}/${enTexte(ligne.id)}`;
      if (!noms.has(cle)) noms.set(cle, nomPropre(table, ligne));
    }
  }
  return (table: NomTable, ligne: LigneBrute): string | null => {
    const parent = PARENTS[table];
    return parent ? (noms.get(`${parent.table}/${enTexte(ligne[parent.colonne])}`) ?? null) : nomPropre(table, ligne);
  };
}

/** Valeur « donnée manquante » admise pour ce champ, ou `undefined` si la ligne ne peut pas s'en passer. */
function valeurManquante(table: NomTable, champ: string): unknown {
  // Toutes les caractéristiques sont facultatives : la pièce, et ce qui y renvoie, est gardée.
  if (table === 'piecesPerso' && champ === 'caracteristiques') return {};
  // Copie vide : la ligne tient sa place dans le quad, sans poids ni prix. Écartée, une carte qui intègre
  // son rôle serait lue à sa place, et le poids du quad se dirait complet (BUG-013).
  if (table === 'quadPieces' && champ === 'instantane') return {};
  const schemas: Record<string, { safeParse(valeur: unknown): { success: boolean } }> = SCHEMAS_LIGNES[table].shape;
  return Object.hasOwn(schemas, champ) && schemas[champ].safeParse(null).success ? null : undefined;
}

export function trier(tout: Record<NomTable, readonly unknown[]>): { donnees: DonneesPilote; manques: Manque[] } {
  const controler = creerControle();
  const nommer = creerNommage(tout);
  const contradictoires = batteriesContradictoires(tout.batteries);
  const manques: Manque[] = [];

  /** Rend la ligne à garder, ou `null` si elle doit être écartée. */
  function reparer(table: NomTable, brute: unknown, position: number): LigneBrute | null {
    if (!estObjet(brute)) {
      manques.push({ table, id: null, nom: null, champ: '?', effet: 'ligne_ecartee' });
      return null;
    }
    const base = { table, id: identifier(table, brute), nom: nommer(table, brute) };
    if (table === 'batteries' && contradictoires.has(position)) {
      // Jamais présentée au contrôle : son historique, qui y renvoie, sera écarté à son tour.
      manques.push({ ...base, champ: 'etat', effet: 'ligne_ecartee' });
      return null;
    }
    const vides: Manque[] = [];

    // Champ inconnu : la base n'a pas où le ranger. Son nom vient du fichier, il n'est pas repris.
    const { colonnes } = TABLES_PILOTE[table];
    const connus = Object.entries(brute).filter(([colonne]) => Object.hasOwn(colonnes, colonne));
    if (connus.length < Object.keys(brute).length) vides.push({ ...base, champ: '?', effet: 'champ_vide' });

    let ligne: LigneBrute = Object.fromEntries(connus);
    for (;;) {
      const insalubre = Object.keys(ligne).find((colonne) => !estJsonSain(ligne[colonne], PROFONDEUR_COLONNE));
      const champ = insalubre ?? controler(table, ligne);
      if (champ === null) {
        manques.push(...vides);
        return ligne;
      }
      const remplacement = valeurManquante(table, champ);
      if (remplacement === undefined || vides.some((vide) => vide.champ === champ)) {
        manques.push({ ...base, champ, effet: 'ligne_ecartee' });
        return null;
      }
      vides.push({ ...base, champ, effet: 'champ_vide' });
      ligne = { ...ligne, [champ]: remplacement };
    }
  }

  const donnees = {} as Record<NomTable, LigneBrute[]>;
  for (const table of NOMS_TABLES) {
    donnees[table] = tout[table].map((ligne, i) => reparer(table, ligne, i)).filter((ligne) => ligne !== null);
  }
  // Chaque ligne a passé le schéma de sa table.
  return { donnees: donnees as unknown as DonneesPilote, manques };
}

export function photoManquante(quad: DonneesPilote['quads'][number]): Manque {
  return { table: 'quads', id: quad.id, nom: nomPropre('quads', { ...quad }), champ: 'photo', effet: 'champ_vide' };
}
