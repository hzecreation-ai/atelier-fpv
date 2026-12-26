/** Batteries associées à un quad (QUAD-4) : contrôle du nombre d'éléments, ordre, et celles à toujours montrer. */
import { controlerElements } from '../compatibilite/electrique';
import { caracteristiquesDe, estNombreElements, NIVEAUX, type Verdict } from '../compatibilite/resultat';
import type { Batterie } from '../modele/batterie';
import { type BuildResolu, pieceDuRole } from '../modele/build';
import { BATTERIES_FICHE } from '../parametres';
import { parNumero } from './planche';

type BatterieLue = Pick<Batterie, 'numero' | 's' | 'capacite_mah' | 'chimie' | 'etat'>;

/** Nombre d'éléments de la batterie prévue ; `undefined` : pas de batterie prévue, ou donnée manquante. */
export function elementsPrevus(quad: BuildResolu): number | undefined {
  const { s } = caracteristiquesDe(pieceDuRole(quad, 'batterie'));
  return estNombreElements(s) ? s : undefined;
}

/** Contrôle 5 avec les pièces montées et cette batterie, seule, à la place de la batterie prévue. */
export function controlerBatterie(quad: BuildResolu, { numero, s, capacite_mah, chimie }: BatterieLue): Verdict {
  return controlerElements({
    ...quad,
    lignes: [
      // Une ligne illisible de la fiche est `null`.
      ...quad.lignes.filter((ligne) => ligne?.role !== 'batterie'),
      {
        role: 'batterie',
        quantite: 1,
        piece: { id: numero, categorie: 'batterie', nom: numero, caracteristiques: { s, capacite_mah, chimie: chimie ?? undefined } },
      },
    ],
  });
}

export type BatterieDuQuad<L, I> =
  | {
      batterie: L;
      controle: Verdict;
      /** Sans alerte, mais pas le nombre d'éléments de la batterie prévue, `prevu`. */
      autreS?: { s: number; prevu: number };
    }
  /** État inconnu. */
  | { illisible: I };

const estAlerte = ({ niveau }: Verdict) => niveau === 'rouge' || niveau === 'orange';

/** Gonflées, états illisibles, alertes de la plus grave à la moins grave, les autres, puis les retirées. */
function rang(ligne: BatterieDuQuad<BatterieLue, unknown>): number {
  if ('illisible' in ligne) return 1;
  const { batterie, controle } = ligne;
  if (batterie.etat === 'gonflee') return 0;
  if (batterie.etat === 'retiree') return 5;
  return estAlerte(controle) ? 2 + NIVEAUX.indexOf(controle.niveau) : 4;
}

const numeroDe = (ligne: BatterieDuQuad<BatterieLue, { numero: string }>) => ('illisible' in ligne ? ligne.illisible : ligne.batterie);

/** Batteries associées, dans l'ordre d'affichage. Rien n'est enregistré : tout suit les pièces montées. */
export function rangerBatteries<L extends BatterieLue, I extends { numero: string }>(
  quad: BuildResolu,
  { lignes, illisibles }: { lignes: readonly L[]; illisibles: readonly I[] },
): BatterieDuQuad<L, I>[] {
  const prevu = elementsPrevus(quad);
  const lues = lignes.map((batterie): BatterieDuQuad<L, I> => {
    const controle = controlerBatterie(quad, batterie);
    const autre = prevu !== undefined && prevu !== batterie.s && !estAlerte(controle);
    return { batterie, controle, ...(autre && { autreS: { s: batterie.s, prevu } }) };
  });
  return [...lues, ...illisibles.map((illisible) => ({ illisible }))].sort(
    (a, b) => rang(a) - rang(b) || parNumero(numeroDe(a), numeroDe(b)),
  );
}

/**
 * Déjà sur ce quad, mais plus proposables : le choix les montre pour les enlever, jamais pour les ajouter. Gonflées,
 * états illisibles, puis retirées. `surLeQuad` : associée, ou enlevée dans cet état (`null` : illisible) depuis
 * l'ouverture de l'écran.
 */
export function batteriesAEnlever<L extends Pick<Batterie, 'id' | 'numero' | 'etat'>, I extends { id: string; numero: string }>(
  { lignes, illisibles }: { lignes: readonly L[]; illisibles: readonly I[] },
  surLeQuad: (id: string, etat: Batterie['etat'] | null) => boolean,
): ({ batterie: L } | { illisible: I })[] {
  const enEtat = (etat: 'gonflee' | 'retiree') =>
    lignes
      .filter((batterie) => batterie.etat === etat && surLeQuad(batterie.id, etat))
      .sort(parNumero)
      .map((batterie) => ({ batterie }));
  const inconnues = illisibles.filter(({ id }) => surLeQuad(id, null)).sort(parNumero);
  return [...enEtat('gonflee'), ...inconnues.map((illisible) => ({ illisible })), ...enEtat('retiree')];
}

/** Celles de la fiche. Une gonflée, un état illisible ou un mauvais nombre d'éléments n'est jamais laissé derrière le lien. */
export function abregerBatteries<L extends BatterieLue, I>(lignes: readonly BatterieDuQuad<L, I>[]): readonly BatterieDuQuad<L, I>[] {
  if (lignes.length <= BATTERIES_FICHE.max) return lignes;
  return lignes.filter(
    (ligne, i) => i < BATTERIES_FICHE.abrege || 'illisible' in ligne || ligne.batterie.etat === 'gonflee' || estAlerte(ligne.controle),
  );
}
