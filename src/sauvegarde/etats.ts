/**
 * État le plus prudent d'une batterie à l'import (ticket 031b, règle de sécurité du PO) : une vieille
 * sauvegarde ne doit pas remettre « Bonne » une batterie notée gonflée depuis, le pilote la rechargerait.
 */
import { type Batterie, ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import type { DonneesPilote, LigneBrute } from '@/donnees/depots/sauvegarde';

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

export interface EtatsCompares {
  gardes: EtatGarde[];
  /** État illisible ici : celui du fichier est pris, la batterie est à vérifier. */
  illisibles: EtatIllisible[];
  /** Gonflées ici et absentes du fichier trié : l'appli ne les connaîtra plus. */
  gonfleesDisparues: LigneNommee[];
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
  const resultat: EtatsCompares = {
    gardes: [],
    illisibles: [],
    gonfleesDisparues: ici
      .filter((ligne) => lireEtat(ligne) === 'gonflee' && !dansLeFichier(ligne))
      .map((ligne) => nommer('batteries', ligne)),
  };

  for (const batterie of fichier) {
    const memes = [parId.get(batterie.id), parCode.get(batterie.code)].filter((ligne) => ligne !== undefined);
    if (memes.length === 0) continue;
    let pire: { etat: EtatBatterie; ligne: LigneBrute } | undefined;
    for (const ligne of memes) {
      const etat = lireEtat(ligne);
      if (etat !== undefined && (pire === undefined || plusGrave(etat, pire.etat))) pire = { etat, ligne };
    }
    const annonce = {
      ...nommer('batteries', { ...batterie }),
      nomIci: nomPropre('batteries', pire?.ligne ?? memes[0]),
      fichier: batterie.etat,
    };
    if (pire === undefined) resultat.illisibles.push(annonce);
    else if (GRAVITE[pire.etat] > GRAVITE[batterie.etat]) resultat.gardes.push({ ...annonce, ici: pire.etat });
  }
  return resultat;
}

/** Remet les états gardés dans les données du fichier, chacun noté dans l'historique à la date de l'import. */
export function appliquerEtats(
  donnees: DonneesPilote,
  gardes: readonly EtatGarde[],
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
      ...gardes.map(({ id, ici }) => ({
        id: nouvelId(), batterie_id: id, date: maintenant, type: 'etat' as const, valeur: ici,
      })),
    ],
  };
}
