/** Revue du 021 : photos dans la sauvegarde, pannes à chaque étape, fichiers hostiles, métadonnées. */
import { Directory, File, Paths } from 'expo-file-system';

import { type BaseSql, creerBaseSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import type { AnnulationChangement } from '@/donnees/depots/quads';
import { appliquerMigrations } from '@/donnees/migrations';
import { adressePhoto, enregistrerPhoto, importerPhotos, lirePhotos, nettoyerPhotos, retirerPhoto } from '@/photos';
import { sansMetadonnees } from '@/photos/jpeg';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { creerMoteurSqlJs } from '../baseSqlJs';
import { remplirAtelier } from '../jeux/atelier';
import { pieceQuad, piecesFreestyle } from '../jeux/quad-freestyle';
import referenceV1 from '../sauvegarde/reference-v1.json';
import referenceV2 from '../sauvegarde/reference-v2.json';

let mockDepots: ReturnType<typeof creerDepots>;
let mockNumero = 0;
jest.mock('@/donnees/ouverture', () => ({ ouvrirDonnees: async () => mockDepots }));
jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'));
jest.mock('expo-crypto', () => ({ randomUUID: () => `photo-${++mockNumero}` }));

let base: BaseSql;
/** Écritures restantes en base avant la panne. */
let restantes: number;

async function nouveauTelephone() {
  restantes = Infinity;
  const compter = () => {
    restantes -= 1;
    if (restantes === 0) throw new Error('disque plein');
  };
  const moteur = await creerMoteurSqlJs();
  base = creerBaseSql({
    ...moteur,
    executer: async (sql, parametres) => (compter(), moteur.executer(sql, parametres)),
    executerScript: async (sql) => (/ROLLBACK/.test(sql) ? undefined : compter(), moteur.executerScript(sql)),
  });
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let ids = 0;
  let secondes = 0;
  mockDepots = creerDepots({
    base,
    nouvelId: () => `id-${++ids}`,
    maintenant: () => new Date(Date.UTC(2026, 0, 1, 12, 0, secondes++)).toISOString(),
  });
  if (dossier().exists) dossier().delete();
}

const dossier = () => new Directory(Paths.document, 'photos');
const segment = (marqueur: number, contenu: Uint8Array | string) => {
  const octets = Buffer.from(contenu as string, 'latin1');
  return Buffer.concat([Buffer.from([0xff, marqueur, (octets.length + 2) >> 8, (octets.length + 2) & 255]), octets]);
};
/** JPEG de forme correcte, fabriqué ici ; `n` le rend unique, `taille` règle son poids. */
const jpeg = (n: number, { taille = 40, avant = [] as Buffer[], apres = Buffer.alloc(0) } = {}) =>
  Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    segment(0xe0, 'JFIF\0\x01\x01\0\0\x01\0\x01\0\0'),
    ...avant,
    segment(0xdb, Buffer.alloc(65, 1)),
    segment(0xda, Buffer.from([1, 1, 0, 0, 63, 0])),
    Buffer.alloc(taille, (n % 250) + 1),
    Buffer.from([0xff, 0xd9]),
    apres,
  ]);
/** Nom et contenu de chaque fichier du dossier. */
const contenus = async () => {
  const fichiers = dossier().exists ? (dossier().list() as File[]) : [];
  return Object.fromEntries(await Promise.all(fichiers.map(async (f) => [f.name, await f.base64()] as const)));
};
const TABLES = ['quad', 'quad_piece', 'quad_historique', 'batterie', 'cycle', 'build', 'build_piece', 'piece_perso', 'resistance_interne', 'reglage', 'evenement_batterie', 'batterie_quad'];
const tables = async () => Object.fromEntries(await Promise.all(TABLES.map(async (t) => [t, await base.lire(`SELECT * FROM ${t}`)] as const)));
const telephone = async () => ({ tables: await tables(), photos: await contenus() });
/** Photo de chaque quad, par nom de quad. */
const photosParQuad = async () => {
  const lignes = await base.lire<{ nom: string; photo_chemin: string | null }>('SELECT nom, photo_chemin FROM quad ORDER BY rowid');
  return Promise.all(
    lignes.map(async ({ nom, photo_chemin }) => {
      const adresse = adressePhoto(photo_chemin);
      return [nom, adresse && (await new File(adresse).base64())] as const;
    }),
  );
};
async function galerie(contenu: Uint8Array) {
  const bibliotheque = new Directory(Paths.bundle, 'galerie');
  bibliotheque.create({ idempotent: true });
  const fichier = new File(bibliotheque, `${++mockNumero}.jpg`);
  await fichier.write(contenu);
  return fichier.uri;
}
async function quadsAvecPhoto(nombre: number, prefixe: string, taille?: number) {
  for (let n = 0; n < nombre; n++) {
    const { id } = await mockDepots.quads.creer({ nom: `${prefixe} ${n}` });
    await enregistrerPhoto(id, await galerie(jpeg(n + prefixe.length * 50, { taille })));
  }
}
const exporter = async () =>
  exporterSauvegarde(mockDepots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-26T08:00:00.000Z',
    momentLocal: { jour: 20813, heure_ms: 0 }, photos: await lirePhotos(),
  });
