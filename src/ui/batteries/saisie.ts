/**
 * Formulaire d'ajout de batteries (024a), sans affichage : les textes tapés sont lus et contrôlés ici.
 * Une saisie illisible donne un message, jamais une valeur devinée ni jetée.
 */
import { z } from 'zod';

import type { ModeleBatterie } from '@/batteries/ajout';
import { estPeuPlausible } from '@/catalogue/verification';
import type { BatterieAvecCycles, LectureBatteries } from '@/donnees/depots/batteries';
import { debutPropose, numeroterSerie } from '@/domaine/batteries/numeros';
import { CHIMIES_BATTERIE } from '@/domaine/modele/batterie';
import { BATTERIES_PAR_AJOUT_MAX } from '@/domaine/parametres';

import { ecrireJour, ecrirePrix, ecrireSaisie, lireNombre } from '../nombres';
import type { Brouillon } from '../brouillon';
import { LIMITES, lireMesure, lirePrix, vide, type Lecture } from '../pieces/saisie';

/** Forme gardée dans un brouillon : la changer demande d'augmenter `VERSION` dans `brouillon.ts`. */
export const schemaSaisie = z.strictObject({
  nombre: z.int().min(1).max(BATTERIES_PAR_AJOUT_MAX),
  /** Numéro d'une batterie seule, et début de ceux d'une série : passer de l'un à l'autre ne perd rien. */
  numero: z.string(),
  debut: z.string(),
  s: z.string(),
  capacite: z.string(),
  /** `null` : « Je ne sais pas ». */
  chimie: z.enum(CHIMIES_BATTERIE).nullable(),
  nom: z.string(),
  c: z.string(),
  marque: z.string(),
  /** AAAA-MM-JJ, ou vide. */
  achat: z.union([z.literal(''), z.iso.date()]),
  prix: z.string(),
  poids: z.string(),
});
export type Saisie = z.infer<typeof schemaSaisie>;

export function saisieDeDepart(batteries: LectureBatteries): Saisie {
  const debut = debutPropose(toutes(batteries));
  const [numero] = numeroterSerie(debut, 1, numerosDe(batteries));
  return { nombre: 1, numero, debut, s: '', capacite: '', chimie: null, nom: '', c: '', marque: '', achat: '', prix: '', poids: '' };
}

/** Valeurs d'une batterie enregistrée, telles que le pilote les taperait. */
export function saisieDe({ numero, s, capacite_mah, chimie, nom, c, marque, date_achat, prix_centimes, poids_g }: BatterieAvecCycles): Saisie {
  const nombre = (valeur: number | null) => (valeur === null ? '' : ecrireSaisie(valeur));
  return {
    nombre: 1,
    numero,
    debut: '',
    s: nombre(s),
    capacite: nombre(capacite_mah),
    chimie,
    nom: nom ?? '',
    c: nombre(c),
    marque: marque ?? '',
    achat: date_achat ?? '',
    prix: prix_centimes === null ? '' : ecrirePrix(prix_centimes),
    poids: nombre(poids_g),
  };
}

/** Brouillon d'une batterie qui a pu changer depuis (import) : seul ce que le pilote avait touché est gardé. */
export function reprendreSaisie({ saisie, depart }: Brouillon<Saisie>, actuelle: Saisie): Saisie {
  if (!depart) return saisie;
  const touchees = Object.entries(saisie).filter(([champ, valeur]) => valeur !== depart[champ as keyof Saisie]);
  return { ...actuelle, ...Object.fromEntries(touchees) };
}

/** Retirées et illisibles comprises : leur étiquette existe encore. */
const toutes = ({ lignes, illisibles }: LectureBatteries) => [...lignes, ...illisibles.map((b) => ({ ...b, etat: null }))];
const numerosDe = (batteries: LectureBatteries) => toutes(batteries).map(({ numero }) => numero);
export { toutes as toutesLesBatteries };

export type Champ = 'numero' | 's' | 'capacite' | 'nom' | 'c' | 'marque' | 'achat' | 'prix' | 'poids';
type CleErreur =
  | NonNullable<Lecture<number>['erreur']>
  | 'bat.ajout.numero_manquant'
  | 'bat.ajout.entier_invalide'
  | 'bat.ajout.achat_futur';

export interface Controle {
  /** Dans l'ordre de l'écran. */
  erreurs: readonly { champ: Champ; texte: CleErreur }[];
  /** Valeurs acceptées mais peu plausibles : à signaler, sans bloquer. */
  inhabituels: readonly Champ[];
  /** Numéros qui seront créés, exactement. */
  numeros: readonly string[];
  /** À n'enregistrer que sans erreur. */
  modele: ModeleBatterie;
}

function lireEntier(texte: string): { valeur?: number; erreur?: CleErreur } {
  const valeur = lireNombre(texte);
  if (valeur === null || !Number.isInteger(valeur) || valeur <= 0) return { erreur: 'bat.ajout.entier_invalide' };
  return valeur > LIMITES.max ? { erreur: 'perso.valeur.hors_limites' } : { valeur };
}

const texteOuNull = (texte: string) => (vide(texte) ? null : texte.trim());

export function controler(saisie: Saisie, batteries: LectureBatteries, maintenant: Date): Controle {
  const seule = saisie.nombre === 1;
  const s = lireEntier(saisie.s);
  const capacite = lireEntier(saisie.capacite);
  const c = lireMesure(saisie.c, 'perso.valeur.invalide');
  const prix = lirePrix(saisie.prix);
  const poids = lireMesure(saisie.poids, 'perso.poids.invalide');
  const textes: [Champ, CleErreur | undefined][] = [
    ['numero', seule && vide(saisie.numero) ? 'bat.ajout.numero_manquant' : undefined],
    ['s', s.erreur],
    ['capacite', capacite.erreur],
    ['c', c.erreur],
    // Même forme AAAA-MM-JJ : l'ordre du texte est celui du calendrier.
    ['achat', saisie.achat > ecrireJour(maintenant) ? 'bat.ajout.achat_futur' : undefined],
    ['prix', prix.erreur],
    ['poids', poids.erreur],
  ];
  const inhabituels: Champ[] = [];
  if (s.valeur !== undefined && estPeuPlausible('batterie', 's', s.valeur)) inhabituels.push('s');
  if (capacite.valeur !== undefined && estPeuPlausible('batterie', 'capacite_mah', capacite.valeur)) inhabituels.push('capacite');
  return {
    inhabituels,
    erreurs: textes.flatMap(([champ, texte]) => (texte ? [{ champ, texte }] : [])),
    numeros: seule ? [saisie.numero.trim()] : numeroterSerie(saisie.debut, saisie.nombre, numerosDe(batteries)),
    modele: {
      s: s.valeur ?? 0,
      capacite_mah: capacite.valeur ?? 0,
      chimie: saisie.chimie,
      // Le même nom pour toute une série ne distinguerait aucune batterie.
      nom: seule ? texteOuNull(saisie.nom) : null,
      c: c.valeur ?? null,
      marque: texteOuNull(saisie.marque),
      date_achat: saisie.achat || null,
      prix_centimes: prix.valeur ?? null,
      poids_g: poids.valeur ?? null,
    },
  };
}
