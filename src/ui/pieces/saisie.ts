/**
 * Formulaire d'une pièce (ticket 014), sans affichage : ce que le pilote tape reste du texte brut, lu et
 * contrôlé ici. Une saisie illisible donne un message, jamais une valeur devinée ni jetée.
 */
import type { ParseKeys } from 'i18next';
import { z } from 'zod';

import { normaliser } from '@/catalogue/chargeur';
import { CATEGORIES, type CategoriePiece, type PieceCatalogue, schemasCaracteristiques } from '@/catalogue/schema';
import { estPeuPlausible } from '@/catalogue/verification';
import { CHIMIES_BATTERIE } from '@/domaine/modele/batterie';
import type { PieceAjoutee, PiecePrete, Pieces, ValeursPilote } from '@/pieces';

import { CARACTERISTIQUES, champsDeSaisie, type Caracteristique } from '../catalogue/caracteristiques';
import { ecrirePrix, ecrireSaisie, lireNombre } from '../nombres';

/** Forme gardée dans un brouillon : la changer demande d'augmenter `VERSION` dans `brouillon.ts`. */
export const schemaSaisie = z.strictObject({
  categorie: z.enum(CATEGORIES).nullable(),
  nom: z.string(),
  marque: z.string(),
  poids: z.string(),
  prix: z.string(),
  /** Rôles intégrés cochés. */
  roles: z.array(z.string()),
  /** Textes de chaque ligne, par libellé : une valeur, deux bornes, des paires d'entraxe, des choix ou `COCHEE`. */
  lignes: z.record(z.string(), z.array(z.string())),
});
export type Saisie = z.infer<typeof schemaSaisie>;

export const SAISIE_VIDE: Saisie = { categorie: null, nom: '', marque: '', poids: '', prix: '', roles: [], lignes: {} };

export const ROLES_INTEGRABLES: Readonly<Partial<Record<CategoriePiece, readonly ('esc' | 'vtx' | 'recepteur' | 'camera')[]>>> = {
  fc: ['esc', 'vtx', 'recepteur'],
  vtx: ['camera'],
};

/**
 * Au-delà, ce n'est plus une pièce de drone : la valeur est refusée, avec son propre texte.
 * En dessous, elle s'afficherait « 0 ».
 */
export const LIMITES = { min: 0.001, max: 1_000_000 } as const;

/** Texte d'une case cochée ; décochée, la ligne n'a pas de texte. */
export const COCHEE = 'true';

type Valeurs = Record<string, unknown>;
type CleErreur = ParseKeys &
  (
    | `perso.${string}.invalide`
    | `perso.${string}.manquant${'' | 'e'}`
    | 'perso.plage.inversee'
    | 'perso.entraxe.incomplet'
    | 'perso.valeur.hors_limites'
  );
export interface Lecture<V> {
  /** Absente si le champ est vide ou en erreur. */
  valeur?: V;
  erreur?: CleErreur;
}

export const vide = (texte = '') => texte.trim() === '';

/** Mesure plus grande que 0 et dans les limites d'enregistrement ; un champ vide n'est pas une erreur. */
export function lireMesure(texte: string, invalide: CleErreur): Lecture<number> {
  if (vide(texte)) return {};
  const valeur = lireNombre(texte);
  if (valeur === null || !(valeur > 0)) return { erreur: invalide };
  return valeur < LIMITES.min || valeur > LIMITES.max ? { erreur: 'perso.valeur.hors_limites' } : { valeur };
}

export function lirePrix(texte: string): Lecture<number> {
  if (vide(texte)) return {};
  const euros = lireNombre(texte);
  if (euros === null) return { erreur: 'perso.prix.invalide' };
  return euros > LIMITES.max ? { erreur: 'perso.valeur.hors_limites' } : { valeur: Math.round(euros * 100) };
}

/** Le schéma du catalogue dit si une valeur seule convient à son champ (entier, forme « 2207 »…). */
function accepte(categorie: CategoriePiece, champ: string, valeur: unknown): boolean {
  const { shape } = schemasCaracteristiques[categorie];
  return (shape as Record<string, z.ZodType>)[champ].safeParse(valeur).success;
}

/** Ce qu'il faut écrire dans la ligne, quand la saisie n'y convient pas. */
function messageInvalide(saisie: Caracteristique['saisie']): CleErreur {
  if ('unite' in saisie && saisie.unite === 'S') return 'perso.elements.invalide';
  if (saisie.type === 'nombre' && saisie.champ === 'pales') return 'perso.pales.invalide';
  return saisie.type === 'texte' ? 'perso.taille.invalide' : 'perso.valeur.invalide';
}

