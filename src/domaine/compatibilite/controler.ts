import type { BuildResolu } from '../modele/build';

import { controlerDecharge, controlerElements, controlerEsc, controlerKv } from './electrique';
import { controlerCamera, controlerEntraxeMoteur, controlerEntraxePile, controlerHelice } from './mecanique';
import { type Controle, CONTROLES, NIVEAUX, type ResultatControle, type Verdict } from './resultat';

const FONCTIONS: Readonly<Record<Controle, (build: BuildResolu) => Verdict>> = {
  helice: controlerHelice,
  entraxe_moteur: controlerEntraxeMoteur,
  entraxe_pile: controlerEntraxePile,
  esc: controlerEsc,
  elements: controlerElements,
  kv: controlerKv,
  camera: controlerCamera,
  decharge: controlerDecharge,
};

/**
 * Les 8 contrôles de compatibilité (besoins CAL-5), toujours tous présents, triés du plus grave
 * au moins grave (rouge, orange, non vérifié, ok), puis dans l'ordre de CAL-5.
 * Purement informatif : rien ici n'empêche d'enregistrer un build (principe 4).
 */
export function controlerCompatibilite(build: BuildResolu): readonly ResultatControle[] {
  return CONTROLES.map((controle) => ({ controle, complements: [], manquants: [], ...FONCTIONS[controle](build) })).sort(
    (a, b) => NIVEAUX.indexOf(a.niveau) - NIVEAUX.indexOf(b.niveau),
  );
}
