/**
 * Batteries en double dont l'état est contradictoire (BUG-004, règle de sécurité du PO) : en garder
 * une pourrait montrer « Bonne » une batterie gonflée, et le pilote la rechargerait.
 */
import { estCodeBatterie } from '@/domaine/batteries/code';
import { ETATS_BATTERIE } from '@/domaine/modele/batterie';

import { estId, estObjet } from './format';

/**
 * Positions des lignes à écarter toutes, d'après les lignes **du fichier, avant tout tri**.
 * Deux lignes sont la même batterie si elles ont le même identifiant ou le même code valable, de
 * proche en proche. Elles sont gardées au tri habituel seulement si leurs états sont lisibles et identiques.
 */
export function batteriesContradictoires(lignes: readonly unknown[]): ReadonlySet<number> {
  // Chaque ligne pointe vers une autre de son groupe, jusqu'à la racine (union-find).
  const versRacine = lignes.map((_, i) => i);
  const racine = (depart: number) => {
    let i = depart;
    while (versRacine[i] !== i) {
      versRacine[i] = versRacine[versRacine[i]];
      i = versRacine[i];
    }
    return i;
  };

  const dejaVues = new Map<string, number>();
  lignes.forEach((ligne, i) => {
    if (!estObjet(ligne)) return;
    const cles: string[] = [];
    if (estId(ligne.id)) cles.push(`id/${ligne.id}`);
    if (typeof ligne.code === 'string' && estCodeBatterie(ligne.code)) cles.push(`code/${ligne.code}`);
    for (const cle of cles) {
      const autre = dejaVues.get(cle);
      if (autre === undefined) dejaVues.set(cle, i);
      else versRacine[racine(i)] = racine(autre);
    }
  });

  const groupes = new Map<number, number[]>();
  lignes.forEach((_, i) => {
    const groupe = groupes.get(racine(i));
    if (groupe) groupe.push(i);
    else groupes.set(racine(i), [i]);
  });

  const etat = (i: number) => {
    const ligne = lignes[i];
    return estObjet(ligne) ? ETATS_BATTERIE.find((connu) => connu === ligne.etat) : undefined;
  };
  const contradictoires = new Set<number>();
  for (const groupe of groupes.values()) {
    if (groupe.length === 1) continue;
    const premier = etat(groupe[0]);
    if (premier !== undefined && groupe.every((i) => etat(i) === premier)) continue;
    groupe.forEach((i) => contradictoires.add(i));
  }
  return contradictoires;
}
