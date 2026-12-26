/**
 * Build 5 pouces 6S dont les 8 contrôles sont « ok » (valeurs inventées), à dérégler dans les tests.
 *
 * Contrôle 4 : 60 A pour 40 A par moteur (mesure à plein gaz du tableau, même hélice, 6S).
 * Contrôle 8 : 1,3 Ah × 130 C = 169 A pour 4 × 40 = 160 A.
 */
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { CategoriePiece } from '@/domaine/modele/piece';

import { buildComplet, tableau } from './builds';

/** Valeurs volontairement hors des types : données du pilote abîmées. */
type Modifs = Partial<Record<CategoriePiece, object | null>>;

const CARACTERISTIQUES: Record<CategoriePiece, object> = {
  chassis: {
    helice_max_po: 5.1, entraxe_moteur_mm: [16, 16], entraxes_pile_mm: [[20, 20], [30.5, 30.5]], formats_camera: ['micro', '20mm'],
  },
  moteur: { kv: 1950, entraxe_mm: [16, 16], courant_max_a: 45, s_min: 4, s_max: 6, poussee: [tableau(5.1, 3.6, 3, 6, 1650)] },
  helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 },
  esc: { courant_continu_a: 60, s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5] },
  fc: { s_min: 3, s_max: 6, entraxe_mm: [30.5, 30.5] },
  batterie: { s: 6, capacite_mah: 1300, c: 130 },
  camera: { format: 'micro' },
  vtx: { s_min: 2, s_max: 6, entraxe_mm: [20, 20] },
  recepteur: {},
};

/** Remplace des champs de `caracteristiques` par rôle ; `null` retire la pièce du build. */
export function buildCompatible(modifs: Modifs = {}): BuildResolu {
  const lignes = buildComplet().lignes.flatMap((ligne): LigneBuild[] => {
    if (ligne.role === 'divers') {
      return [ligne];
    }
    const modif = modifs[ligne.role];
    if (modif === null) {
      return [];
    }
    const caracteristiques = { ...CARACTERISTIQUES[ligne.role], ...modif };
    return [{ ...ligne, piece: { ...ligne.piece, caracteristiques } } as LigneBuild];
  });
  return buildComplet({ lignes });
}

/** Le même build avec les tailles annoncées de son moteur et de son hélice ; sans elles, ce sont des pièces du pilote. */
export function avecTailles(build: BuildResolu, tailles: { moteur?: readonly string[]; helice?: readonly string[] }): BuildResolu {
  const lignes = build.lignes.map((l) =>
    l.role === 'moteur' || l.role === 'helice' ? ({ ...l, piece: { ...l.piece, classes: tailles[l.role] } } as LigneBuild) : l,
  );
  return { ...build, lignes };
}

/** Le même build avec une autre quantité de batteries, éventuellement illisible. */
export function avecBatteries(quantite: unknown, modifs?: Modifs): BuildResolu {
  const { lignes, ...reste } = buildCompatible(modifs);
  return { ...reste, lignes: lignes.map((l) => (l.role === 'batterie' ? ({ ...l, quantite } as LigneBuild) : l)) };
}

/** Valeurs qui ne sont pas une donnée : jamais « ok » ni une alerte. */
export const NOMBRES_ILLISIBLES: readonly [string, unknown][] = [
  ['absente', undefined],
  ['null', null],
  ['NaN', Number.NaN],
  ['infinie', Number.POSITIVE_INFINITY],
  ['négative', -5],
  ['nulle', 0],
  ['en texte', '5'],
  ['objet', {}],
];
