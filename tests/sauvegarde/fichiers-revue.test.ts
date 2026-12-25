/**
 * Revue du 031a : la logique et l'adaptateur Expo ensemble, sur le système de fichiers simulé
 * d'`expo-file-system`. Seuls le partage et le choix de fichier sont remplacés.
 */
import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { creerDepotsDeTest } from '../baseSqlJs';
import { PHOTO, remplirAtelier } from '../jeux/atelier';

import { creerFichiersSauvegarde, DELAI_EFFACEMENT_MS, type FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';
import { importerSauvegarde } from '@/sauvegarde/import';

jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(async () => undefined), isAvailableAsync: jest.fn(async () => true) }));

const DEBUT = Date.UTC(2026, 11, 25, 20, 15);
const VERSIONS = { versionAppli: '0.1.0', versionCatalogue: '1' };
const SANS_PHOTO = { ...VERSIONS, photos: new Map<string, string>() };
const octets = (texte: string) => new TextEncoder().encode(texte).length;
const exportsPresents = () => fichiersExpo.listerExports();

function demarrer(remplace: Partial<FichiersTelephone> = {}, tailleMax?: number) {
  const horloge = { ms: DEBUT };
  const fichiers = creerFichiersSauvegarde(
    { ...fichiersExpo, ...remplace },
    { maintenant: () => horloge.ms, planifier: () => undefined, tailleMax },
  );
  return { fichiers, horloge };
}

async function atelier(nom?: string) {
  const { depots } = await creerDepotsDeTest();
  await remplirAtelier(depots);
  if (nom) await depots.builds.creer({ nom });
  return depots;
}

async function preparer(fichiers: ReturnType<typeof creerFichiersSauvegarde>, ...p: Parameters<typeof fichiers.preparer>) {
  const resultat = await fichiers.preparer(...p);
  if (resultat.etat !== 'pret') throw new Error(resultat.etat);
  return resultat.preparation;
}

/** Le pilote choisira ce contenu : la copie n'existe qu'une fois le choix fait, comme sur Android. */
function deposer(contenu: string) {
  const dossier = new Directory(Paths.cache, 'DocumentPicker');
  const copie = new File(dossier, 'copie.json');
  jest.mocked(getDocumentAsync).mockImplementationOnce(async () => {
    dossier.create({ intermediates: true, idempotent: true });
    await copie.write(contenu);
    return { canceled: false, assets: [{ uri: copie.uri, name: 'copie.json', lastModified: 0 }] };
  });
  return copie;
}

afterEach(() => {
  exportsPresents().forEach(fichiersExpo.effacerExport);
  fichiersExpo.effacerCopiesOubliees();
});

it('aller-retour complet : toutes les tables et la photo, accents et émojis compris', async () => {
  const depots = await atelier('Été à Noël « 5″ » 🚁 \u2028 œ');
  const avant = await depots.sauvegarde.lireTout();
  const quad = avant.quads.find(({ nom }) => nom === 'Hibou')!;
  const { fichiers } = demarrer();
  const preparation = await preparer(fichiers, depots, { ...VERSIONS, photos: new Map([[String(quad.id), PHOTO]]) });
  expect(preparation.manques).toEqual([]);

  let partage = '';
  jest.mocked(shareAsync).mockImplementationOnce(async (uri) => void (partage = await new File(uri).text()));
  await fichiers.partager(preparation);
  expect(octets(partage)).toBe(preparation.taille);

  const copie = deposer(partage);
  const choix = await fichiers.choisir();
  if (choix.etat !== 'lu') throw new Error(choix.etat);
  expect(copie.exists).toBe(false);
  const { depots: neufs } = await creerDepotsDeTest();
  await importerSauvegarde(neufs, choix.analyse, {
    cheminsPhotos: new Map([[String(quad.id), String(quad.photo_chemin)]]),
    maintenant: new Date(DEBUT).toISOString(),
  });
  // L'import note lui-même la date de la sauvegarde relue.
  const { reglages, ...apres } = await neufs.sauvegarde.lireTout();
  const { reglages: reglagesAvant, ...tables } = avant;
  expect(apres).toEqual(tables);
  expect(reglages.filter(({ cle }) => cle !== 'derniere_sauvegarde')).toEqual(reglagesAvant);
});

it('n’efface que ses fichiers : le reste du cache et des documents est intact', async () => {
  const autres = [
    new File(new Directory(Paths.cache, 'autre'), '1.json'),
    new File(new Directory(Paths.cache, 'sauvegarde-export-2'), '1.json'),
    new File(Paths.cache, String(DEBUT)),
    new File(new Directory(Paths.document, 'SQLite'), 'atelier.db'),
  ];
  for (const f of autres) {
    f.parentDirectory.create({ intermediates: true, idempotent: true });
    await f.write('à garder');
  }
  const { fichiers, horloge } = demarrer();
  await fichiers.partager(await preparer(fichiers, await atelier(), SANS_PHOTO));
  deposer('{}');
  expect(await fichiers.choisir()).toMatchObject({ etat: 'refuse' });
  horloge.ms += DELAI_EFFACEMENT_MS;
  fichiers.nettoyer();
  expect(exportsPresents()).toEqual([]);
  for (const f of autres) expect(await f.text()).toBe('à garder');
});