/** Ensembles sans ordre : cocher dans un autre ordre que le catalogue ne corrige rien. */
const sansOrdre = (valeur: unknown) =>
  Array.isArray(valeur) ? JSON.stringify(valeur.map((v) => JSON.stringify(v)).sort()) : JSON.stringify(valeur);

function lireTextes(categorie: CategoriePiece, { saisie }: Caracteristique, textes: readonly string[]): Lecture<Valeurs> {
  const invalide = messageInvalide(saisie);
  const nombre = (champ: string, texte = ''): Lecture<number> => {
    const lu = lireMesure(texte, invalide);
    return lu.valeur !== undefined && !accepte(categorie, champ, lu.valeur) ? { erreur: invalide } : lu;
  };
  switch (saisie.type) {
    case 'nombre': {
      const { valeur, erreur } = nombre(saisie.champ, textes[0]);
      return erreur ? { erreur } : { valeur: { [saisie.champ]: valeur } };
    }
    case 'texte': {
      if (vide(textes[0])) return { valeur: {} };
      const valeur = textes[0].trim().replace(',', '.');
      if (accepte(categorie, saisie.champ, valeur)) return { valeur: { [saisie.champ]: valeur } };
      return { erreur: lireMesure(valeur, invalide).erreur ?? invalide };
    }
    case 'case':
      return { valeur: { [saisie.champ]: textes[0] === COCHEE ? true : undefined } };
    case 'chimie':
      return { valeur: { chimie: CHIMIES_BATTERIE.find((chimie) => chimie === textes[0]) } };
    case 'plage': {
      const min = nombre(saisie.min, textes[0]);
      const max = nombre(saisie.max, textes[1]);
      const erreur = min.erreur ?? max.erreur;
      if (erreur) return { erreur };
      if ((min.valeur ?? 0) > (max.valeur ?? Infinity)) return { erreur: 'perso.plage.inversee' };
      return { valeur: { [saisie.min]: min.valeur, [saisie.max]: max.valeur } };
    }
    case 'entraxes': {
      const paires: [number, number][] = [];
      for (let i = 0; i < textes.length; i += 2) {
        if (vide(textes[i]) && vide(textes[i + 1])) continue;
        const [largeur, longueur] = [textes[i], textes[i + 1] ?? ''].map((texte) => lireMesure(texte, invalide));
        // Un seul côté rempli : l'autre n'est jamais deviné.
        if (largeur.valeur === undefined || longueur.valeur === undefined) {
          return { erreur: largeur.erreur ?? longueur.erreur ?? 'perso.entraxe.incomplet' };
        }
        paires.push([largeur.valeur, longueur.valeur]);
      }
      const { premier, liste } = saisie;
      const suivants = premier ? paires.slice(1) : paires;
      return {
        valeur: { ...(premier && { [premier]: paires[0] }), ...(liste && { [liste]: suivants.length ? suivants : undefined }) },
      };
    }
    case 'choix': {
      const choix = textes.filter((texte) => saisie.options.some(({ valeur }) => valeur === texte));
      return { valeur: { [saisie.champ]: choix.length === 0 ? undefined : saisie.plusieurs ? choix : choix[0] } };
    }
  }
}

/** Textes à mettre dans les champs d'une ligne, d'après les valeurs d'une pièce ; vide si elle n'en a pas. */
export function textesDe({ saisie }: Caracteristique, caracteristiques: object): string[] {
  const valeurs = caracteristiques as Readonly<Valeurs>;
  const texte = (valeur: unknown) => (typeof valeur === 'number' ? ecrireSaisie(valeur) : String(valeur ?? ''));
  const textes = champsDeSaisie(saisie).flatMap((champ) => {
    const valeur = valeurs[champ];
    if (Array.isArray(valeur)) return valeur.flat().map(texte);
    // Une borne absente garde sa place, pour ne pas prendre celle de l'autre.
    return valeur === undefined && saisie.type !== 'plage' ? [] : [texte(valeur)];
  });
  return textes.every(vide) ? [] : textes;
}

/** Lignes de la catégorie ; celles d'un rôle non coché n'existent pas. */
export const lignesDe = ({ categorie, roles }: Pick<Saisie, 'categorie' | 'roles'>): Caracteristique[] =>
  categorie === null ? [] : CARACTERISTIQUES[categorie].filter(({ siIntegre }) => !siIntegre || roles.includes(siIntegre));

export function saisieDe({ piece }: Pick<PiecePrete, 'piece'>): Saisie {
  const { categorie, nom, marque = '', poids_g, prix_centimes, caracteristiques } = piece;
  const roles = 'roles_integres' in caracteristiques ? [...(caracteristiques.roles_integres ?? [])] : [];
  return {
    categorie,
    nom,
    marque,
    poids: poids_g === undefined ? '' : ecrireSaisie(poids_g),
    prix: prix_centimes === undefined ? '' : ecrirePrix(prix_centimes),
    roles,
    lignes: Object.fromEntries(
      lignesDe({ categorie, roles })
        .map((ligne) => [ligne.libelle, textesDe(ligne, caracteristiques)] as const)
        .filter(([, textes]) => textes.length > 0),
    ),
  };
}

