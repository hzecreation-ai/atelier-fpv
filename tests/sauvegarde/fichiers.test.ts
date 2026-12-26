/** Export et choix d'un fichier (ticket 031a), avec un faux téléphone en mémoire. */
import { creerDepotsDeTest } from '../baseSqlJs';
import { PHOTO, remplirAtelier } from '../jeux/atelier';

import { creerFichiersSauvegarde, DELAI_EFFACEMENT_MS, type FichiersTelephone } from '@/sauvegarde/fichiers';
import { importerSauvegarde } from '@/sauvegarde/import';

const DEBUT = Date.UTC(2026, 11, 25, 20, 15);
const VERSIONS = { versionAppli: '0.1.0', versionCatalogue: '1' };
const SANS_PHOTO = { ...VERSIONS, photos: new Map<string, string>() };
const octets = (texte: string) => new TextEncoder().encode(texte).length;

/** Téléphone en mémoire ; `disque` survit à un « redémarrage » (nouvelle instance). */
function creerTelephone() {
  const disque = { exports: new Map<string, string>(), copies: new Map<string, string>() };
  const partages: { uri: string; contenu: string }[] = [];
  const telephone: jest.Mocked<FichiersTelephone> = {
    partageDisponible: jest.fn(async () => true),
    ecrireExport: jest.fn(async (dossier, nom, contenu) => {
      disque.exports.set(dossier, contenu);
      return { uri: `${dossier}/${nom}`, taille: octets(contenu) };
    }),
    listerExports: jest.fn(() => [...disque.exports.keys()]),
    existe: jest.fn((uri) => disque.exports.has(uri.split('/')[0])),
    effacerExport: jest.fn((dossier) => void disque.exports.delete(dossier)),
    partager: jest.fn(async (uri) => void partages.push({ uri, contenu: disque.exports.get(uri.split('/')[0])! })),
    choisir: jest.fn(async () => null),
    taille: jest.fn((uri) => octets(disque.copies.get(uri)!)),
    lire: jest.fn(async (uri) => disque.copies.get(uri)!),
    effacerCopie: jest.fn((uri) => void disque.copies.delete(uri)),
    effacerCopiesOubliees: jest.fn(() => disque.copies.clear()),
  };
  /** Le pilote choisira ce fichier. */
  const deposer = (contenu: string) =>
    telephone.choisir.mockImplementationOnce(async () => {
      disque.copies.set('copie', contenu);
      return 'copie';
    });
  return { telephone, disque, partages, deposer };
}

function demarrer(telephone: FichiersTelephone, tailleMax?: number) {
  const horloge = { ms: DEBUT };
  const minuteurs: { action: () => void; echeance: number }[] = [];
  const fichiers = creerFichiersSauvegarde(telephone, {
    maintenant: () => horloge.ms,
    planifier: (action, delai) => void minuteurs.push({ action, echeance: horloge.ms + delai }),
    tailleMax,
  });
  function avancer(ms: number) {
    horloge.ms += ms;
    for (const m of minuteurs.splice(0)) {
      if (m.echeance <= horloge.ms) m.action();
      else minuteurs.push(m);
    }
  }
  return { fichiers, horloge, avancer };
}

type Fichiers = ReturnType<typeof creerFichiersSauvegarde>;

async function preparer(fichiers: Fichiers, ...parametres: Parameters<Fichiers['preparer']>) {
  const resultat = await fichiers.preparer(...parametres);
  if (resultat.etat !== 'pret') throw new Error(resultat.etat);
  return resultat.preparation;
}

async function atelierRempli() {
  const { depots } = await creerDepotsDeTest();
  await remplirAtelier(depots);
  return depots;
}

