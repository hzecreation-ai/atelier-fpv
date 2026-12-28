/**
 * État le plus prudent d'une batterie à l'import (ticket 031b, règle de sécurité du PO) : une vieille
 * sauvegarde ne doit pas remettre « Bonne » une batterie notée gonflée depuis, le pilote la rechargerait.
 */
import { chargeeDepuis, dateNouvelleAction } from '@/domaine/batteries/charge';
import { type Batterie, ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import type { BatteriesEnPlace, DonneesPilote, LigneBrute } from '@/donnees/depots/sauvegarde';

import { nomPropre } from './tri';

/**
 * Gonflée l'emporte sur Retirée, dans les deux sens (BUG-041) : « Retirée » arrête tout avertissement, alors
 * qu'une gonflée demande encore de ne pas recharger.
 */
const GRAVITE: Readonly<Record<EtatBatterie, number>> = { bonne: 0, a_surveiller: 1, retiree: 2, gonflee: 3 };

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
      if (etat !== undefined && (pire === undefined || GRAVITE[etat] > GRAVITE[pire.etat])) pire = { etat, ligne };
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

/** Marque « chargée » de ce téléphone, à remettre sur une gonflée que le fichier ne dit pas chargée (BUG-042). */
export interface ChargeGardee {
  /** Identifiant dans le fichier. */
  id: string;
  /** Valeur de `chargee_depuis`, celle que donne l'historique une fois complété. */
  depuis: string;
  /** `false` : l'historique du fichier la dit déjà, seule la marque manquait. */
  aNoter: boolean;
}

/**
 * Gonflée **après l'import**, que ce soit d'après ce téléphone ou le fichier, et chargée ici : elle garde sa marque,
 * sinon elle n'aurait pas de rappel quotidien. Si le fichier la dit chargée, sa date est gardée. Deux batteries d'ici
 * pour une du fichier : une seule chargée suffit, même si son état est illisible.
 */
export function chercherCharges(
  { batteries }: BatteriesEnPlace,
  { batteries: importees, evenementsBatteries, cycles }: Pick<DonneesPilote, 'batteries' | 'evenementsBatteries' | 'cycles'>,
  maintenant: string,
): ChargeGardee[] {
  const parId = new Map(batteries?.map((ligne) => [ligne.id, ligne]));
  const parCode = new Map(batteries?.map((ligne) => [ligne.code, ligne]));
  return importees.flatMap(({ id, code, etat, chargee_depuis }): ChargeGardee[] => {
    if (chargee_depuis !== null) return [];
    const memes = [parId.get(id), parCode.get(code)].filter((ligne) => ligne !== undefined);
    const chargees = memes.filter((ligne) => ligne.chargee_depuis !== null);
    const gonflee = etat === 'gonflee' || memes.some((ligne) => lireEtat(ligne) === 'gonflee');
    if (chargees.length === 0 || !gonflee) return [];
    const ici = premiereDate(chargees.map((ligne) => ligne.chargee_depuis), maintenant);
    const duFichier = chargeeDepuis(evenementsBatteries, cycles, id);
    if (duFichier !== null && Date.parse(duFichier) >= Date.parse(ici)) return [{ id, depuis: duFichier, aNoter: false }];
    // Après toute action du fichier : sinon le prochain « +1 », « -1 » ou marquage effacerait la marque.
    return [{ id, depuis: dateNouvelleAction(evenementsBatteries, cycles, id, ici), aNoter: true }];
  });
}

/** La plus ancienne, ou celle de l'import si aucune n'est lisible : l'historique ignore une date illisible. */
function premiereDate(dates: readonly unknown[], maintenant: string): string {
  const instants = dates.map((date) => Date.parse(String(date))).filter((instant) => !Number.isNaN(instant));
  return instants.length > 0 ? new Date(Math.min(...instants)).toISOString() : maintenant;
}

/** Ce que ce téléphone savait et que le fichier ne dit pas. */
export interface Gardes {
  gardes: readonly EtatGarde[];
  traces: readonly TraceGonflee[];
  charges: readonly ChargeGardee[];
}

/**
 * Remet dans les données du fichier les charges gardées, les états gardés, notés dans l'historique à la date de
 * l'import, et les traces « gonflée ». Les traces passent devant les états : à date égale, l'historique se lit dans
 * l'ordre d'enregistrement.
 */
export function appliquerEtats(
  donnees: DonneesPilote,
  { gardes, traces, charges }: Gardes,
  maintenant: string,
  nouvelId: () => string,
): DonneesPilote {
  const etats = new Map(gardes.map(({ id, ici }) => [id, ici]));
  const marques = new Map(charges.map(({ id, depuis }) => [id, depuis]));
  return {
    ...donnees,
    batteries: donnees.batteries.map((batterie) => {
      const { etat, chargee_depuis } = batterie;
      const gardee = { etat: etats.get(batterie.id) ?? etat, chargee_depuis: marques.get(batterie.id) ?? chargee_depuis };
      const change = gardee.etat !== etat || gardee.chargee_depuis !== chargee_depuis;
      return change ? { ...batterie, ...gardee, modifie_le: maintenant } : batterie;
    }),
    evenementsBatteries: [
      ...donnees.evenementsBatteries,
      ...charges.filter(({ aNoter }) => aNoter).map(({ id, depuis }) => ({
        id: nouvelId(), batterie_id: id, date: depuis, type: 'chargee' as const, valeur: null,
      })),
      ...traces.map(({ id, date }) => ({ id: nouvelId(), batterie_id: id, date, type: 'etat' as const, valeur: 'gonflee' as const })),
      ...gardes.map(({ id, ici }) => ({
        id: nouvelId(), batterie_id: id, date: maintenant, type: 'etat' as const, valeur: ici,
      })),
    ],
  };
}