/** Une autre catégorie efface les valeurs propres à l'ancienne ; nom, poids, marque et prix restent. */
export const changerCategorie = (saisie: Saisie, categorie: CategoriePiece): Saisie =>
  categorie === saisie.categorie ? saisie : { ...saisie, categorie, roles: [], lignes: {} };

/** Décocher un rôle enlève aussi la ligne qui parle de lui. */
export function changerRole(saisie: Saisie, role: string, coche: boolean): Saisie {
  // Ordre fixe, pour que cocher puis décocher redonne la même saisie.
  const possibles = (saisie.categorie && ROLES_INTEGRABLES[saisie.categorie]) || [];
  const roles = possibles.filter((r) => (r === role ? coche : saisie.roles.includes(r)));
  const gardees = new Set<string>(lignesDe({ ...saisie, roles }).map(({ libelle }) => libelle));
  return { ...saisie, roles, lignes: Object.fromEntries(Object.entries(saisie.lignes).filter(([cle]) => gardees.has(cle))) };
}

export const changerLigne = (saisie: Saisie, cle: string, textes: string[]): Saisie => {
  const { [cle]: _, ...autres } = saisie.lignes;
  return { ...saisie, lignes: textes.every(vide) ? autres : { ...autres, [cle]: textes } };
};

const memes = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Brouillon repris sur une pièce qui a pu changer depuis (mise à jour du catalogue) : seul ce que le pilote
 * avait touché est gardé, le reste prend les valeurs d'aujourd'hui. Sans cela, d'anciennes valeurs du catalogue
 * passeraient pour des corrections. Un brouillon sans valeurs de départ est repris tel quel.
 */
export function reprendreSaisie({ saisie, depart }: { saisie: Saisie; depart?: Saisie }, actuelle: Saisie): Saisie {
  if (!depart) return saisie;
  const choisir = <V,>(tapee: V, avant: V, maintenant: V) => (memes(tapee, avant) ? maintenant : tapee);
  const cles = new Set([...Object.keys(saisie.lignes), ...Object.keys(actuelle.lignes)]);
  const lignes = [...cles].map((cle) => [cle, choisir(saisie.lignes[cle], depart.lignes[cle], actuelle.lignes[cle])] as const);
  return {
    categorie: choisir(saisie.categorie, depart.categorie, actuelle.categorie),
    nom: choisir(saisie.nom, depart.nom, actuelle.nom),
    marque: choisir(saisie.marque, depart.marque, actuelle.marque),
    poids: choisir(saisie.poids, depart.poids, actuelle.poids),
    prix: choisir(saisie.prix, depart.prix, actuelle.prix),
    roles: choisir(saisie.roles, depart.roles, actuelle.roles),
    lignes: Object.fromEntries(lignes.filter(([, textes]) => textes !== undefined)),
  };
}

/** Une ligne lue : ce qu'elle vaut, ce qui ne va pas, et si elle s'écarte du catalogue. */
export interface LigneLue {
  /** Absent si la ligne est en erreur. */
  valeurs?: Valeurs;
  erreur?: CleErreur;
  douteuse: boolean;
  /** Correction seulement : valeur différente de celle du catalogue. Vide n'en est pas une : c'est rétabli. */
  corrigee: boolean;
}

export function lireLigne(saisie: Saisie, ligne: Caracteristique, catalogue?: PieceCatalogue): LigneLue {
  const { categorie } = saisie;
  const textes = saisie.lignes[ligne.libelle] ?? [];
  const origine = catalogue?.caracteristiques as Valeurs | undefined;
  // Une case décochée est une réponse, pas un champ vide : elle corrige le catalogue au lieu de le rétablir.
  if (ligne.saisie.type === 'case' && textes[0] !== COCHEE && origine?.[ligne.saisie.champ] === true) {
    return { valeurs: { [ligne.saisie.champ]: false }, douteuse: false, corrigee: true };
  }
  if (categorie === null || textes.every(vide)) return { valeurs: {}, douteuse: false, corrigee: false };
  const { valeur, erreur } = lireTextes(categorie, ligne, textes);
  if (!valeur) return { erreur, douteuse: false, corrigee: catalogue !== undefined };

  const valeurs = Object.fromEntries(
    Object.entries(valeur)
      .filter(([, v]) => v !== undefined)
      .map(([champ, v]) => [champ, origine && sansOrdre(origine[champ]) === sansOrdre(v) ? origine[champ] : v]),
  );
  return {
    valeurs,
    douteuse: Object.entries(valeurs).some(([champ, v]) => estPeuPlausible(categorie, champ, v)),
    corrigee: origine !== undefined && Object.keys(valeur).some((champ) => sansOrdre(origine[champ]) !== sansOrdre(valeurs[champ])),
  };
}