describe('préparer puis partager', () => {
  it('partage un fichier que `choisir` relit, puis qui s’importe', async () => {
    const depots = await atelierRempli();
    const { telephone, partages, deposer } = creerTelephone();
    const { fichiers } = demarrer(telephone);

    const preparation = await preparer(fichiers, depots, SANS_PHOTO);
    expect(telephone.partager).not.toHaveBeenCalled();
    expect(preparation.exporteLe).toBe(new Date(DEBUT).toISOString());
    expect(preparation.uri).toMatch(/\/atelier-fpv-2026-12-2\d-\d{4}\.atelierfpv\.json$/);
    // Photo non fournie : connue avant le partage.
    expect(preparation.manques).toMatchObject([{ table: 'quads', nom: 'Hibou', champ: 'photo' }]);

    expect(await fichiers.partager(preparation)).toEqual({ etat: 'referme' });
    expect(preparation.taille).toBe(octets(partages[0].contenu));

    deposer(partages[0].contenu);
    const choix = await fichiers.choisir();
    if (choix.etat !== 'lu') throw new Error(choix.etat);
    const { depots: neufs } = await creerDepotsDeTest();
    await importerSauvegarde(neufs, choix.analyse, { cheminsPhotos: new Map(), maintenant: new Date(DEBUT).toISOString() });
    expect((await neufs.sauvegarde.lireTout()).batteries).toEqual((await depots.sauvegarde.lireTout()).batteries);
  });

  it('partager à nouveau reprend le même fichier, et son délai repart', async () => {
    const { telephone, disque, partages } = creerTelephone();
    const { fichiers, avancer } = demarrer(telephone);
    const preparation = await preparer(fichiers, await atelierRempli(), SANS_PHOTO);

    // Non partagé : gardé tant que l'écran est ouvert.
    avancer(DELAI_EFFACEMENT_MS * 2);
    await fichiers.partager(preparation);
    avancer(DELAI_EFFACEMENT_MS - 1);
    await fichiers.partager(preparation);
    expect(partages[1]).toEqual(partages[0]);
    expect(telephone.ecrireExport).toHaveBeenCalledTimes(1);
    avancer(DELAI_EFFACEMENT_MS - 1);
    expect(disque.exports.size).toBe(1);
    avancer(1);
    expect(disque.exports.size).toBe(0);
    expect(await fichiers.partager(preparation)).toEqual({ etat: 'fichier_absent' });
  });

  it('heure reculée d’un jour après un partage : le fichier est gardé un délai entier, pas un jour', async () => {
    const { telephone, disque } = creerTelephone();
    const { fichiers, horloge, avancer } = demarrer(telephone);
    await fichiers.partager(await preparer(fichiers, await atelierRempli(), SANS_PHOTO));
    horloge.ms -= 24 * DELAI_EFFACEMENT_MS;
    fichiers.nettoyer();
    avancer(DELAI_EFFACEMENT_MS - 1);
    expect(disque.exports.size).toBe(1);
    avancer(1);
    expect(disque.exports.size).toBe(0);
  });

  it.each([-1, 1])('taille écrite fausse de %d octet, avec accents, « € » et émoji : échec', async (ecart) => {
    const depots = await atelierRempli();
    await depots.builds.creer({ nom: 'é€\u{1F681}' });
    const { telephone, disque } = creerTelephone();
    const { fichiers } = demarrer(telephone);
    expect((await preparer(fichiers, depots, SANS_PHOTO)).taille).toBeGreaterThan(0);
    telephone.ecrireExport.mockImplementationOnce(async (dossier, nom, contenu) => {
      disque.exports.set(dossier, contenu);
      return { uri: `${dossier}/${nom}`, taille: octets(contenu) + ecart };
    });
    expect(await fichiers.preparer(depots, SANS_PHOTO)).toMatchObject({ etat: 'echec' });
    expect(disque.exports.size).toBe(0);
  });

  it('le délai ne s’écoule pas pendant qu’un partage est ouvert', async () => {
    const { telephone, disque } = creerTelephone();
    const { fichiers, avancer } = demarrer(telephone);
    const preparation = await preparer(fichiers, await atelierRempli(), SANS_PHOTO);
    await fichiers.partager(preparation);
    telephone.partager.mockImplementationOnce(async () => {
      avancer(DELAI_EFFACEMENT_MS * 2);
      fichiers.abandonner(preparation);
      expect(disque.exports.size).toBe(1);
    });
    expect(await fichiers.partager(preparation)).toEqual({ etat: 'referme' });
    avancer(DELAI_EFFACEMENT_MS);
    expect(disque.exports.size).toBe(0);
  });

  it('abandonner : effacé aussitôt s’il n’a pas été partagé, à la fin du délai sinon', async () => {
    const depots = await atelierRempli();
    const { telephone, disque } = creerTelephone();
    const { fichiers, avancer } = demarrer(telephone);
    const jamaisPartage = await preparer(fichiers, depots, SANS_PHOTO);
    fichiers.abandonner(jamaisPartage);
    expect(disque.exports.size).toBe(0);
    expect(await fichiers.partager(jamaisPartage)).toEqual({ etat: 'fichier_absent' });

    const partage = await preparer(fichiers, depots, SANS_PHOTO);
    await fichiers.partager(partage);
    fichiers.abandonner(partage);
    expect(disque.exports.size).toBe(1);
    avancer(DELAI_EFFACEMENT_MS);
    expect(disque.exports.size).toBe(0);
  });

  it('une nouvelle préparation efface celle qui n’a pas été partagée, pas celle qui l’a été', async () => {
    const depots = await atelierRempli();
    const { telephone, disque } = creerTelephone();
    const { fichiers, avancer } = demarrer(telephone);
    const partagee = await preparer(fichiers, depots, SANS_PHOTO);
    await fichiers.partager(partagee);
    avancer(1);
    await preparer(fichiers, depots, SANS_PHOTO);
    avancer(1);
    const derniere = await preparer(fichiers, depots, SANS_PHOTO);
    expect([...disque.exports.keys()]).toEqual([partagee.dossier, derniere.dossier]);
  });

  it('choisir un fichier à importer n’efface pas la préparation en cours', async () => {
    const { telephone } = creerTelephone();
    const { fichiers, avancer } = demarrer(telephone);
    const preparation = await preparer(fichiers, await atelierRempli(), SANS_PHOTO);
    avancer(DELAI_EFFACEMENT_MS);
    await fichiers.choisir();
    expect(await fichiers.partager(preparation)).toEqual({ etat: 'referme' });
  });

  it('panne d’écriture : échec, aucun fichier gardé', async () => {
    const { telephone, disque } = creerTelephone();
    const erreur = new Error('panne');
    telephone.ecrireExport.mockImplementationOnce(async (dossier) => {
      disque.exports.set(dossier, 'début');
      throw erreur;
    });
    const { fichiers } = demarrer(telephone);
    expect(await fichiers.preparer(await atelierRempli(), SANS_PHOTO)).toEqual({ etat: 'echec', erreur });
    expect(disque.exports.size).toBe(0);
  });

  it('panne du partage : on peut réessayer avec le même fichier, ou l’abandonner', async () => {
    const { telephone, disque } = creerTelephone();
    const { fichiers } = demarrer(telephone);
    const preparation = await preparer(fichiers, await atelierRempli(), SANS_PHOTO);
    const erreur = new Error('panne');
    telephone.partager.mockRejectedValueOnce(erreur);
    expect(await fichiers.partager(preparation)).toEqual({ etat: 'echec', erreur });
    expect(disque.exports.size).toBe(1);
    fichiers.abandonner(preparation);
    expect(disque.exports.size).toBe(0);
  });

  it('fichier effacé par le système : à préparer de nouveau', async () => {
    const { telephone, disque } = creerTelephone();
    const { fichiers } = demarrer(telephone);
    const preparation = await preparer(fichiers, await atelierRempli(), SANS_PHOTO);
    disque.exports.clear();
    expect(await fichiers.partager(preparation)).toEqual({ etat: 'fichier_absent' });
    expect(telephone.partager).not.toHaveBeenCalled();
  });

  it('fichier écrit en partie : échec, rien n’est gardé', async () => {
    const { telephone, disque } = creerTelephone();
    telephone.ecrireExport.mockImplementationOnce(async (dossier) => {
      disque.exports.set(dossier, '{');
      return { uri: `${dossier}/x`, taille: 1 };
    });
    const { fichiers } = demarrer(telephone);
    expect(await fichiers.preparer(await atelierRempli(), SANS_PHOTO)).toMatchObject({ etat: 'echec' });
    expect(disque.exports.size).toBe(0);
  });

  it('partage indisponible : rien n’est écrit', async () => {
    const { telephone } = creerTelephone();
    telephone.partageDisponible.mockResolvedValueOnce(false);
    const { fichiers } = demarrer(telephone);
    expect(await fichiers.preparer(await atelierRempli(), SANS_PHOTO)).toEqual({ etat: 'partage_indisponible' });
    expect(telephone.ecrireExport).not.toHaveBeenCalled();
  });

  it('compte la limite en octets : retire la photo plutôt que de produire un fichier impossible à relire', async () => {
    const depots = await atelierRempli();
    await depots.builds.creer({ nom: 'é'.repeat(500) });
    const quad = (await depots.sauvegarde.lireTout()).quads.find(({ nom }) => nom === 'Hibou')!;
    const options = { ...VERSIONS, photos: new Map([[String(quad.id), PHOTO + 'A'.repeat(4000)]]) };
    const { telephone, disque, deposer } = creerTelephone();
    const complete = await preparer(demarrer(telephone).fichiers, depots, options);
    expect(complete.manques).toEqual([]);
    const complet = disque.exports.get(complete.dossier)!;
    // Il manque un octet, alors que la place en caractères est large.
    const limite = octets(complet) - 1;
    expect(limite).toBeGreaterThan(complet.length + 400);
    const { fichiers } = demarrer(telephone, limite);
    const reduite = await preparer(fichiers, depots, options);
    expect(reduite.manques).toMatchObject([{ champ: 'photo' }]);
    expect(telephone.ecrireExport).toHaveBeenCalledTimes(3);
    expect(reduite.taille).toBeLessThanOrEqual(limite);
    deposer(disque.exports.get(reduite.dossier)!);
    expect(await fichiers.choisir()).toMatchObject({ etat: 'lu' });
  });

  it('données trop grosses sans photo : clé du texte à afficher, rien n’est gardé', async () => {
    const { telephone, disque } = creerTelephone();
    const { fichiers } = demarrer(telephone, 100);
    expect(await fichiers.preparer(await atelierRempli(), SANS_PHOTO)).toEqual({
      etat: 'trop_gros',
      cle: 'sauvegarde.export.trop_gros',
    });
    expect(disque.exports.size).toBe(0);
  });
});

