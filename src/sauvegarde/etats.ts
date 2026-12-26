/**
 * État le plus prudent d'une batterie à l'import (ticket 031b, règle de sécurité du PO) : une vieille
 * sauvegarde ne doit pas remettre « Bonne » une batterie notée gonflée depuis, le pilote la rechargerait.
 */
import { type Batterie, ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import type { BatteriesEnPlace, DonneesPilote, LigneBrute } from '@/donnees/depots/sauvegarde';

import { nomPropre } from './tri';

/** Gonflée et Retirée sont aussi graves l'une que l'autre : entre les deux, l'état du fichier vaut. */
const GRAVITE: Readonly<Record<EtatBatterie, number>> = { bonne: 0, a_surveiller: 1, gonflee: 2, retiree: 2 };

export interface LigneNommee {
  id: string;
  /** Numéro ou nom à montrer au pilote ; `null` s'il est illisible. */
  nom: string | null;
}

/** Batterie du fichier dont l'état est à annoncer ; `id` et `nom` sont ceux du fichier, donc ceux d'après l'import. */
export interface EtatIllisible extends LigneNommee {
  /** Numéro sur ce téléphone, si la batterie a été renumérotée depuis : c'est celui que le pilote connaît. */
  nomIci: string | null;
  fichier: EtatBatterie;
}
export interface EtatGarde extends EtatIllisible {
  /** Plus grave que celui du fichier : c'est l'état après l'import. */
  ici: EtatBatterie;
}

/** Gonflée dans le fichier et pas ici : elle le sera après l'import, le pilote doit le savoir. */
export interface EtatGonfleFichier extends LigneNommee {
  nomIci: string | null;
  /** `null` : état illisible ici. */
  ici: Exclude<EtatBatterie, 'gonflee'> | null;
}

export interface EtatsCompares {
  gardes: EtatGarde[];
  gonfleesDuFichier: EtatGonfleFichier[];
  /** État illisible ici : celui du fichier, autre que « Gonflée », est pris, la batterie est à vérifier. */
  illisibles: EtatIllisible[];
  /** Gonflées ici et absentes du fichier trié : l'appli ne les connaîtra plus. */
  gonfleesDisparues: LigneNommee[];
  /** État illisible ici et absentes du fichier trié : peut-être gonflées, et l'appli ne les connaîtra plus. */
  illisiblesDisparues: LigneNommee[];
}

const lireEtat = (ligne: LigneBrute) => ETATS_BATTERIE.find((etat) => etat === ligne.etat);

/** `a` l'emporte sur `b`. Gonflée passe devant Retirée : des deux, c'est elle qui demande de ne pas recharger. */
const plusGrave = (a: EtatBatterie, b: EtatBatterie) =>
  GRAVITE[a] > GRAVITE[b] || (GRAVITE[a] === GRAVITE[b] && a === 'gonflee');

export const nommer = (table: 'batteries' | 'builds' | 'quads' | 'piecesPerso', ligne: LigneBrute): LigneNommee => ({
  id: String(ligne.id),
  nom: nomPropre(table, ligne),
});

/** Même batterie : même identifiant **ou** même code de QR. Le numéro ne compte pas. */
export function chercherBatteries(fichier: readonly Pick<Batterie, 'id' | 'code'>[]) {
  const ids = new Set<unknown>(fichier.map((b) => b.id));
  const codes = new Set<unknown>(fichier.map((b) => b.code));
  return (ligne: LigneBrute) => ids.has(ligne.id) || codes.has(ligne.code);
}

/** Compare les batteries de ce téléphone, même abîmées, à celles du fichier trié. */
export function comparerEtats(ici: readonly LigneBrute[], fichier: readonly Batterie[]): EtatsCompares {
  const parId = new Map(ici.map((ligne) => [ligne.id, ligne]));
  const parCode = new Map(ici.map((ligne) => [ligne.code, ligne]));
  const dansLeFichier = chercherBatteries(fichier);
  const disparues = ici.filter((ligne) => !dansLeFichier(ligne));
  const nommerDisparues = (etat: EtatBatterie | undefined) =>
    disparues.filter((ligne) => lireEtat(ligne) === etat).map((ligne) => nommer('batteries', ligne));
  const resultat: EtatsCompares = {
    gardes: [],
    gonfleesDuFichier: [],
    illisibles: [],
    gonfleesDisparues: nommerDisparues('gonflee'),
    illisiblesDisparues: nommerDisparues(undefined),
  };

  for (const batterie of fichier) {
    const memes = [parId.get(batterie.id), parCode.get(batterie.code)].filter((ligne) => ligne !== undefined);
    if (memes.length === 0) continue;
    let pire: { etat: EtatBatterie; ligne: LigneBrute } | undefined;
    for (const ligne of memes) {
      const etat = lireEtat(ligne);
      if (etat !== undefined && (pire === undefined || plusGrave(etat, pire.etat))) pire = { etat, ligne };
    }
    const noms = { ...nommer('batteries', { ...batterie }), nomIci: nomPropre('batteries', pire?.ligne ?? memes[0]) };
    const fichier = batterie.etat;
    if (fichier === 'gonflee') {
      // Avant le cas illisible : « vérifie-la avant de la recharger » serait un mauvais conseil.
      if (pire?.etat !== 'gonflee') resultat.gonfleesDuFichier.push({ ...noms, ici: pire?.etat ?? null });
    } else if (pire === undefined) resultat.illisibles.push({ ...noms, fichier });
    else if (GRAVITE[pire.etat] > GRAVITE[fichier]) resultat.gardes.push({ ...noms, ici: pire.etat, fichier });
  }
  return resultat;
}

/** « Gonflée » à remettre dans l'historique importé, qui ne le dit pas (BUG-020). */
export interface TraceGonflee {
  /** Identifiant dans le fichier. */
  id: string;
  date: string;
  /** Ce téléphone le savait. Sinon, seul l'état du fichier le dit. */
  duTelephone: boolean;
}

/**
 * Une batterie notée gonflée un jour ne doit pas redevenir « Bonne » sans question, et la question
 * dépend de l'historique, que l'import remplace. Redevenue « Bonne » ici après confirmation, elle garde sa trace.
 */
export function chercherTraces(
  { batteries, gonflements }: BatteriesEnPlace,
  { batteries: importees, evenementsBatteries }: Pick<DonneesPilote, 'batteries' | 'evenementsBatteries'>,
  gardes: readonly EtatGarde[],
  maintenant: string,
): TraceGonflee[] {
  const dejaDites = new Set([
    ...evenementsBatteries.filter(({ type, valeur }) => type === 'etat' && valeur === 'gonflee').map((e) => e.batterie_id),
    ...gardes.filter(({ ici }) => ici === 'gonflee').map(({ id }) => id),
  ]);
  const parCode = new Map(batteries?.map((ligne) => [ligne.code, ligne]));
  const gonflees = new Set(batteries?.filter((ligne) => lireEtat(ligne) === 'gonflee').map(({ id }) => id));
  const dates = new Map<unknown, unknown[]>();
  for (const { batterie_id, date } of gonflements) {
    const connues = dates.get(batterie_id);
    if (connues) connues.push(date);
    else dates.set(batterie_id, [date]);
  }
  return importees.flatMap(({ id, code, etat }) => {
    if (dejaDites.has(id)) return [];
    const ids = [...new Set<unknown>([id, parCode.get(code)?.id])];
    const duTelephone = ids.some((ici) => gonflees.has(ici) || dates.has(ici));
    if (!duTelephone && etat !== 'gonflee') return [];
    return [{ id, date: derniereDate(ids.flatMap((ici) => dates.get(ici) ?? []), maintenant), duTelephone }];
  });
}

/** La plus récente, ou celle de l'import si elle est absente, illisible ou future. */
function derniereDate(dates: readonly unknown[], maintenant: string): string {
  const instants = dates.map((date) => Date.parse(String(date))).filter((instant) => instant <= Date.parse(maintenant));
  return instants.length > 0 ? new Date(Math.max(...instants)).toISOString() : maintenant;
}

/**
 * Remet dans les données du fichier les états gardés, notés dans l'historique à la date de l'import, et les
 * traces « gonflée ». Les traces passent devant : à date égale, l'historique se lit dans l'ordre d'enregistrement.
 */
export function appliquerEtats(
  donnees: DonneesPilote,
  { gardes, traces }: { gardes: readonly EtatGarde[]; traces: readonly TraceGonflee[] },
  maintenant: string,
  nouvelId: () => string,
): DonneesPilote {
  const etats = new Map(gardes.map(({ id, ici }) => [id, ici]));
  return {
    ...donnees,
    batteries: donnees.batteries.map((batterie) => {
      const etat = etats.get(batterie.id);
      return etat === undefined ? batterie : { ...batterie, etat, modifie_le: maintenant };
    }),
    evenementsBatteries: [
      ...donnees.evenementsBatteries,
      ...traces.map(({ id, date }) => ({ id: nouvelId(), batterie_id: id, date, type: 'etat' as const, valeur: 'gonflee' as const })),
      ...gardes.map(({ id, ici }) => ({
        id: nouvelId(), batterie_id: id, date: maintenant, type: 'etat' as const, valeur: ici,
      })),
    ],
  };
}
