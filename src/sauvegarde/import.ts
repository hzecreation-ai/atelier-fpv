/**
 * Import d'une sauvegarde (SAV-2) en deux temps : `analyserSauvegarde` valide tout le fichier sans
 * toucher à la base ; après la confirmation du pilote, `importerSauvegarde` remplace ses données.
 */
import type { Depots } from '@/donnees/depots';
import { NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';

import { aCleEnDouble, creerControle, estJsonSain } from './controle';
import { FORMAT, schemaEnveloppe, TAILLE_MAX, VERSION_FORMAT, type Sauvegarde } from './format';
import { type Fichier, MIGRATIONS_FORMAT, migrerFichier } from './migrations';

/** Clé de `fr.json` à afficher, avec de quoi situer le problème (jamais le contenu du fichier). */
export type Refus =
  | {
      cle:
        | 'sauvegarde.refus.trop_gros'
        | 'sauvegarde.refus.illisible'
        | 'sauvegarde.refus.autre_appli'
        | 'sauvegarde.refus.version_recente';
    }
  | {
      cle: 'sauvegarde.refus.etat_inconnu' | 'sauvegarde.refus.donnee_invalide';
      /** `ligne` commence à 1. */
      parametres: { table: NomTable; ligne: number; champ: string };
    };

export type Analyse = { valide: true; sauvegarde: Sauvegarde } | { valide: false; refus: Refus };

const refuser = (refus: Refus): Analyse => ({ valide: false, refus });

function lireJson(texte: string): unknown {
  try {
    return JSON.parse(texte);
  } catch {
    return undefined;
  }
}

/** Valide un fichier en entier. Ne lève pas d'erreur et n'écrit rien, quel que soit le contenu. */
export function analyserSauvegarde(
  contenu: string,
  { version = VERSION_FORMAT, migrations = MIGRATIONS_FORMAT } = {},
): Analyse {
  if (contenu.length > TAILLE_MAX) return refuser({ cle: 'sauvegarde.refus.trop_gros' });
  // Un passage par un PC peut ajouter une marque d'ordre des octets, que JSON.parse refuse.
  const texte = contenu.startsWith('\uFEFF') ? contenu.slice(1) : contenu;
  const brut = lireJson(texte);
  if (brut === undefined) return refuser({ cle: 'sauvegarde.refus.illisible' });
  if (typeof brut !== 'object' || brut === null || (brut as Fichier).format !== FORMAT) {
    return refuser({ cle: 'sauvegarde.refus.autre_appli' });
  }
  if (!estJsonSain(brut) || aCleEnDouble(texte)) return refuser({ cle: 'sauvegarde.refus.illisible' });

  const { versionFormat } = brut as Fichier;
  if (!Number.isSafeInteger(versionFormat) || (versionFormat as number) < 1) {
    return refuser({ cle: 'sauvegarde.refus.illisible' });
  }
  if ((versionFormat as number) > version) return refuser({ cle: 'sauvegarde.refus.version_recente' });

  let fichier: Fichier;
  try {
    fichier = migrerFichier(brut as Fichier, versionFormat as number, version, migrations);
  } catch {
    // Une étape de conversion n'a pas trouvé la forme attendue.
    return refuser({ cle: 'sauvegarde.refus.illisible' });
  }
  return controlerContenu(fichier);
}

function controlerContenu(fichier: Fichier): Analyse {
  const enveloppe = schemaEnveloppe.safeParse(fichier);
  if (!enveloppe.success) return refuser({ cle: 'sauvegarde.refus.illisible' });

  const controler = creerControle();
  for (const table of NOMS_TABLES) {
    for (const [index, ligne] of enveloppe.data.donnees[table].entries()) {
      const champ = controler(table, ligne);
      if (champ === null) continue;
      const etat = table === 'batteries' ? champ === 'etat' : table === 'evenementsBatteries' && champ === 'valeur';
      return refuser({
        cle: etat ? 'sauvegarde.refus.etat_inconnu' : 'sauvegarde.refus.donnee_invalide',
        parametres: { table, ligne: index + 1, champ },
      });
    }
  }

  const sauvegarde = enveloppe.data as unknown as Sauvegarde;
  const quads = new Set(sauvegarde.donnees.quads.map((quad) => quad.id));
  if (Object.keys(sauvegarde.photos).some((quadId) => !quads.has(quadId))) {
    return refuser({ cle: 'sauvegarde.refus.illisible' });
  }
  return { valide: true, sauvegarde };
}

/**
 * Remplace **toutes** les données du pilote, tout ou rien. À n'appeler qu'après sa confirmation,
 * avec une sauvegarde rendue par `analyserSauvegarde`.
 *
 * `cheminsPhotos` : où l'appelant a rangé chaque photo du fichier, **avant** cet appel (une
 * transaction n'attend que la base) ; `null` si l'écriture d'une photo a échoué. Le chemin noté
 * dans le fichier est celui de l'ancien téléphone : il n'est jamais repris.
 */
export async function importerSauvegarde(
  depots: Pick<Depots, 'sauvegarde'>,
  { donnees, photos }: Sauvegarde,
  cheminsPhotos: ReadonlyMap<string, string | null>,
): Promise<void> {
  const oubliee = Object.keys(photos).find((quadId) => !cheminsPhotos.has(quadId));
  if (oubliee !== undefined) throw new Error(`Photo du fichier non traitée : quad ${oubliee}`);
  await depots.sauvegarde.remplacerTout({
    ...donnees,
    quads: donnees.quads.map((quad) => ({ ...quad, photo_chemin: cheminsPhotos.get(quad.id) ?? null })),
  });
}