describe('choisir', () => {
  it('annulé : résultat normal, rien n’est lu', async () => {
    const { telephone } = creerTelephone();
    expect(await demarrer(telephone).fichiers.choisir()).toEqual({ etat: 'annule' });
    expect(telephone.lire).not.toHaveBeenCalled();
  });

  it('trop gros : refusé sans être lu, copie effacée', async () => {
    const { telephone, disque, deposer } = creerTelephone();
    deposer('é'.repeat(51));
    const { fichiers } = demarrer(telephone, 100);
    expect(await fichiers.choisir()).toEqual({ etat: 'refuse', refus: 'sauvegarde.refus.trop_gros' });
    expect(telephone.lire).not.toHaveBeenCalled();
    expect(disque.copies.size).toBe(0);
  });

  it.each([
    ['', 'sauvegarde.refus.illisible'],
    ['{"format":', 'sauvegarde.refus.illisible'],
    ['{"a":1}', 'sauvegarde.refus.autre_appli'],
  ])('contenu %j : refus %s, copie effacée', async (contenu, refus) => {
    const { telephone, disque, deposer } = creerTelephone();
    deposer(contenu);
    expect(await demarrer(telephone).fichiers.choisir()).toEqual({ etat: 'refuse', refus });
    expect(disque.copies.size).toBe(0);
  });

  it.each(['taille', 'lire'] as const)('panne de « %s » : échec, copie effacée', async (methode) => {
    const { telephone, disque, deposer } = creerTelephone();
    deposer('{}');
    const erreur = new Error('panne');
    telephone[methode].mockImplementationOnce(() => {
      throw erreur;
    });
    expect(await demarrer(telephone).fichiers.choisir()).toEqual({ etat: 'echec', erreur });
    expect(disque.copies.size).toBe(0);
  });

  it('copie interrompue par le téléphone : échec, début de copie effacé', async () => {
    const { telephone, disque } = creerTelephone();
    const erreur = new Error('place insuffisante');
    telephone.choisir.mockImplementationOnce(async () => {
      disque.copies.set('debut', '{');
      throw erreur;
    });
    expect(await demarrer(telephone).fichiers.choisir()).toEqual({ etat: 'echec', erreur });
    expect(disque.copies.size).toBe(0);
  });

  it('un effacement raté ne masque pas le résultat', async () => {
    const { telephone, deposer } = creerTelephone();
    deposer('{}');
    telephone.effacerCopie.mockImplementationOnce(() => {
      throw new Error('verrouillé');
    });
    expect(await demarrer(telephone).fichiers.choisir()).toMatchObject({ etat: 'refuse' });
  });
});

