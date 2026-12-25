/** Construction du fichier de sauvegarde (SAV-1), sans accès aux fichiers du téléphone. */
import type { Depots } from '@/donnees/depots';
import { type LigneBrute, type NomTable, NOMS_TABLES } from '@/donnees/depots/sauvegarde';

import { creerControle, estJsonSain } from './controle';
import { estPhotoValide, FORMAT, type Sauvegarde, SCHEMAS_LIGNES, VERSION_FORMAT } from './format';
import { analyserSauvegarde } from './import';

/** Donnée de la base absente du fichier. L'écran doit le dire : la sauvegarde est incomplète. */
export interface Signalement {
  table: NomTable;
  /** Identifiant de la ligne (clé du réglage, ou `batterie/quad` pour une association). */
  id: string;
  champ: string;
  /** `champ_vide` : la ligne est gardée sans ce champ ; `ligne_ecartee` : elle n'est pas dans le fichier. */
  effet: 'champ_vide' | 'ligne_ecartee';
}

export interface Export {
  nomFichier: string;
  contenu: string;
  signalements: Signalement[];
  /** Quads dont la photo n'est pas dans le fichier, alors qu'ils en ont une. */
  photosAbsentes: string[];
}

export interface OptionsExport {
  versionAppli: string;
  versionCatalogue: string;
  /** Date et heure ISO 8601 UTC. */
  exporteLe: string;
  /** Photos réduites, en JPEG base64, par identifiant de quad. */
  photos: ReadonlyMap<string, string>;
}

function identifier(ligne: LigneBrute): string {
  return String(ligne.id ?? ligne.cle ?? `${ligne.batterie_id}/${ligne.quad_id}`);
}

/** Valeur « donnée manquante » admise pour ce champ, ou `undefined` si la ligne ne peut pas s'en passer. */
function valeurManquante(table: NomTable, champ: string): unknown {
  // Toutes les caractéristiques sont facultatives : la pièce, et ce qui y renvoie, est gardée.
  if (table === 'piecesPerso' && champ === 'caracteristiques') return {};
  const schemas: Record<string, { safeParse(valeur: unknown): { success: boolean } }> = SCHEMAS_LIGNES[table].shape;
  return Object.hasOwn(schemas, champ) && schemas[champ].safeParse(null).success ? null : undefined;
}

/** Garde tout ce qui peut l'être, et note ce qui manque. */
function trier(tout: Record<NomTable, LigneBrute[]>) {
  const controler = creerControle();
  const signalements: Signalement[] = [];

  /** Rend la ligne à écrire, ou `null` si elle doit être écartée. */
  function reparer(table: NomTable, brute: LigneBrute): LigneBrute | null {
    const id = identifier(brute);
    const vides: Signalement[] = [];
    let ligne = brute;
    for (;;) {
      const insalubre = Object.keys(ligne).find((colonne) => !estJsonSain(ligne[colonne], PROFONDEUR_COLONNE));
      const champ = insalubre ?? controler(table, ligne);
      if (champ === null) {
        signalements.push(...vides);
        return ligne;
      }
      const remplacement = valeurManquante(table, champ);
      if (remplacement === undefined || vides.some((vide) => vide.champ === champ)) {
        signalements.push({ table, id, champ, effet: 'ligne_ecartee' });
        return null;
      }
      vides.push({ table, id, champ, effet: 'champ_vide' });
      ligne = { ...ligne, [champ]: remplacement };
    }
  }

  const donnees = {} as Record<NomTable, LigneBrute[]>;
  for (const table of NOMS_TABLES) {
    donnees[table] = tout[table].map((ligne) => reparer(table, ligne)).filter((ligne) => ligne !== null);
  }
  // Chaque ligne a passé le schéma de sa table.
  return { donnees: donnees as unknown as Sauvegarde['donnees'], signalements };
}

/** Niveau d'une colonne dans le fichier : racine, `donnees`, table, ligne. */
const PROFONDEUR_COLONNE = 4;

/**
 * Lit toute la base et rend le contenu du fichier. Échoue plutôt que de rendre un fichier
 * que l'import refuserait (par exemple trop gros).
 */
export async function exporterSauvegarde(
  depots: Pick<Depots, 'sauvegarde'>,
  { versionAppli, versionCatalogue, exporteLe, photos }: OptionsExport,
): Promise<Export> {
  const { donnees, signalements } = trier(await depots.sauvegarde.lireTout());

  const photosGardees: Record<string, string> = {};
  const photosAbsentes: string[] = [];
  for (const quad of donnees.quads) {
    const photo = photos.get(quad.id);
    if (estPhotoValide(photo)) photosGardees[quad.id] = photo;
    else if (photo !== undefined || quad.photo_chemin !== null) photosAbsentes.push(quad.id);
  }

  const sauvegarde: Sauvegarde = {
    format: FORMAT,
    versionFormat: VERSION_FORMAT,
    versionAppli,
    versionCatalogue,
    exporteLe,
    donnees,
    photos: photosGardees,
  };
  const contenu = JSON.stringify(sauvegarde);
  const relecture = analyserSauvegarde(contenu);
  if (!relecture.valide) {
    throw new Error(`Sauvegarde non relisible : ${JSON.stringify(relecture.refus)}`);
  }
  return {
    nomFichier: `atelier-fpv-${exporteLe.slice(0, 10)}.atelierfpv.json`,
    contenu,
    signalements,
    photosAbsentes,
  };
}