export interface ErreurChamp {
  /** `categorie`, `nom`, `poids`, `prix` ou libellé d'une ligne. */
  champ: string;
  texte: CleErreur;
}

export interface Controle {
  /** Dans l'ordre de l'écran. */
  erreurs: readonly ErreurChamp[];
  poidsDouteux: boolean;
  /** Valeurs lues, à n'utiliser que sans erreur. */
  poids_g?: number;
  prix_centimes?: number;
  caracteristiques: Valeurs;
}

/** Contrôle toute la saisie. `catalogue` : pièce corrigée ; un champ vide y est alors rétabli, jamais manquant. */
export function controler(saisie: Saisie, catalogue?: PieceCatalogue): Controle {
  const { categorie, nom, roles } = saisie;
  const erreurs: ErreurChamp[] = [];
  const noter = (champ: string, texte?: CleErreur) => {
    if (texte) erreurs.push({ champ, texte });
  };
  const poids = lireMesure(saisie.poids, 'perso.poids.invalide');
  const prix = lirePrix(saisie.prix);
  const lignes = lignesDe(saisie).map((ligne) => ({ cle: ligne.libelle, ...lireLigne(saisie, ligne, catalogue) }));

  if (!catalogue) {
    noter('categorie', categorie === null ? 'perso.categorie.manquante' : undefined);
    noter('nom', vide(nom) ? 'perso.nom.manquant' : undefined);
    if (vide(saisie.poids)) noter('poids', 'perso.poids.manquant');
  }
  noter('poids', poids.erreur);
  if (catalogue) noter('prix', prix.erreur);
  for (const { cle, erreur } of lignes) noter(cle, erreur);
  if (!catalogue) noter('prix', prix.erreur);

  return {
    erreurs,
    poidsDouteux: categorie !== null && poids.valeur !== undefined && estPeuPlausible(categorie, 'poids_g', poids.valeur, roles),
    poids_g: poids.valeur,
    prix_centimes: prix.valeur,
    caracteristiques: Object.assign({}, ...lignes.map(({ valeurs }) => valeurs)) as Valeurs,
  };
}

/** Ce que la pièce contient sans que le formulaire le montre (tableau de poussée…) : à garder tel quel. */
function horsFormulaire({ categorie, caracteristiques }: PiecePrete['piece']): Valeurs {
  const montres = new Set(['roles_integres', ...CARACTERISTIQUES[categorie].flatMap(({ saisie }) => champsDeSaisie(saisie))]);
  return Object.fromEntries(Object.entries(caracteristiques).filter(([champ]) => !montres.has(champ)));
}

/** Pièce à enregistrer, d'après une saisie sans erreur. `modifiee` : pièce d'avant, si elle existe. */
export function pieceAjoutee(saisie: Saisie, controle: Controle, modifiee?: PiecePrete): PieceAjoutee {
  const { categorie, nom, marque, roles } = saisie;
  if (categorie === null || controle.poids_g === undefined) throw new Error('Saisie incomplète');
  return {
    categorie,
    nom: nom.trim(),
    marque: marque.trim() || null,
    poids_g: controle.poids_g,
    prix_centimes: controle.prix_centimes ?? null,
    caracteristiques: {
      ...(modifiee?.piece.categorie === categorie && horsFormulaire(modifiee.piece)),
      ...controle.caracteristiques,
      ...(roles.length > 0 && { roles_integres: roles }),
    },
  };
}

/** Toutes les valeurs voulues pour une pièce du catalogue ; `corrigerPiece` n'en garde que les différences. */
export const valeursCorrigees = (controle: Controle, prete: PiecePrete): ValeursPilote => ({
  poids_g: controle.poids_g ?? null,
  prix_centimes: controle.prix_centimes ?? null,
  caracteristiques: { ...horsFormulaire(prete.piece), ...controle.caracteristiques },
});

/** Une autre pièce ajoutée porte déjà ce nom dans cette catégorie. */
export function nomDejaPris(pieces: Pieces, { categorie, nom }: Saisie, saufId?: string): boolean {
  const cherche = normaliser(nom);
  return pieces
    .mesPieces()
    .some(
      ({ origine, piece }) =>
        origine === 'perso' && piece.id !== saufId && piece.categorie === categorie && normaliser(piece.nom) === cherche,
    );
}
