/**
 * Numéros affichés des batteries (BAT-1, réponse 6 du PO au ticket 010).
 * Un doublon est signalé, jamais refusé : seul le code du QR est unique.
 */
import type { Batterie, EtatBatterie } from '../modele/batterie';
import { CHIFFRES_NUMERO_BATTERIE, DEBUT_NUMERO_BATTERIE } from '../parametres';

export type AlerteNumero =
  | { cle: 'bat.numero.deja_pris'; valeurs: { numero: string; libre: string } }
  | { cle: 'bat.numero.deja_pris_retiree'; valeurs: { numero: string } };

/** Majuscules et espaces autour ne distinguent pas deux numéros. */
function normaliser(numero: string): string {
  return numero.trim().toLowerCase();
}

/** Parties chiffrées des numéros commençant par `prefixe` (« B-07 » donne « 07 » pour « B- »). */
function suffixesChiffres(prefixe: string, numeros: readonly string[]): string[] {
  const debut = prefixe.trimStart().toLowerCase();
  return numeros
    .map(normaliser)
    .filter((numero) => numero.startsWith(debut))
    .map((numero) => numero.slice(debut.length))
    // Au-delà de 9 chiffres, c'est un numéro de série et non un rang.
    .filter((suffixe) => /^\d{1,9}$/.test(suffixe));
}

/**
 * Début de numéro à proposer pour un ajout : celui de la batterie ajoutée en dernier (« B-07 » donne
 * « B- »), ou « B- » si elle n'a pas de rang ou s'il n'y a encore aucune batterie.
 */
export function debutPropose(batteries: readonly Pick<Batterie, 'numero' | 'cree_le'>[]): string {
  const derniere = batteries.reduce<Pick<Batterie, 'numero' | 'cree_le'> | null>(
    (choisie, batterie) => (choisie === null || batterie.cree_le >= choisie.cree_le ? batterie : choisie),
    null,
  );
  const [, debut] = /^(.*?)\d+$/s.exec(derniere?.numero.trim() ?? '') ?? [];
  return debut ?? DEBUT_NUMERO_BATTERIE;
}

/**
 * Numéros d'un ajout en série : suite après le plus grand numéro de même préfixe.
 * `numerosExistants` doit contenir ceux de toutes les batteries, retirées comprises.
 */
export function numeroterSerie(
  prefixe: string,
  nombre: number,
  numerosExistants: readonly string[],
): string[] {
  const suffixes = suffixesChiffres(prefixe, numerosExistants);
  const dernier = Math.max(0, ...suffixes.map(Number));
  const chiffres =
    suffixes.length === 0
      ? CHIFFRES_NUMERO_BATTERIE
      : Math.max(...suffixes.map((suffixe) => suffixe.length));
  return Array.from(
    { length: nombre },
    (_, i) => prefixe.trimStart() + String(dernier + 1 + i).padStart(chiffres, '0'),
  );
}

/** Premier numéro inutilisé de la même forme ; « Bleue », sans chiffre, donne « Bleue 2 ». */
function premierNumeroLibre(numero: string, numerosExistants: readonly string[]): string {
  const chiffres = /\d+$/.exec(numero)?.[0] ?? '';
  const prefixe = chiffres === '' ? `${numero} ` : numero.slice(0, -chiffres.length);
  const pris = new Set(suffixesChiffres(prefixe, numerosExistants).map(Number));
  let rang = chiffres === '' ? 2 : 1;
  while (pris.has(rang)) rang += 1;
  return prefixe + String(rang).padStart(chiffres.length, '0');
}

/**
 * Avertissement à afficher sous le champ du numéro, ou `null` si le numéro n'est pas pris.
 * `etat` à `null` : état illisible, la batterie est peut-être encore utilisée.
 * `batterieId` : batterie en cours de modification, qui n'est pas son propre doublon.
 */
export function verifierNumero(
  saisie: string,
  batteries: readonly (Pick<Batterie, 'id' | 'numero'> & { etat: EtatBatterie | null })[],
  batterieId: string | null = null,
): AlerteNumero | null {
  const autres = batteries.filter((batterie) => batterie.id !== batterieId);
  const memes = autres.filter((batterie) => normaliser(batterie.numero) === normaliser(saisie));
  const active = memes.find((batterie) => batterie.etat !== 'retiree');
  if (active) {
    const numero = active.numero.trim();
    const libre = premierNumeroLibre(numero, autres.map((batterie) => batterie.numero));
    return { cle: 'bat.numero.deja_pris', valeurs: { numero, libre } };
  }
  const retiree = memes[0];
  return retiree
    ? { cle: 'bat.numero.deja_pris_retiree', valeurs: { numero: retiree.numero.trim() } }
    : null;
}
