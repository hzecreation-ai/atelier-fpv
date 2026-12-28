/**
 * Import d'une sauvegarde (SAV-2) en deux temps : `analyserSauvegarde` valide et trie tout le fichier
 * sans toucher à la base ; après la confirmation du pilote, `importerSauvegarde` remplace ses données.
 */
import type { Depots } from '@/donnees/depots';
import type { CleReglage } from '@/donnees/depots/reglages';
import type { DonneesPilote } from '@/donnees/depots/sauvegarde';

import { aCleEnDouble, estJsonSain } from './controle';
import {
  estPhotoValide,
  FORMAT,
  type Manque,
  MANQUE_ANONYME,
  type Sauvegarde,
  schemaEnveloppe,
  schemaManque,
  TAILLE_MAX,
  VERSION_FORMAT,
} from './format';
import { type Fichier, MIGRATIONS_FORMAT, migrerFichier } from './migrations';
import { appliquerEtats, chercherCharges, chercherTraces, comparerEtats, type EtatsCompares } from './etats';
import { photoManquante, trier } from './tri';

/** Clé de `fr.json` à afficher quand le fichier n'est pas lisible dans son ensemble. */
export type Refus = `sauvegarde.refus.${'trop_gros' | 'illisible' | 'autre_appli' | 'version_recente'}`;

export interface AnalyseValide {
  valide: true;
  /** Seulement ce qui peut être importé. */
  sauvegarde: Sauvegarde;
  /** Manques que l'export avait notés dans le fichier. */
  dejaNotes: Manque[];
  /** Manques trouvés à la lecture : le fichier a été abîmé depuis. */
  trouves: Manque[];
}
export type Analyse = AnalyseValide | { valide: false; refus: Refus };

const refuser = (refus: Refus): Analyse => ({ valide: false, refus });

function lireJson(texte: string): unknown {
  try {
    return JSON.parse(texte);
  } catch {
    return undefined;
  }
}

/**
 * Lit un fichier en entier. Ne lève pas d'erreur et n'écrit rien, quel que soit le contenu.
 * Les deux listes de manques sont à montrer au pilote **avant** sa confirmation.
 */
export function analyserSauvegarde(
  contenu: string,
  { version = VERSION_FORMAT, migrations = MIGRATIONS_FORMAT } = {},
): Analyse {
  if (contenu.length > TAILLE_MAX) return refuser('sauvegarde.refus.trop_gros');
  // Un passage par un PC peut ajouter une marque d'ordre des octets, que JSON.parse refuse.
  const texte = contenu.startsWith('\uFEFF') ? contenu.slice(1) : contenu;
  const brut = lireJson(texte);
  if (brut === undefined) return refuser('sauvegarde.refus.illisible');
  if (typeof brut !== 'object' || brut === null || (brut as Fichier).format !== FORMAT) {
    return refuser('sauvegarde.refus.autre_appli');
  }
  if (!estJsonSain(brut) || aCleEnDouble(texte)) return refuser('sauvegarde.refus.illisible');

  const { versionFormat } = brut as Fichier;
  if (!Number.isSafeInteger(versionFormat) || (versionFormat as number) < 1) {
    return refuser('sauvegarde.refus.illisible');
  }
  if ((versionFormat as number) > version) return refuser('sauvegarde.refus.version_recente');

  let fichier: Fichier;
  try {
    fichier = migrerFichier(brut as Fichier, versionFormat as number, version, migrations);
  } catch {
    // Une étape de conversion n'a pas trouvé la forme attendue.
    return refuser('sauvegarde.refus.illisible');
  }
  return trierContenu(fichier);
}

const compter = (donnees: Record<string, readonly unknown[]>) =>
  Object.values(donnees).reduce((total, lignes) => total + lignes.length, 0);

function trierContenu(fichier: Fichier): Analyse {
  const enveloppe = schemaEnveloppe.safeParse(fichier);
  if (!enveloppe.success) return refuser('sauvegarde.refus.illisible');
  const { donnees: brutes, photos: photosBrutes, manques: manquesBruts, ...entete } = enveloppe.data;

  const { donnees, manques: trouves } = trier(brutes);
  if (compter(brutes) > 0 && compter(donnees) === 0) return refuser('sauvegarde.refus.illisible');

  // Une photo dont le quad n'est pas dans les données est ignorée.
  const photos: Record<string, string> = {};
  const quads = donnees.quads.map((quad) => {
    const photo = Object.hasOwn(photosBrutes, quad.id) ? photosBrutes[quad.id] : undefined;
    if (estPhotoValide(photo)) {
      photos[quad.id] = photo;
      return quad;
    }
    // L'export vide `photo_chemin` quand il note l'absence d'une photo : ici, elle s'est perdue depuis.
    if (photo !== undefined || quad.photo_chemin !== null) trouves.push(photoManquante(quad));
    return { ...quad, photo_chemin: null };
  });

  const dejaNotes = manquesBruts.map((manque): Manque => {
    const lu = schemaManque.safeParse(manque);
    return lu.success ? lu.data : MANQUE_ANONYME;
  });
  const sauvegarde: Sauvegarde = { ...entete, donnees: { ...donnees, quads }, photos, manques: dejaNotes };
  return { valide: true, sauvegarde, dejaNotes, trouves };
}

