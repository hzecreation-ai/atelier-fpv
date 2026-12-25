/** Construction du fichier de sauvegarde (SAV-1), sans accès aux fichiers du téléphone. */
import { type DateHeureLocale, MS_PAR_JOUR } from '@/domaine/batteries/fuseau';
import type { Depots } from '@/donnees/depots';

import { estPhotoValide, FORMAT, type Manque, type Sauvegarde, TAILLE_MAX, VERSION_FORMAT } from './format';
import { analyserSauvegarde } from './import';
import { photoManquante, trier } from './tri';

export interface Export {
  nomFichier: string;
  contenu: string;
  /** Aussi notés dans le fichier. L'écran doit les dire : la sauvegarde est incomplète. */
  manques: Manque[];
}

export interface OptionsExport {
  versionAppli: string;
  versionCatalogue: string;
  /** Date et heure ISO 8601 UTC. */
  exporteLe: string;
  /** Le même moment à l'heure du téléphone (`fuseauDuTelephone.versLocal`), pour le nom du fichier. */
  momentLocal: DateHeureLocale;
  /** Photos réduites, en JPEG base64, par identifiant de quad. */
  photos: ReadonlyMap<string, string>;
}

/** Les données dépassent la taille maximale, même sans aucune photo. `cle` : texte à afficher. */
export class ErreurExportTropGros extends Error {
  readonly cle = 'sauvegarde.export.trop_gros';
  constructor() {
    super('Sauvegarde impossible : données au-delà de la taille maximale.');
    this.name = 'ErreurExportTropGros';
  }
}

/** `atelier-fpv-2026-12-25-2115.atelierfpv.json` : l'heure évite de remplacer une sauvegarde du même jour. */
function nommerFichier({ jour, heure_ms }: DateHeureLocale): string {
  const [date, heure] = new Date(jour * MS_PAR_JOUR + heure_ms).toISOString().split('T');
  return `atelier-fpv-${date}-${heure.slice(0, 5).replace(':', '')}.atelierfpv.json`;
}

type Quad = Sauvegarde['donnees']['quads'][number];

/** Quads non archivés d'abord, puis modifiés le plus récemment d'abord. */
const parPriorite = (a: Quad, b: Quad) =>
  a.archive - b.archive || Date.parse(b.modifie_le) - Date.parse(a.modifie_le);

/** Ajoute les photos tant que le fichier tient ; `place` est ce qui reste une fois les données écrites. */
function choisirPhotos(quads: readonly Quad[], photos: ReadonlyMap<string, string>, place: number) {
  const gardees = new Map<string, string>();
  let reste = place;
  for (const quad of [...quads].sort(parPriorite)) {
    const photo = photos.get(quad.id);
    if (!estPhotoValide(photo)) continue;
    // Clé, valeur et ponctuation, plus le chemin rendu au quad ; le manque retiré n'est pas déduit.
    const cout = quad.id.length + photo.length + 6 + JSON.stringify(quad.photo_chemin).length;
    if (cout > reste) continue;
    reste -= cout;
    gardees.set(quad.id, photo);
  }
  return gardees;
}

/**
 * Lit toute la base et rend le contenu du fichier. Les données passent avant les photos.
 * Échoue plutôt que de rendre un fichier que l'import ne relirait pas à l'identique.
 */
export async function exporterSauvegarde(
  depots: Pick<Depots, 'sauvegarde'>,
  { versionAppli, versionCatalogue, exporteLe, momentLocal, photos }: OptionsExport,
  { tailleMax = TAILLE_MAX } = {},
): Promise<Export> {
  const { donnees, manques: manquesDonnees } = trier(await depots.sauvegarde.lireTout());

  function construire(gardees: ReadonlyMap<string, string>): Sauvegarde {
    const absente = (quad: Quad) => !gardees.has(quad.id) && (photos.has(quad.id) || quad.photo_chemin !== null);
    return {
      format: FORMAT,
      versionFormat: VERSION_FORMAT,
      versionAppli,
      versionCatalogue,
      exporteLe,
      manques: [...manquesDonnees, ...donnees.quads.filter(absente).map(photoManquante)],
      donnees: {
        ...donnees,
        quads: donnees.quads.map((quad) => (absente(quad) ? { ...quad, photo_chemin: null } : quad)),
      },
      photos: Object.fromEntries(gardees),
    };
  }

  const sansPhoto = JSON.stringify(construire(new Map())).length;
  if (sansPhoto > tailleMax) throw new ErreurExportTropGros();
  const sauvegarde = construire(choisirPhotos(donnees.quads, photos, tailleMax - sansPhoto));

  const contenu = JSON.stringify(sauvegarde);
  const relecture = analyserSauvegarde(contenu);
  const { manques } = sauvegarde;
  if (
    !relecture.valide ||
    relecture.trouves.length > 0 ||
    JSON.stringify(relecture.dejaNotes) !== JSON.stringify(manques)
  ) {
    throw new Error(`Sauvegarde non relisible : ${relecture.valide ? 'nouveaux manques' : relecture.refus}`);
  }
  return { nomFichier: nommerFichier(momentLocal), contenu, manques };
}
