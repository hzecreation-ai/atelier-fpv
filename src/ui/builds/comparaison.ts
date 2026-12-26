/**
 * Comparaison de deux builds (ticket 018). Aucun calcul ici : tout vient de `calculerResultats` et de
 * `preparerCompatibilite`, comme dans l'écran des résultats. Rien ne dit quel build est le meilleur.
 */
import type { StyleVol } from '@/domaine/parametres';
import type { BuildPret } from '@/pieces';

import { preparerCompatibilite, type Compatibilite, type NiveauRappel } from './compatibilite';
import { calculerResultats, type Resultats } from './resultats';

/** Une colonne. */
export interface Compare {
  nom: string;
  pret: BuildPret;
  resultats: Resultats;
  comptes: readonly CompteControles[];
}

export interface CompteControles {
  niveau: NiveauRappel | 'ok';
  nombre: number;
}

/**
 * Le plus grave et son nombre, puis tous les non vérifiés, même ceux qui attendent une pièce. Les OK ne sont
 * dits que s'il n'y a rien d'autre : « 6 contrôles OK » seul cacherait deux non vérifiés.
 */
export function compterControles({ lignes, enAttente, ok, rappel }: Compatibilite): readonly CompteControles[] {
  const nonVerifies = lignes.filter(({ niveau }) => niveau === 'non_verifie').length + enAttente.length;
  const comptes: CompteControles[] = [
    ...(rappel && rappel.niveau !== 'non_verifie' ? [rappel] : []),
    ...(nonVerifies > 0 ? [{ niveau: 'non_verifie' as const, nombre: nonVerifies }] : []),
  ];
  return comptes.length > 0 ? comptes : [{ niveau: 'ok', nombre: ok.length }];
}

/** `style` : le même pour les deux builds, à la place du leur ; rien n'est enregistré. */
export const preparerColonne = (nom: string, pret: BuildPret, style: StyleVol | undefined): Compare => ({
  nom,
  pret,
  resultats: calculerResultats({ ...pret, build: { ...pret.build, style_vol: style } }),
  comptes: compterControles(preparerCompatibilite(pret)),
});

/** « Non calculé » : rien ne manque, la raison est dans les résultats du build. */
export const estNonCalcule = ({ affichageTemps, temps }: Resultats) =>
  affichageTemps.cas === 'texte' && temps.manquants.length === 0;

export const styleManque = ({ affichageTemps }: Resultats) =>
  affichageTemps.cas === 'texte' && affichageTemps.explication.cle === 'cal.temps_vol.style_manquant';