describe('après un arrêt brutal', () => {
  const operations = [
    ['preparer', async (f) => void (await f.preparer(await atelierRempli(), SANS_PHOTO))],
    ['choisir', async (f) => void (await f.choisir())],
    ['nettoyer', async (f) => f.nettoyer()],
  ] as [string, (f: Fichiers) => Promise<void>][];

  it.each(operations)('« %s » efface les restes', async (_, operation) => {
    const { telephone, disque } = creerTelephone();
    const ancien = String(DEBUT - DELAI_EFFACEMENT_MS);
    const futur = String(DEBUT + DELAI_EFFACEMENT_MS + 1);
    for (const dossier of [ancien, futur, 'inconnu']) disque.exports.set(dossier, 'données');
    disque.copies.set('oubliee', 'données');
    await operation(demarrer(telephone).fichiers);
    for (const dossier of [ancien, futur, 'inconnu']) expect(disque.exports.has(dossier)).toBe(false);
    expect(disque.copies.size).toBe(0);
  });

  it('un partage récent n’est pas coupé : il est effacé à la fin de son délai', async () => {
    const { telephone, disque } = creerTelephone();
    disque.exports.set(String(DEBUT - 1000), 'données');
    const { fichiers, avancer } = demarrer(telephone);
    fichiers.nettoyer();
    expect(disque.exports.size).toBe(1);
    avancer(DELAI_EFFACEMENT_MS - 1001);
    expect(disque.exports.size).toBe(1);
    avancer(1);
    expect(disque.exports.size).toBe(0);
  });

  it('heure reculée pendant le redémarrage : un partage récent est gardé, puis effacé', async () => {
    const { telephone, disque } = creerTelephone();
    disque.exports.set(String(DEBUT + 1000), 'données');
    const { fichiers, avancer } = demarrer(telephone);
    fichiers.nettoyer();
    avancer(DELAI_EFFACEMENT_MS + 999);
    expect(disque.exports.size).toBe(1);
    avancer(1);
    expect(disque.exports.size).toBe(0);
  });

  it('un reste impossible à effacer ne bloque ni l’opération ni les autres effacements', async () => {
    const { telephone, disque } = creerTelephone();
    disque.exports.set('bloque', '').set('autre', '');
    telephone.effacerCopiesOubliees.mockImplementationOnce(() => {
      throw new Error('verrouillé');
    });
    telephone.effacerExport.mockImplementationOnce(() => {
      throw new Error('verrouillé');
    });
    expect(await demarrer(telephone).fichiers.choisir()).toEqual({ etat: 'annule' });
    expect([...disque.exports.keys()]).toEqual(['bloque']);
  });
});

it('une seule opération à la fois : la copie en cours de lecture n’est pas effacée', async () => {
  const { telephone, disque, deposer } = creerTelephone();
  deposer('{}');
  let finir!: (texte: string) => void;
  const lecture = new Promise<string>((resolve) => (finir = resolve));
  telephone.lire.mockReturnValueOnce(lecture);
  const { fichiers } = demarrer(telephone);

  const premier = fichiers.choisir();
  await Promise.resolve();
  await Promise.resolve();
  expect(await fichiers.choisir()).toEqual({ etat: 'deja_en_cours' });
  fichiers.nettoyer();
  expect(disque.copies.size).toBe(1);
  finir('{}');
  expect(await premier).toMatchObject({ etat: 'refuse' });
  expect(await fichiers.choisir()).toEqual({ etat: 'annule' });
});