it('abandonner un export laisse celui qui a été partagé', async () => {
  const depots = await atelier();
  const { fichiers, horloge } = demarrer();
  const partagee = await preparer(fichiers, depots, SANS_PHOTO);
  await fichiers.partager(partagee);
  horloge.ms += 1;
  fichiers.abandonner(await preparer(fichiers, depots, SANS_PHOTO));
  expect(exportsPresents()).toEqual([partagee.dossier]);
  expect(new File(partagee.uri).size).toBe(partagee.taille);
});

it('iPhone : la copie du système, hors du dossier de ménage, est effacée après lecture', async () => {
  const copie = new File(new Directory(Paths.cache, 'com.exemple-Inbox'), 'copie.json');
  copie.parentDirectory.create({ intermediates: true, idempotent: true });
  await copie.write('{}');
  jest.mocked(getDocumentAsync).mockResolvedValueOnce({
    canceled: false,
    assets: [{ uri: copie.uri, name: 'copie.json', lastModified: 0 }],
  });
  expect(await demarrer().fichiers.choisir()).toMatchObject({ etat: 'refuse' });
  expect(copie.exists).toBe(false);
});

it('données au-delà de la limite en octets seulement, sans photo : trop gros, rien n’est gardé', async () => {
  const depots = await atelier('é'.repeat(500));
  const { taille, uri } = await preparer(demarrer().fichiers, depots, SANS_PHOTO);
  const caracteres = (await new File(uri).text()).length;
  expect(taille - 1).toBeGreaterThan(caracteres);
  exportsPresents().forEach(fichiersExpo.effacerExport);
  expect(await demarrer({}, taille - 1).fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'trop_gros' });
  expect(exportsPresents()).toEqual([]);
  expect(await demarrer({}, taille).fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'pret' });
});

it('disque plein : échec, début de fichier effacé, un nouvel essai marche', async () => {
  const depots = await atelier();
  const ecrireExport = jest.fn(fichiersExpo.ecrireExport).mockImplementationOnce(async (dossier, nom) => {
    await fichiersExpo.ecrireExport(dossier, nom, '{"format":');
    throw new Error('ENOSPC');
  });
  const { fichiers } = demarrer({ ecrireExport });
  expect(await fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'echec' });
  expect(exportsPresents()).toEqual([]);
  expect(await fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'pret' });
});

it('double appui : un seul fichier préparé, un seul partage ouvert', async () => {
  const depots = await atelier();
  const { fichiers } = demarrer();
  const [un, deux] = await Promise.all([fichiers.preparer(depots, SANS_PHOTO), fichiers.preparer(depots, SANS_PHOTO)]);
  expect(deux).toEqual({ etat: 'deja_en_cours' });
  expect(exportsPresents()).toHaveLength(1);
  if (un.etat !== 'pret') throw new Error(un.etat);
  jest.mocked(shareAsync).mockClear();
  expect(await Promise.all([fichiers.partager(un.preparation), fichiers.partager(un.preparation)])).toEqual([
    { etat: 'referme' },
    { etat: 'deja_en_cours' },
  ]);
  expect(shareAsync).toHaveBeenCalledTimes(1);
});

it('avec le minuteur par défaut (temps simulé), le fichier partagé disparaît au bout d’une heure', async () => {
  const depots = await atelier();
  jest.useFakeTimers({ now: DEBUT });
  try {
    const fichiers = creerFichiersSauvegarde(fichiersExpo);
    await fichiers.partager(await preparer(fichiers, depots, SANS_PHOTO));
    jest.advanceTimersByTime(DELAI_EFFACEMENT_MS - 1);
    expect(exportsPresents()).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(exportsPresents()).toEqual([]);
  } finally {
    jest.useRealTimers();
  }
});

it('un partage qui échoue après un partage réussi garde le fichier pour l’appli qui le lit encore', async () => {
  const { fichiers } = demarrer();
  const preparation = await preparer(fichiers, await atelier(), SANS_PHOTO);
  await fichiers.partager(preparation);
  jest.mocked(shareAsync).mockRejectedValueOnce(new Error('panne'));
  expect(await fichiers.partager(preparation)).toMatchObject({ etat: 'echec' });
  fichiers.abandonner(preparation);
  expect(exportsPresents()).toHaveLength(1);
});

// Revue du 031a, I1. Corrigé : remettre `it`.
it.failing('fichier tronqué avec beaucoup d’accents : jamais « prêt »', async () => {
  const depots = await atelier('é'.repeat(500));
  const { fichiers } = demarrer({
    async ecrireExport(dossier, nom, contenu) {
      // Il manque la fin du fichier ; les accents font que sa taille dépasse encore le nombre de caractères.
      return fichiersExpo.ecrireExport(dossier, nom, contenu.slice(0, -100));
    },
  });
  expect(await fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'echec' });
});

// Revue du 031a, I2. Corrigé : remettre `it`.
it.failing('heure du téléphone recalée d’une seconde : le fichier en cours de lecture n’est pas effacé', async () => {
  const depots = await atelier();
  const { fichiers, horloge } = demarrer();
  await fichiers.partager(await preparer(fichiers, depots, SANS_PHOTO));
  horloge.ms -= 1000;
  await fichiers.preparer(depots, SANS_PHOTO);
  expect(exportsPresents()).toHaveLength(2);
});
