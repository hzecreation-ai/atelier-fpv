/** Planche de QR codes en PDF : création, partage et impression par le téléphone (modules inclus dans Expo Go, ADR 0002). */
import { Directory, File, Paths } from 'expo-file-system';
import { printAsync, printToFileAsync } from 'expo-print';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

/** A4 en points, l'unité d'expo-print. */
const A4 = { width: 595, height: 842 };
/** Nom vu par le pilote dans la feuille de partage ; un seul fichier, remplacé à chaque nouvelle planche. */
const NOM_PDF = 'atelier-fpv-qr-codes.pdf';

/** Dernière planche créée : la partager puis l'imprimer ne touche pas au fichier déjà partagé. */
let derniere: { html: string; uri: string } | undefined;

/** Crée le PDF dans le cache du téléphone et rend son adresse. Rien n'est envoyé. */
export async function creerPdf(html: string): Promise<string> {
  if (derniere?.html === html && new File(derniere.uri).exists) return derniere.uri;
  // `textZoom` : sur Android, la taille de texte du téléphone agrandirait les numéros et ferait déborder la page.
  const { uri } = await printToFileAsync({ html, ...A4, margins: { top: 0, right: 0, bottom: 0, left: 0 }, textZoom: 100 });
  const dossier = new Directory(Paths.cache, 'planche-qr');
  dossier.create({ intermediates: true, idempotent: true });
  const pdf = new File(dossier, NOM_PDF);
  if (pdf.exists) pdf.delete();
  await new File(uri).move(pdf);
  derniere = { html, uri: pdf.uri };
  return pdf.uri;
}

/** Ouvre la feuille de partage. Refermée sans choisir : ce n'est pas une erreur. */
export async function partagerPdf(uri: string): Promise<void> {
  if (!(await isAvailableAsync())) throw new Error('Partage indisponible sur ce téléphone.');
  await shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

/** iPhone : fenêtre d'impression refermée sans imprimer. Android ne le signale pas. */
const IMPRESSION_ANNULEE = 'ERR_PRINT_INCOMPLETE';

export async function imprimerPdf(uri: string): Promise<void> {
  try {
    await printAsync({ uri });
  } catch (erreur) {
    if ((erreur as { code?: unknown } | null)?.code !== IMPRESSION_ANNULEE) throw erreur;
  }
}