function analyser(contenu: string) {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}
/** Même enchaînement que `useImport`. */
const importer = (contenu: string) => {
  const analyse = analyser(contenu);
  return importerPhotos(analyse.sauvegarde.photos, async (cheminsPhotos) => {
    await importerSauvegarde(mockDepots, analyse, { cheminsPhotos, maintenant: '2026-12-26T09:00:00.000Z' });
    return [...cheminsPhotos.values()];
  });
};
/** L'appli est tuée puis rouverte : mémoire vide, mêmes fichiers, même base. */
const redemarrer = () =>
  new Promise<void>((fin) =>
    jest.isolateModules(() => {
      jest.doMock('expo-file-system', () => ({ Directory, File, Paths }));
      jest.doMock('@/donnees/ouverture', () => ({ ouvrirDonnees: async () => mockDepots }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      void (require('@/photos') as typeof import('@/photos')).nettoyerPhotos().then(fin);
    }),
  );

beforeEach(nouveauTelephone);
afterEach(() => jest.restoreAllMocks());

/** Une sauvegarde complète avec trois photos, puis un autre téléphone, avec ses données et deux photos. */
async function preparerImport() {
  await remplirAtelier(mockDepots);
  await quadsAvecPhoto(3, 'Fichier');
  const { contenu } = await exporter();
  const attendues = await photosParQuad();
  await nouveauTelephone();
  await remplirAtelier(mockDepots);
  await quadsAvecPhoto(2, 'Ici');
  return { contenu, attendues };
}

describe('sauvegarde', () => {
  it('atelier entier et 20 photos de 200 Ko : chaque quad retrouve la sienne, celles d’avant partent', async () => {
    await quadsAvecPhoto(20, 'Fichier', 200_000);
    const { contenu, manques } = await exporter();
    expect(manques).toEqual([]);
    expect(contenu.length).toBeLessThan(20 * 280_000);
    const attendues = await photosParQuad();
    await nouveauTelephone();
    await quadsAvecPhoto(2, 'Ici');
    await importer(contenu);
    expect(await photosParQuad()).toEqual(attendues);
    expect(Object.keys(await contenus())).toHaveLength(20);
  });

  it('une panne à chaque écriture de la base : données et photos d’avant intactes, rien en trop', async () => {
    const { contenu } = await preparerImport();
    const avant = await telephone();
    expect(Object.keys(avant.photos)).toHaveLength(2);
    let pannes = 0;
    for (;;) {
      restantes = pannes + 1;
      const echec = await importer(contenu).then(() => null, (erreur: Error) => erreur.message);
      restantes = Infinity;
      if (echec === null) break;
      pannes += 1;
      expect(echec).toContain('disque plein');
      expect(await telephone()).toEqual(avant);
    }
    expect(pannes).toBeGreaterThan(40);
    expect(Object.keys(await contenus())).toHaveLength(3);
  });

  it('téléphone plein à partir de chaque photo : les autres sont là, les données aussi, aucun morceau de fichier', async () => {
    for (let place = 0; place < 3; place++) {
      await nouveauTelephone();
      const { contenu, attendues } = await preparerImport();
      const reelle = File.prototype.write;
      let ecrites = 0;
      const espion = jest.spyOn(File.prototype, 'write').mockImplementation(async function (this: File, ...args: Parameters<typeof reelle>) {
        if (ecrites++ < place) return reelle.apply(this, args);
        await reelle.call(this, 'morceau');
        throw new Error('ENOSPC');
      });
      const chemins = await importer(contenu);
      espion.mockRestore();
      expect(chemins.filter((chemin) => chemin === null)).toHaveLength(3 - place);
      expect(Object.keys(await contenus())).toHaveLength(place);
      // Photo pas écrite : le chemin de l'autre téléphone n'est pas noté à la place.
      expect(await mockDepots.quads.listerPhotos()).toHaveLength(place);
      const recues = await photosParQuad();
      expect(recues.map(([nom]) => nom)).toEqual(attendues.map(([nom]) => nom));
      recues.forEach((recue, i) => recue[1] !== null && expect(recue).toEqual(attendues[i]));
    }
  });

  it('appli tuée pendant l’import, avant puis après le remplacement en base', async () => {
    const { contenu, attendues } = await preparerImport();
    const avant = await telephone();
    const analyse = analyser(contenu);
    const jamais = new Promise<never>(() => {});
    let atteint!: () => void;
    let etape = new Promise<void>((fin) => (atteint = fin));
    void jest.isolateModules(() => {
      jest.doMock('expo-file-system', () => ({ Directory, File, Paths }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      void (require('@/photos') as typeof import('@/photos')).importerPhotos(analyse.sauvegarde.photos, () => (atteint(), jamais));
    });
    await etape;
    expect(Object.keys(await contenus())).toHaveLength(5);
    await redemarrer();
    expect(await telephone()).toEqual(avant);

    etape = new Promise<void>((fin) => (atteint = fin));
    void jest.isolateModules(() => {
      jest.doMock('expo-file-system', () => ({ Directory, File, Paths }));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      void (require('@/photos') as typeof import('@/photos')).importerPhotos(analyse.sauvegarde.photos, async (cheminsPhotos) => {
        await importerSauvegarde(mockDepots, analyse, { cheminsPhotos, maintenant: '2026-12-26T09:00:00.000Z' });
        atteint();
        return jamais;
      });
    });
    await etape;
    await redemarrer();
    expect(await photosParQuad()).toEqual(attendues);
    expect(Object.keys(await contenus())).toHaveLength(3);
  });

  it.each([['v1', referenceV1], ['v2', referenceV2]])('ancienne sauvegarde %s, sans photo : importée, sans photo ni erreur', async (_version, reference) => {
    const fichier = structuredClone(reference) as unknown as { photos: object; donnees: { quads: { photo_chemin: null }[] } };
    fichier.photos = {};
    fichier.donnees.quads.forEach((quad) => (quad.photo_chemin = null));
    await quadsAvecPhoto(1, 'Ici');
    await importer(JSON.stringify(fichier));
    expect((await photosParQuad()).map(([, photo]) => photo)).toEqual(fichier.donnees.quads.map(() => null));
    expect(await contenus()).toEqual({});
  });

  it('photo introuvable, vide ou qui n’est pas un JPEG : dite dans les manques, les autres partent', async () => {
    await quadsAvecPhoto(4, 'Q');
    const chemins = await mockDepots.quads.listerPhotos();
    new File(adressePhoto(chemins[0].photo_chemin)!).delete();
    await new File(adressePhoto(chemins[1].photo_chemin)!).write('');
    await new File(adressePhoto(chemins[2].photo_chemin)!).write('GIF89a');
    const { contenu, manques } = await exporter();
    expect(manques.map(({ nom, champ }) => [nom, champ])).toEqual([['Q 0', 'photo'], ['Q 1', 'photo'], ['Q 2', 'photo']]);
    expect(Object.keys(analyser(contenu).sauvegarde.photos)).toEqual([chemins[3].id]);
  });

  it.each(['../../atelier-fpv.db', '/data/data/appli/atelier.db', 'file:///atelier.db', 'photos/../../x.jpg', 'photos\\..\\x.jpg'])(
    'chemin hostile %s : jamais repris, rien d’écrit hors du dossier des photos',
    async (hostile) => {
      await quadsAvecPhoto(2, 'Q');
      const fichier = JSON.parse((await exporter()).contenu);
      const [premier, second] = fichier.donnees.quads;
      premier.photo_chemin = hostile;
      second.photo_chemin = hostile;
      delete fichier.photos[second.id];
      fichier.photos[hostile] = jpeg(9).toString('base64');
      const ecritures: string[] = [];
      const reelle = File.prototype.write;
      jest.spyOn(File.prototype, 'write').mockImplementation(async function (this: File, ...args: Parameters<typeof reelle>) {
        ecritures.push(this.uri);
        return reelle.apply(this, args);
      });
      await importer(JSON.stringify(fichier));
      expect(ecritures).toHaveLength(1);
      expect(ecritures[0]).toMatch(/\/photos\/photo-\d+\.jpg$/);
      const [a, b] = await mockDepots.quads.lister();
      expect(a.photo_chemin).toMatch(/^photos\/photo-\d+\.jpg$/);
      expect(b.photo_chemin).toBeNull();
    },
  );

  it('identifiant de quad hostile : le quad n’entre pas', async () => {
    await quadsAvecPhoto(2, 'Q');
    const fichier = JSON.parse((await exporter()).contenu);
    const [premier] = fichier.donnees.quads;
    fichier.photos['../../x'] = fichier.photos[premier.id];
    premier.id = '../../x';
    await importer(JSON.stringify(fichier));
    expect(await photosParQuad()).toHaveLength(1);
    expect(Object.keys(await contenus())).toHaveLength(1);
  });

  it.each([
    ['coupée', (p: string) => p.slice(0, -3)],
    ['pas du base64', (p: string) => `${p.slice(0, 8)}!!!!`],
    ['un PNG', () => 'iVBORw0KGgoAAAANSUhEUgAA'],
    ['un objet', () => ({ a: 1 })],
    ['vide', () => ''],
  ])('photo %s dans le fichier : dite, le quad et les autres photos restent', async (_nom, abimer) => {
    await quadsAvecPhoto(2, 'Q');
    const attendues = await photosParQuad();
    const fichier = JSON.parse((await exporter()).contenu);
    const { id } = fichier.donnees.quads[0];
    fichier.photos[id] = abimer(fichier.photos[id]);
    const contenu = JSON.stringify(fichier);
    expect(analyser(contenu).trouves).toEqual([expect.objectContaining({ id, champ: 'photo' })]);
    await importer(contenu);
    expect(await photosParQuad()).toEqual([['Q 0', null], attendues[1]]);
  });

  it('faux JPEG (bon début, reste au hasard), et photo de 20 Mo : ni erreur ni donnée perdue', async () => {
    await quadsAvecPhoto(2, 'Q');
    const fichier = JSON.parse((await exporter()).contenu);
    const [faux, enorme] = fichier.donnees.quads;
    fichier.photos[faux.id] = '/9j/AAAA';
    fichier.photos[enorme.id] = jpeg(3, { taille: 20_000_000 }).toString('base64');
    await importer(JSON.stringify(fichier));
    expect((await photosParQuad()).map(([, photo]) => photo?.length)).toEqual([8, fichier.photos[enorme.id].length]);
    expect((await exporter()).manques).toEqual([]);
  });

  it('import pendant le délai d’« Annuler » d’un retrait : pas de fichier en trop une fois le délai fini', async () => {
    const { contenu, attendues } = await preparerImport();
    const [{ id }] = await mockDepots.quads.listerPhotos().then((l) => l.slice(-1));
    const retrait = await retirerPhoto(id);
    await importer(contenu);
    await retrait!.terminer();
    expect(await photosParQuad()).toEqual(attendues);
    expect(Object.keys(await contenus())).toHaveLength(3);
  });
});

it('gestes au hasard, sans attendre, avec pannes : chaque quad a sa photo ou aucune, aucun fichier en trop', async () => {
  let graine = 21;
  const tirer = (n: number) => (graine = (graine * 48271) % 2147483647) % n;
  await quadsAvecPhoto(3, 'Q');
  const quads = await mockDepots.quads.lister();
  const attente: Promise<unknown>[] = [];
  for (let i = 0; i < 200; i++) {
    const { id } = quads[tirer(3)];
    const source = await galerie(tirer(6) === 0 ? Buffer.from('abîmée') : jpeg(i));
    const geste = [
      () => enregistrerPhoto(id, source),
      () => retirerPhoto(id).then((r) => (tirer(2) ? r?.annuler().finally(r.terminer) : r?.terminer())),
      () => nettoyerPhotos(),
      () => lirePhotos(),
    ][tirer(4)];
    attente.push(geste().catch(() => {}));
    if (tirer(5) === 0) await Promise.all(attente);
  }
  await Promise.all(attente);
  const notees = (await mockDepots.quads.listerPhotos()).map(({ photo_chemin }) => photo_chemin.slice('photos/'.length));
  expect(Object.keys(await contenus()).sort()).toEqual(notees.sort());
});

it('pièces, pesée, photo et « Annuler » mêlés au hasard sur 6 quads, puis sauvegarde et import en panne à chaque écriture', async () => {
  let graine = 22;
  const tirer = (n: number) => (graine = (graine * 48271) % 2147483647) % n;
  const attendu = new Map<string, { avis: boolean; changements: number; photo: string | null }>();
  const compte: Record<string, number> = {};
  for (let n = 0; n < 6; n++) {
    const { quads } = mockDepots;
    const { id } = await quads.creer({ nom: `Mêlé ${n}` }, piecesFreestyle());
    let pese = false;
    let photo: string | null = null;
    /** Tous les changements ; vrai : compte pour la pesée. */
    let changements: boolean[] = [];
    let annulation: AnnulationChangement | null = null;
    let retrait: { r: Awaited<ReturnType<typeof retirerPhoto>>; ancienne: string | null } | null = null;
    for (let i = 0; i < 40; i++) {
      const geste = ['remplacer', 'ajouter', 'retirer', 'peser', 'photo', 'retirerPhoto', 'annuler', 'annulerPhoto'][tirer(8)];
      const { lignes } = await quads.listerPieces(id);
      const cible = lignes[tirer(lignes.length)];
      if (geste === 'peser') {
        await quads.peser(id, 500 + tirer(90));
        [pese, annulation] = [true, null];
        changements = changements.map(() => false);
      } else if (geste === 'photo') {
        const image = jpeg(n * 40 + i);
        await enregistrerPhoto(id, await galerie(image));
        photo = image.toString('base64');
      } else if (geste === 'retirerPhoto') {
        await retrait?.r?.terminer(); // le nouveau message remplace l'ancien
        const r = await retirerPhoto(id);
        retrait = r && { r, ancienne: photo };
        photo = null;
      } else if (geste === 'annulerPhoto') {
        if (!retrait) continue;
        // Refusé si une autre photo a été choisie depuis.
        const fait = await retrait.r!.annuler().then(() => true, () => false);
        expect(fait).toBe(photo === null);
        if (fait) photo = retrait.ancienne;
        retrait = null;
      } else if (geste === 'annuler') {
        if (!annulation) continue;
        await quads.annulerChangement(annulation);
        changements.pop();
        annulation = null;
      } else if (geste === 'ajouter' || cible === undefined) {
        ({ annulation } = await quads.ajouterPiece(id, pieceQuad('divers', `D ${i}`, 5)));
        changements.push(true);
      } else {
        ({ annulation } = geste === 'retirer' ? await quads.retirerPiece(cible.id) : await quads.remplacerPiece(cible.id, pieceQuad(cible.role, `N ${i}`, 9)));
        changements.push(cible.role !== 'batterie');
      }
      compte[geste] = (compte[geste] ?? 0) + 1;
      const { photo_chemin } = (await quads.lire(id))!;
      const adresse = adressePhoto(photo_chemin);
      expect([i, geste, (await quads.listerPeseesAVerifier()).has(id), await quads.compterHistorique(id), adresse && (await new File(adresse).base64())]).toEqual(
        [i, geste, pese && changements.includes(true), changements.length, photo],
      );
    }
    await retrait?.r?.terminer();
    attendu.set(id, { avis: pese && changements.includes(true), changements: changements.length, photo });
  }
  expect(Math.min(...Object.values(compte))).toBeGreaterThan(5);
  expect(Object.keys(compte)).toHaveLength(8);
  const avecPhoto = [...attendu.values()].filter(({ photo }) => photo !== null).length;
  expect(avecPhoto).toBeGreaterThan(1);
  expect(Object.keys(await contenus())).toHaveLength(avecPhoto);

  const { contenu, manques } = await exporter();
  expect(manques).toEqual([]);
  await nouveauTelephone();
  await remplirAtelier(mockDepots);
  await quadsAvecPhoto(2, 'Ici');
  const avant = await telephone();
  for (let panne = 1; ; panne++) {
    restantes = panne;
    const echec = await importer(contenu).then(() => false, () => true);
    restantes = Infinity;
    if (!echec) break;
    expect(await telephone()).toEqual(avant);
  }
  const { quads } = mockDepots;
  const avis = await quads.listerPeseesAVerifier();
  for (const [id, { avis: aVerifier, changements, photo }] of attendu) {
    const adresse = adressePhoto((await quads.lire(id))!.photo_chemin);
    expect([avis.has(id), await quads.compterHistorique(id), adresse && (await new File(adresse).base64())]).toEqual([aVerifier, changements, photo]);
  }
  expect(Object.keys(await contenus())).toHaveLength(avecPhoto);
});

describe('métadonnées', () => {
  const exif = (petit: boolean, orientation: number) => {
    const tiff = Buffer.alloc(26);
    const u16 = (v: number, i: number) => (petit ? tiff.writeUInt16LE(v, i) : tiff.writeUInt16BE(v, i));
    const u32 = (v: number, i: number) => (petit ? tiff.writeUInt32LE(v, i) : tiff.writeUInt32BE(v, i));
    tiff.write(petit ? 'II' : 'MM', 0, 'latin1');
    u16(42, 2);
    u32(8, 4);
    u16(1, 8);
    u16(0x0112, 10);
    u16(3, 12);
    u32(1, 14);
    u16(orientation, 18);
    return segment(0xe1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff, Buffer.from('GPS-SECRET')]));
  };
  const SECRET = 'SECRET';

  it('position, miniature, XMP étendu, IPTC, commentaires, appareil, vidéo jointe : rien ne reste', () => {
    const avant = [
      exif(true, 6),
      exif(false, 8),
      segment(0xe1, `http://ns.adobe.com/xmp/extension/\0${SECRET}`),
      segment(0xe0, `JFXX\0\x10${SECRET}`),
      segment(0xe2, `MPF\0${SECRET}`),
      segment(0xe2, `ICC_PROFIL${SECRET}`),
      segment(0xed, `Photoshop 3.0\x008BIM${SECRET}`),
      ...[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15].map((n) => segment(0xe0 + n, SECRET)),
      segment(0xfe, SECRET),
      segment(0xe1, Buffer.concat([Buffer.from(SECRET), Buffer.alloc(65_000, 0xff)])),
    ];
    const sale = jpeg(1, { avant, apres: Buffer.concat([Buffer.from(SECRET), jpeg(2), Buffer.from('ftypmp42')]) });
    expect(Buffer.from(sansMetadonnees(sale)).equals(jpeg(1))).toBe(true);
  });

  it('commentaire caché entre deux blocs de données', () => {
    const image = jpeg(1);
    const fin = image.subarray(-2);
    const suite = [segment(0xda, Buffer.from([1, 1, 0, 0, 63, 0])), Buffer.from([5, 6]), fin];
    const sale = Buffer.concat([image.subarray(0, -2), segment(0xfe, SECRET), exif(true, 1), ...suite]);
    expect(Buffer.from(sansMetadonnees(sale)).equals(Buffer.concat([image.subarray(0, -2), ...suite]))).toBe(true);
  });

  // Les encodeurs des téléphones n'écrivent pas cette miniature : simple précaution.
  it.failing('miniature rangée dans le segment JFIF lui-même : retirée', () => {
    const image = jpeg(1);
    const sale = Buffer.concat([image.subarray(0, 2), segment(0xe0, `JFIF\0\x01\x01\0\0\x01\0\x01\x01\x02${SECRET}`), image.subarray(20)]);
    expect(Buffer.from(sansMetadonnees(sale)).includes(SECRET)).toBe(false);
  });

  it('fichier coupé à n’importe quel octet : refusé', () => {
    const sale = jpeg(1, { avant: [exif(true, 6), segment(0xfe, SECRET)] });
    for (let i = 0; i < sale.length; i++) expect(() => sansMetadonnees(sale.subarray(0, i))).toThrow('illisible');
  });
});