const DERNIERE_SAUVEGARDE: CleReglage = 'derniere_sauvegarde';

/**
 * La valeur du fichier est celle de la sauvegarde d'avant. Après l'import, la dernière sauvegarde est
 * ce fichier lui-même. S'il est incomplet, ou si le téléphone en savait plus (`infosGardees`), il n'est pas
 * une copie fidèle du téléphone : le réglage est effacé pour que le pilote en refasse une.
 */
function reglagesImportes({ sauvegarde, dejaNotes, trouves }: AnalyseValide, maintenant: string, infosGardees: boolean) {
  const reglages: DonneesPilote['reglages'] = sauvegarde.donnees.reglages.filter((r) => r.cle !== DERNIERE_SAUVEGARDE);
  if (infosGardees || dejaNotes.length + trouves.length > 0) return reglages;
  const futur = Date.parse(sauvegarde.exporteLe) > Date.parse(maintenant);
  return [...reglages, { cle: DERNIERE_SAUVEGARDE, valeur: futur ? maintenant : sauvegarde.exporteLe }];
}

export interface OptionsImport {
  /**
   * Où l'appelant a rangé chaque photo du fichier, **avant** l'import (une transaction n'attend que
   * la base) ; `null` si l'écriture d'une photo a échoué. Le chemin noté dans le fichier est celui
   * de l'ancien téléphone : il n'est jamais repris.
   */
  cheminsPhotos: ReadonlyMap<string, string | null>;
  /** Date et heure de l'import, ISO 8601 UTC. */
  maintenant: string;
  /**
   * `true` seulement si le pilote a lu que l'appli ne peut pas lire les données de ce téléphone
   * (`sauvegarde.perte.inconnue`) : l'import continue alors même si les états d'ici sont illisibles.
   */
  piloteAvertiBaseIllisible?: boolean;
}

/** Ce qui s'est réellement passé, pour le bilan. `etats` à `null` : états d'ici illisibles, rien n'a pu être comparé. */
export interface ResultatImport {
  etats: EtatsCompares | null;
  /** Un état, une charge ou une trace « gonflée » d'ici a été gardé, et le fichier ne le contient pas : sauvegarde à refaire. */
  infosGardees: boolean;
  /** Gonflées après l'import et restées chargées parce que ce téléphone le savait (BUG-042). Identifiants du fichier. */
  chargesGardees: string[];
}

/**
 * Remplace **toutes** les données du pilote, tout ou rien. À n'appeler qu'après sa confirmation,
 * avec le résultat d'`analyserSauvegarde`. L'état de chaque batterie est le plus prudent des deux, et une
 * batterie gonflée après l'import et chargée ici garde sa marque (`etats.ts`), d'après la base au moment de l'import et non d'après la
 * comparaison montrée avant.
 */
export async function importerSauvegarde(
  depots: Pick<Depots, 'sauvegarde'>,
  analyse: AnalyseValide,
  { cheminsPhotos, maintenant, piloteAvertiBaseIllisible = false }: OptionsImport,
): Promise<ResultatImport> {
  const { donnees, photos } = analyse.sauvegarde;
  const oubliee = Object.keys(photos).find((quadId) => !cheminsPhotos.has(quadId));
  if (oubliee !== undefined) throw new Error(`Photo du fichier non traitée : quad ${oubliee}`);
  const importees: DonneesPilote = {
    ...donnees,
    quads: donnees.quads.map((quad) => ({ ...quad, photo_chemin: cheminsPhotos.get(quad.id) ?? null })),
  };
  let etats: EtatsCompares | null = null;
  let infosGardees = false;
  let chargesGardees: string[] = [];
  await depots.sauvegarde.remplacerTout(
    (enPlace, nouvelId) => {
      etats = enPlace.batteries && comparerEtats(enPlace.batteries, importees.batteries);
      const gardes = etats?.gardes ?? [];
      const traces = chercherTraces(enPlace, importees, gardes, maintenant);
      const charges = chercherCharges(enPlace, importees, maintenant);
      chargesGardees = charges.map(({ id }) => id);
      infosGardees = gardes.length > 0 || charges.length > 0 || traces.some(({ duTelephone }) => duTelephone);
      return {
        ...appliquerEtats(importees, { gardes, traces, charges }, maintenant, nouvelId),
        reglages: reglagesImportes(analyse, maintenant, infosGardees),
      };
    },
    { tolererIllisible: piloteAvertiBaseIllisible },
  );
  return { etats, infosGardees, chargesGardees };
}
