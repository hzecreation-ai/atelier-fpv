/** Import d'une sauvegarde (ticket 031d), dans la vraie appli, sur une vraie base ; choix du fichier simulé. */
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library';
import { BackHandler, Dimensions, Linking } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import { TABLES_PILOTE } from '@/donnees/depots/sauvegarde';
import fr from '@/i18n/fr.json';
import { adressePhoto } from '@/photos';
import { noterImport, replanifierRappels } from '@/rappels';
import * as autorisation from '@/rappels/autorisation';
import * as rappelSauvegarde from '@/rappels/sauvegarde';
import type { FichiersTelephone } from '@/sauvegarde/fichiers';
import { fichiersExpo } from '@/sauvegarde/fichiersExpo';
import { sansLiant } from '@/ui/textes';

import type { Donnees } from '../jeux/sauvegardes';
import { retirerBatterie, vider } from '../jeux/sauvegardes';
import { enEspacesSimples } from '../jeux/textes';
import referenceV1 from '../sauvegarde/reference-v1.json';
import referenceV2 from '../sauvegarde/reference-v2.json';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee } from './lancer-appli';

const mockStockage = new Map<string, string>();
const mockDisque = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
    getAllKeysSync: () => [...mockStockage.keys()],
  },
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'nouvelle' }));
/** Issue de la dernière mise à jour des rappels. */
let mockAJour = true;
jest.mock('@/rappels', () => ({
  suivreOuvertures: () => () => {},
  noterImport: jest.fn(),
  replanifierRappels: jest.fn(),
  rappelsAJour: () => mockAJour,
  suivreMisesAJour: () => () => {},
}));
jest.mock('@/rappels/autorisation', () => ({ lireAutorisation: jest.fn(), demanderAutorisation: jest.fn() }));
jest.mock('@/sauvegarde/fichiersExpo', () => {
  const { creerFichiersSauvegarde } = jest.requireActual('@/sauvegarde/fichiers');
  const mockTelephone = {
    partageDisponible: async () => true,
    ecrireExport: async (dossier: string, nom: string, contenu: string) => {
      mockDisque.set(dossier, contenu);
      return { uri: `${dossier}/${nom}`, taille: new TextEncoder().encode(contenu).length };
    },
    existe: (uri: string) => mockDisque.has(uri.split('/')[0]),
    listerExports: () => [...mockDisque.keys()],
    effacerExport: (dossier: string) => void mockDisque.delete(dossier),
    partager: jest.fn(),
    choisir: jest.fn(),
    taille: jest.fn(),
    lire: jest.fn(),
    effacerCopie: () => {},
    effacerCopiesOubliees: () => {},
  };
  return { fichiersExpo: mockTelephone, fichiersSauvegarde: creerFichiersSauvegarde(mockTelephone, { planifier: () => {} }) };
});
const telephone = fichiersExpo as jest.Mocked<FichiersTelephone>;
const permission = jest.mocked(autorisation);

const { sauvegarde: textes, commun, bat } = fr;
const { import: imp, perte, apres, manque, refus, export: exp } = textes;
const ADRESSE = '/plus/sauvegarde';
const BROUILLON = 'brouillon.piece.ajout';
const [B] = referenceV1.donnees.batteries;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (name: string) => screen.findByRole('button', { name });
const appuyer = async (name: string) => fireEvent.press(await bouton(name));
/** Deux appuis avant tout nouvel affichage, comme deux doigts pressés. */
const appuyerDeuxFois = (element: Awaited<ReturnType<typeof bouton>>) =>
  act(async () => {
    const evenement = { persist() {}, nativeEvent: {} };
    element.props.onClick(evenement);
    element.props.onClick(evenement);
  });
const titre = (name: string) => screen.findByRole('header', { name });
const remplir = (texte: string, valeurs: Record<string, string>) =>
  Object.entries(valeurs).reduce((t, [cle, valeur]) => t.replaceAll(`{{${cle}}}`, valeur), texte);
const contenuBase = () => vider(donnees.base);

/** Le prochain fichier choisi : la sauvegarde de référence, modifiée, ou un texte tel quel. */
function choisira(modifier: string | ((d: Donnees, fichier: Record<string, unknown>) => void) = () => {}) {
  let contenu = modifier;
  if (typeof contenu !== 'string') {
    const fichier = structuredClone(referenceV1) as unknown as Record<string, unknown> & { donnees: Donnees };
    fichier.photos = {};
    fichier.donnees.quads.forEach((quad) => (quad.photo_chemin = null));
    (modifier as (d: Donnees, f: Record<string, unknown>) => void)(fichier.donnees, fichier);
    contenu = JSON.stringify(fichier);
  }
  telephone.choisir.mockResolvedValue('copie');
  telephone.taille.mockReturnValue(contenu.length);
  telephone.lire.mockResolvedValue(contenu);
}
/** Ouvre l'écran, choisit le fichier et attend la page suivante. */
async function choisirFichier(titrePage = imp.titre) {
  await ouvrirEcran(ADRESSE);
  await appuyer(imp.choisir);
  await titre(titrePage);
}
const avecEtat = (etat: EtatBatterie, modifier: (d: Donnees) => void = () => {}) => (d: Donnees) => {
  d.batteries[0].etat = etat;
  modifier(d);
};
/** Met la sauvegarde de référence sur le téléphone, par un vrai import, puis change ce qu'on veut en base. */
async function telephoneRempli(...sql: string[]) {
  choisira();
  await choisirFichier();
  await appuyer(imp.bouton);
  await titre(apres.titre);
  await screen.unmount();
  await donnees.base.executerScript(['PRAGMA ignore_check_constraints = ON', ...sql, 'PRAGMA ignore_check_constraints = OFF'].join(';'));
  jest.mocked(replanifierRappels).mockClear();
  jest.mocked(noterImport).mockClear();
}
const mettreEtat = (etat: string) => `UPDATE batterie SET etat = '${etat}' WHERE id = '${B.id}'`;
const etatEnBase = async () => (await contenuBase()).batteries.find(({ id }) => id === B.id)?.etat;

const retours = new Set<Parameters<typeof BackHandler.addEventListener>[1]>();

prechargerAppli(ADRESSE);
beforeEach(async () => {
  mockStockage.clear();
  mockDisque.clear();
  mockAJour = true;
  jest.mocked(noterImport).mockReset();
  jest.mocked(replanifierRappels).mockReset().mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  permission.lireAutorisation.mockReset().mockResolvedValue('accordee');
  permission.demanderAutorisation.mockReset();
  telephone.partager.mockReset().mockResolvedValue(undefined);
  telephone.choisir.mockReset();
  telephone.lire.mockReset();
  donnees = await nouvelleBase();
  retours.clear();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, action) => {
    retours.add(action);
    return { remove: () => void retours.delete(action) };
  });
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('choix du fichier', () => {
  it('téléphone neuf : l’import est possible', async () => {
    await ouvrirEcran(ADRESSE);
    expect(await titre(imp.section)).toBeTruthy();
    expect(screen.getByRole('button', { name: exp.bouton })).toBeDisabled();
    expect(screen.getByRole('button', { name: imp.choisir })).toBeEnabled();
    expect(telephone.choisir).not.toHaveBeenCalled();
  });

  it('annulé : retour sans message', async () => {
    telephone.choisir.mockResolvedValue(null);
    await ouvrirEcran(ADRESSE);
    await appuyer(imp.choisir);
    expect(await bouton(imp.choisir)).toBeEnabled();
    expect(screen.getByRole('header', { name: textes.titre })).toBeTruthy();
    expect(screen.queryByText(textes.deja_en_cours)).toBeNull();
  });

  it.each<[string, string, () => void]>([
    ['abîmé', refus.illisible, () => choisira(JSON.stringify(referenceV1).slice(0, -20))],
    ['vide de tout texte', refus.illisible, () => choisira('')],
    ['d’une autre appli', refus.autre_appli, () => choisira('{"a":1}')],
    ['d’une version plus récente', refus.version_recente, () => choisira((_, f) => void (f.versionFormat = 99))],
    ['trop gros', refus.trop_gros, () => {
      choisira();
      telephone.taille.mockReturnValue(50_000_001);
    }],
    ['impossible à ouvrir', imp.lecture_impossible, () => {
      choisira();
      telephone.lire.mockRejectedValue(new Error('EACCES /data/user/0'));
    }],
  ])('fichier %s : texte exact, base inchangée', async (_, texte, preparer) => {
    await telephoneRempli();
    const avant = await contenuBase();
    preparer();
    await choisirFichier(imp.refus_titre);
    expect(screen.getByText(texte)).toBeTruthy();
    expect(screen.queryByText(/EACCES/)).toBeNull();
    expect(screen.queryByRole('button', { name: imp.bouton })).toBeNull();
    expect(await contenuBase()).toEqual(avant);
    // Trop gros : jamais lu.
    if (texte === refus.trop_gros) expect(telephone.lire).toHaveBeenCalledTimes(1);
  });

  it('refusé, puis un bon fichier : la confirmation s’ouvre ; annulé, l’écran Sauvegarde', async () => {
    choisira('{}');
    await choisirFichier(imp.refus_titre);
    choisira();
    await appuyer(imp.autre_fichier);
    expect(await titre(imp.titre)).toBeTruthy();
    await screen.unmount();

    choisira('{}');
    await choisirFichier(imp.refus_titre);
    telephone.choisir.mockResolvedValue(null);
    await appuyer(imp.autre_fichier);
    expect(await titre(textes.titre)).toBeTruthy();
  });

  it('double appui : un seul choix ; écran quitté pendant la lecture : rien ne s’ouvre', async () => {
    choisira();
    let finir!: (uri: string) => void;
    telephone.choisir.mockReturnValue(new Promise((resolve) => (finir = resolve)));
    await ouvrirEcran(ADRESSE);
    const choisir = await bouton(imp.choisir);
    await appuyerDeuxFois(choisir);
    expect(await bouton(imp.lecture)).toBeDisabled();
    expect(telephone.choisir).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('tab', { name: 'Builds' }));
    await act(async () => finir('copie'));
    await waitFor(() => expect(telephone.lire).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.queryByText(imp.titre)).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: 'Plus' }));
    expect(await bouton(imp.choisir)).toBeEnabled();
  });

  it('adresse de la page d’import sans fichier : écran Sauvegarde', async () => {
    await ouvrirEcran('/sauvegarde/importer');
    expect(await titre(textes.titre)).toBeTruthy();
  });

  it('sauvegarde cachée de nouveau : la page d’import n’existe pas', async () => {
    simulerVersionDiffusee('batteries');
    await ouvrirEcran('/sauvegarde/importer');
    expect(screen.queryByText(imp.titre)).toBeNull();
    expect(screen.queryByText(imp.choisir)).toBeNull();
  });
});

describe('confirmation', () => {
  it('téléphone vide : date, nombres après tri, rien à perdre, un seul bouton', async () => {
    choisira();
    await choisirFichier();
    expect(screen.getByText(/^Sauvegarde du 25\s+décembre\s+2026 à \d{1,2}\sh\s\d{2}$/)).toBeTruthy();
    expect(screen.getByLabelText('Batteries : 0 sur ce téléphone, 2 dans le fichier')).toBeTruthy();
    expect(screen.getByLabelText('Cycles : 0 sur ce téléphone, 1 dans le fichier')).toBeTruthy();
    expect(screen.getByText(perte.telephone_vide)).toBeTruthy();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
    expect(await contenuBase()).toMatchObject({ batteries: [], quads: [] });
    expect(replanifierRappels).not.toHaveBeenCalled();
  });

  it('même contenu des deux côtés : « Rien », sans proposer de sauvegarde', async () => {
    await telephoneRempli();
    choisira();
    await choisirFichier();
    expect(screen.getByText(perte.rien)).toBeTruthy();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
  });

  it('pertes nommées, dans l’ordre, juste avant les boutons ; « Fermer » ne change rien', async () => {
    await telephoneRempli(mettreEtat('gonflee'), "UPDATE batterie SET numero = 'B-12' WHERE id = 'id-16'");
    mockStockage.set(BROUILLON, 'x');
    const avant = await contenuBase();
    choisira((d) => {
      d.batteries.forEach(({ id }) => retirerBatterie(d, String(id)));
      d.builds = d.builds.filter(({ id }) => id !== 'id-3');
      d.buildPieces = d.buildPieces.filter(({ build_id }) => build_id !== 'id-3');
      d.quads.forEach((quad) => (quad.build_origine_id = null));
    });
    await choisirFichier();
    // Le début des deux lignes à risque est un texte à part, en gras.
    for (const nom of ['B-001', 'B-12']) expect(screen.getByText(remplir(perte.batterie_gonflee, { nom }))).toBeTruthy();
    const attendus = [
      'Batterie B-001',
      'Batterie B-12',
      remplir(perte.builds_one, { noms: 'Hibou' }),
      perte.brouillon_one,
      perte.autres,
    ];
    const affiches = screen.getAllByText(/./).map((e) => textePlein(e));
    const positions = attendus.map((texte) => affiches.indexOf(texte));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(affiches.indexOf(imp.sauver_avant)).toBeGreaterThan(positions.at(-1)!);
    expect(affiches.indexOf(imp.bouton)).toBeGreaterThan(affiches.indexOf(imp.sauver_avant));

    await appuyer(commun.fermer);
    await titre(textes.titre);
    expect(await contenuBase()).toEqual(avant);
    expect(mockStockage.has(BROUILLON)).toBe(true);
    expect(replanifierRappels).not.toHaveBeenCalled();
  });

  it('cycles notés ici depuis la sauvegarde, sur une batterie gardée : leur nombre est annoncé, sans les annulés', async () => {
    const noter = (id: string, annule = 0) =>
      `INSERT INTO cycle (id, batterie_id, date, annule) VALUES ('${id}', '${B.id}', '2026-12-25T10:00:00.000Z', ${annule})`;
    await telephoneRempli(noter('n1'), noter('n2'), noter('n3', 1));
    choisira();
    await choisirFichier();
    expect(screen.getByText('2 cycles notés sur les batteries que tu gardes')).toBeTruthy();
    expect(await bouton(imp.sauver_avant)).toBeTruthy();
  });

  it('plus de 10 noms sur une ligne : « et n autres », puis « Tout voir » ; les gonflées toutes visibles', async () => {
    for (let n = 1; n <= 12; n++) {
      const { id } = await donnees.depots.batteries.creer({ numero: `G-${n}`, code: `ABCDEFG${'23456789ABCD'[n - 1]}`, s: 6, capacite_mah: 1300 });
      await donnees.depots.batteries.changerEtat(id, 'gonflee');
      await donnees.depots.quads.creer({ nom: `Q-${n}` });
    }
    // Les identifiants du fichier ressemblent à ceux de cette base : rien de commun ici.
    choisira((d, f) => void (f.donnees = Object.fromEntries(Object.keys(d).map((table) => [table, []]))));
    await choisirFichier();
    expect(screen.getAllByText(/, gonflée, avec son historique/).filter((e) => textePlein(e).startsWith('Batterie G-'))).toHaveLength(12);
    const noms = (n: number) => Array.from({ length: n }, (_, i) => `Q-${i + 1}`).join(', ');
    expect(screen.getByText(remplir(perte.quads_other, { noms: `${noms(10)} et 2 autres` }))).toBeTruthy();
    await appuyer(manque.tout_voir);
    expect(screen.getByText(remplir(perte.quads_other, { noms: noms(12) }))).toBeTruthy();
    expect(screen.queryByRole('button', { name: manque.tout_voir })).toBeNull();
  });

  it('seule une saisie en cours est perdue : annoncée, sans proposer une sauvegarde qui ne la contient pas', async () => {
    mockStockage.set(BROUILLON, 'x');
    choisira();
    await choisirFichier();
    expect(screen.getByText(perte.brouillon_one)).toBeTruthy();
    expect(screen.queryByText(perte.telephone_vide)).toBeNull();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
  });

  it.each<[string, string[], string[]]>([
    ['une batterie', ['batterie.ajout'], ['Ta saisie de batterie en cours']],
    ['deux batteries', ['batterie.ajout', 'batterie.id-16'], ['Tes 2 saisies de batterie en cours']],
    ['une de chaque', ['piece.ajout', 'batterie.ajout'], ['Ta saisie de batterie en cours', 'Ta saisie de pièce en cours']],
    ['deux pièces', ['piece.ajout', 'piece.x'], ['Tes 2 saisies de pièce en cours']],
  ])('saisies perdues, %s : textes exacts, batterie puis pièce, « Importer » seul ; « Fermer » les garde', async (_, cles, attendus) => {
    cles.forEach((cle) => mockStockage.set(`brouillon.${cle}`, 'x'));
    choisira();
    await choisirFichier();
    expect(screen.getAllByText(/en cours$/).map((e) => enEspacesSimples(textePlein(e)))).toEqual(attendus);
    for (const texte of [perte.rien, perte.telephone_vide]) expect(screen.queryByText(texte)).toBeNull();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
    await appuyer(commun.fermer);
    await titre(textes.titre);
    expect([...mockStockage.keys()].filter((cle) => cle.startsWith('brouillon.'))).toHaveLength(cles.length);
  });

  it('fichier sans aucune donnée, et daté du futur : dit avant le tableau', async () => {
    await telephoneRempli();
    choisira((d, f) => {
      Object.keys(d).forEach((table) => (d[table as keyof Donnees] = []));
      f.exporteLe = '2999-05-01T12:00:00.000Z';
    });
    await choisirFichier();
    expect(screen.getByText(imp.fichier_vide)).toBeTruthy();
    expect(screen.getByText(imp.date_a_verifier)).toBeTruthy();
    expect(screen.getByText(/^Sauvegarde du 1er\s+mai\s+2999 à /)).toBeTruthy();
    expect(screen.getByText(remplir(perte.batteries_one, { noms: 'B-001' }))).toBeTruthy();
    expect(screen.getByRole('button', { name: imp.sauver_avant })).toBeTruthy();
  });

  it('base illisible : l’avertissement remplace la liste, aucun zéro inventé, un seul bouton', async () => {
    mettreEnPanne();
    choisira();
    await choisirFichier();
    expect(screen.getByText(perte.inconnue)).toBeTruthy();
    expect(screen.getByLabelText('Batteries : Donnée manquante sur ce téléphone, 2 dans le fichier')).toBeTruthy();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
    // Toujours illisible à l'import : échec, puis réussite sans rien pouvoir comparer.
    await appuyer(imp.bouton);
    expect(await titre(imp.echec_titre)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await titre(apres.titre)).toBeTruthy();
  });

  it('contenu toujours illisible : le pilote averti peut importer ; pas averti, rien n’est remplacé', async () => {
    choisira();
    await choisirFichier();
    // Plus aucune lecture ne marche, ni avant ni pendant le remplacement ; l'écriture, si.
    const panne = async () => Promise.reject(new Error('abîmée'));
    const transaction = donnees.base.transaction.bind(donnees.base);
    jest.spyOn(donnees.base, 'transaction').mockImplementation((action) => transaction((tx) => action({ ...tx, lire: panne })));
    jest.spyOn(donnees.depots.sauvegarde, 'lireTout').mockImplementation(panne);
    await appuyer(imp.bouton);
    expect(await titre(imp.echec_titre)).toBeTruthy();
    expect((await contenuBase()).batteries).toEqual([]);
    await screen.unmount();

    await choisirFichier();
    expect(screen.getByText(perte.inconnue)).toBeTruthy();
    await appuyer(imp.bouton);
    expect(await titre(apres.titre)).toBeTruthy();
    expect((await contenuBase()).batteries).toHaveLength(2);
  });

  it('police agrandie : chaque nombre dit d’où il vient', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    choisira();
    await choisirFichier();
    const ligne = within(screen.getByLabelText('Batteries : 0 sur ce téléphone, 2 dans le fichier'));
    expect(ligne.getByText('Ce téléphone : 0')).toBeTruthy();
    expect(ligne.getByText('Ce fichier : 2')).toBeTruthy();
  });

  it('nom piégé dans le fichier : montré comme un simple texte, sur une ligne, 100 caractères au plus', async () => {
    const nom = `$t(commun.fermer) {{nom}}\n\u202EImport ${'x'.repeat(500)}`;
    choisira((d) => {
      d.quads[0].nom = nom;
      d.quads[0].photo_chemin = 'photos/a.jpg';
    });
    await choisirFichier();
    const ligne = enEspacesSimples(textePlein(screen.getByText(/: la photo\.$/)));
    expect(ligne).toMatch(/^Quad \$t\(commun\.fermer\) \{\{nom\}\} Import x+ : la photo\.$/);
    expect(ligne.length).toBeLessThan(130);
  });
});

describe('photos perdues (053)', () => {
  const AUTRE_PHOTO = '/9j/4AAQSkZJRgABAQAAAQABAAA=';
  const [PHOTO] = Object.values(referenceV1.photos);
  /** Comme `enregistrerPhoto` : le fichier, son chemin en base et la date du quad. */
  async function poserPhoto(id: string, contenu = AUTRE_PHOTO) {
    const dossier = new Directory(Paths.document, 'photos');
    dossier.create({ intermediates: true, idempotent: true });
    await new File(dossier, `${id}.jpg`).write(contenu, { encoding: 'base64' });
    await donnees.base.executerScript(
      `UPDATE quad SET photo_chemin = 'photos/${id}.jpg', modifie_le = '2026-12-26T09:00:00.000Z' WHERE id = '${id}'`,
    );
  }
  const avecPhoto = (d: Donnees, f: Record<string, unknown>) => {
    d.quads[0].photo_chemin = 'photos/a.jpg';
    f.photos = referenceV1.photos;
  };
  const lignePhoto = () => screen.queryByText(/^(La photo actuelle|Les photos actuelles) /);

  it.each([['ajoutée', undefined], ['remplacée', avecPhoto]])('%s : son quad est nommé, en avertissement, et la sauvegarde est proposée', async (_, fichier) => {
    await telephoneRempli();
    await poserPhoto('id-9');
    choisira(fichier);
    await choisirFichier();
    expect(screen.getByText('La photo actuelle du quad Hibou')).toBeTruthy();
    // Le texte d'aide n'existe que dans le bloc en avertissement.
    expect(screen.getByText(perte.aide)).toBeTruthy();
    for (const texte of [perte.autres, perte.rien, perte.telephone_vide]) expect(screen.queryByText(texte)).toBeNull();
    expect(await bouton(imp.sauver_avant)).toBeEnabled();
  });

  it('même photo des deux côtés : « Rien »', async () => {
    await telephoneRempli();
    await poserPhoto('id-9', PHOTO);
    await donnees.base.executerScript(`UPDATE quad SET modifie_le = '${referenceV1.donnees.quads[0].modifie_le}' WHERE id = 'id-9'`);
    choisira(avecPhoto);
    await choisirFichier();
    expect(screen.getByText(perte.rien)).toBeTruthy();
    expect(lignePhoto()).toBeNull();
  });

  it('avec toutes les autres pertes : après les quads, avant les builds ; « D’autres changements » en dernier', async () => {
    await telephoneRempli(
      "UPDATE quad SET notes = 'Neuve' WHERE id = 'id-9'",
      `INSERT INTO cycle (id, batterie_id, date, annule) VALUES ('n1', 'id-17', '2026-12-25T10:00:00.000Z', 0)`,
      "INSERT INTO quad (id, nom, cree_le, modifie_le, archive) VALUES ('q-neuf', 'Vapor', '2026-12-26', '2026-12-26', 0)",
    );
    await donnees.depots.builds.creer({ nom: 'Neuf' });
    await poserPhoto('id-9');
    await poserPhoto('q-neuf');
    mockStockage.set(BROUILLON, 'x');
    choisira((d) => retirerBatterie(d, B.id));
    await choisirFichier();
    const affiches = screen.getAllByText(/./).map((e) => enEspacesSimples(textePlein(e)));
    const attendus = [
      remplir(perte.batteries_one, { noms: B.numero }),
      remplir(perte.quads_one, { noms: 'Vapor' }),
      'La photo actuelle du quad Hibou',
      remplir(perte.builds_one, { noms: 'Neuf' }),
      '1 cycle noté sur les batteries que tu gardes',
      perte.brouillon_one,
      perte.autres,
    ];
    expect(affiches.filter((texte) => attendus.includes(texte))).toEqual(attendus);
  });

  it('plusieurs quads : une ligne au pluriel, noms triés ; plus de dix : « Tout voir » ; police × 2 : rien de coupé', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await telephoneRempli();
    const numeros = Array.from({ length: 12 }, (_, i) => 12 - i);
    const ajoutes = numeros.map((n) => ({ ...referenceV1.donnees.quads[1], id: `q-${n}`, nom: `Q-${n}` }));
    for (const { id, nom, cree_le, modifie_le } of ajoutes) {
      await donnees.base.executerScript(
        `INSERT INTO quad (id, nom, cree_le, modifie_le, archive) VALUES ('${id}', '${nom}', '${cree_le}', '${modifie_le}', 1)`,
      );
      await poserPhoto(id);
    }
    choisira((d) => void d.quads.push(...ajoutes));
    await choisirFichier();
    const noms = (n: number) => Array.from({ length: n }, (_, i) => `Q-${i + 1}`).join(', ');
    expect(screen.getByText(`Les photos actuelles des quads ${noms(10)} et 2 autres`)).toBeTruthy();
    await appuyer(manque.tout_voir);
    const ligne = screen.getByText(`Les photos actuelles des quads ${noms(12)}`);
    expect(ligne.props.numberOfLines).toBeUndefined();
    // Le lecteur d'écran lit le texte affiché, ou le même avec des traits d'union ordinaires.
    expect(ligne.props.accessibilityLabel ?? textePlein(ligne)).toBe(`Les photos actuelles des quads ${noms(12)}`);
    expect(screen.queryByText(perte.autres)).toBeNull();
  });

  it('règle 4 : retirée ici, présente dans le fichier : pas nommée', async () => {
    await telephoneRempli("UPDATE quad SET modifie_le = '2026-12-26T09:00:00.000Z' WHERE id = 'id-9'");
    choisira(avecPhoto);
    await choisirFichier();
    expect(lignePhoto()).toBeNull();
    expect(screen.getByText(perte.autres)).toBeTruthy();
  });

  it.each<[string, () => unknown]>([
    ['règle 5 : fichier de la photo absent', () => new File(new Directory(Paths.document, 'photos'), 'id-9.jpg').delete()],
    ['règle 5 : fichier de la photo illisible', () => jest.spyOn(File.prototype, 'base64').mockRejectedValue(new Error('EIO'))],
    ['règle 6 : lecture des photos impossible', () => jest.spyOn(donnees.depots.quads, 'listerPhotos').mockRejectedValue(new Error('panne'))],
  ])('%s : pas nommée, « D’autres changements », import possible', async (_, casser) => {
    await telephoneRempli();
    await poserPhoto('id-9');
    casser();
    choisira();
    await choisirFichier();
    expect(lignePhoto()).toBeNull();
    expect(screen.getByText(perte.autres)).toBeTruthy();
    await appuyer(imp.bouton);
    expect(await titre(apres.titre)).toBeTruthy();
  });

  it('pendant la lecture des photos : double appui, un seul choix ; écran quitté : rien ne s’ouvre, et on peut recommencer', async () => {
    await telephoneRempli();
    await poserPhoto('id-9');
    let finir!: (contenu: string) => void;
    const lecture = jest.spyOn(File.prototype, 'base64').mockReturnValueOnce(new Promise((resolve) => (finir = resolve)));
    telephone.choisir.mockClear();
    choisira();
    await ouvrirEcran(ADRESSE);
    await appuyerDeuxFois(await bouton(imp.choisir));
    await waitFor(() => expect(lecture).toHaveBeenCalledTimes(1));
    expect(await bouton(imp.lecture)).toBeDisabled();
    expect(telephone.choisir).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('tab', { name: 'Builds' }));
    await act(async () => finir(AUTRE_PHOTO));
    await act(async () => {});
    expect(screen.queryByText(imp.titre)).toBeNull();
    await fireEvent.press(screen.getByRole('tab', { name: 'Plus' }));
    await appuyer(imp.choisir);
    expect(await titre(imp.titre)).toBeTruthy();
    expect(lignePhoto()).toBeTruthy();
  });
});

describe('sauvegarder d’abord', () => {
  it.each([
    ['complète', imp.deja_sauve, []],
    ['incomplète', imp.deja_sauve_incomplet, ["UPDATE quad SET photo_chemin = 'x.jpg' WHERE id = 'id-9'"]],
  ])('sauvegarde %s : retour à la même confirmation, « Importer » seul', async (_, texte, sql) => {
    await telephoneRempli("UPDATE batterie SET marque = 'Autre'", ...sql);
    choisira();
    await choisirFichier();
    await appuyer(imp.sauver_avant);
    if (sql.length > 0) await appuyer(exp.partager);
    await titre(exp.arrivee_titre);
    await appuyer(exp.arrivee_oui);
    expect(await titre(imp.titre)).toBeTruthy();
    expect(await screen.findByText(texte)).toBeTruthy();
    expect(screen.queryByRole('button', { name: imp.sauver_avant })).toBeNull();
    expect(telephone.choisir).toHaveBeenCalledTimes(2);
    await appuyer(imp.bouton);
    expect(await titre(apres.titre)).toBeTruthy();
    expect((await contenuBase()).batteries[0].marque).toBe(B.marque);
  });

  it('partage pas encore vérifié, ou en échec : la sauvegarde reste proposée', async () => {
    await telephoneRempli("UPDATE batterie SET marque = 'Autre'");
    choisira();
    await choisirFichier();
    await appuyer(imp.sauver_avant);
    await titre(exp.arrivee_titre);
    await appuyer(exp.plus_tard);
    expect(await bouton(imp.sauver_avant)).toBeEnabled();
    expect(screen.queryByText(imp.deja_sauve)).toBeNull();
    telephone.partager.mockRejectedValue(new Error('panne'));
    await appuyer(imp.sauver_avant);
    expect(await screen.findByText(exp.partage_impossible)).toBeTruthy();
    expect(await bouton(imp.bouton)).toBeEnabled();
  });
});

describe('états de batterie', () => {
  const nom = B.numero;
  // « Retirée » : BUG-041.
  it.each(['bonne', 'retiree'] as const)('gonflée ici, « %s » dans le fichier : dite avant, gardée en base, dite après, avec une nouvelle sauvegarde', async (fichier) => {
    await telephoneRempli(mettreEtat('gonflee'));
    choisira(avecEtat(fichier));
    await choisirFichier();
    expect(await titre(imp.etats_titre)).toBeTruthy();
    expect(screen.getByText(remplir(imp.etat_gonflee, { nom, etat: bat.etat[fichier] }))).toBeTruthy();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(screen.getByText(remplir(apres.etat_gonflee, { nom, etat: bat.etat[fichier] }))).toBeTruthy();
    expect(screen.getByText(apres.refaire)).toBeTruthy();
    expect(await etatEnBase()).toBe('gonflee');
    expect(await donnees.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
  });

  it.each(['bonne', 'a_surveiller', 'retiree', 'gonflee'] as const)('BUG-042 : gonflée et chargée ici, « %s » et non chargée dans le fichier : encore chargée, et le bilan propose les notifications', async (fichier) => {
    permission.lireAutorisation.mockResolvedValue('a_demander');
    await telephoneRempli(mettreEtat('gonflee'));
    choisira(avecEtat(fichier, (d) => {
      d.batteries[0].chargee_depuis = null;
      d.evenementsBatteries.push({ id: 'st', batterie_id: B.id, date: '2026-01-05T10:00:00.000Z', type: 'stockage', valeur: null });
    }));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect((await contenuBase()).batteries[0]).toMatchObject({ id: B.id, etat: 'gonflee', chargee_depuis: expect.any(String) });
    expect(await screen.findByText(apres.notifications)).toBeTruthy();
    // La charge gardée n'est pas dans le fichier.
    expect(screen.getAllByText(apres.refaire)).toHaveLength(1);
    expect(screen.getByText(apres.charge)).toBeTruthy();
  });

  it.each(['bonne', 'retiree', 'abime'])('BUG-042 : « %s » et chargée ici, gonflée et non chargée dans le fichier : encore chargée, phrases vraies', async (ici) => {
    await telephoneRempli(mettreEtat(ici));
    choisira(avecEtat('gonflee', (d) => {
      d.batteries[0].chargee_depuis = null;
      d.evenementsBatteries.push({ id: 'st', batterie_id: B.id, date: '2026-01-05T10:00:00.000Z', type: 'stockage', valeur: null });
    }));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect((await contenuBase()).batteries[0]).toMatchObject({ id: B.id, etat: 'gonflee', chargee_depuis: expect.any(String) });
    // L'état vient du fichier, la charge d'ici : les deux phrases, une fois chacune.
    expect(screen.getAllByText(remplir(apres.etat_gonflee_fichier, { nom }))).toHaveLength(1);
    expect(screen.getAllByText(apres.refaire)).toHaveLength(1);
    expect(screen.getByText(apres.charge)).toBeTruthy();
  });

  it('batterie numérotée « B » : « Batterie B » en gras, pas la première lettre', async () => {
    await telephoneRempli(mettreEtat('gonflee'), `UPDATE batterie SET numero = 'B' WHERE id = '${B.id}'`);
    choisira();
    await choisirFichier();
    expect(screen.getByText('Batterie B')).toBeTruthy();
  });

  it('trace « gonflée » d’ici seule : la phrase, aucune batterie nommée, date effacée ; avec un état gardé, une seule fois', async () => {
    const trace = `INSERT INTO evenement_batterie (id, batterie_id, date, type, valeur) VALUES ('g', '${B.id}', '2026-12-10T09:00:00.000Z', 'etat', 'gonflee')`;
    const muet = (etat: EtatBatterie) => avecEtat(etat, (d) => void (d.evenementsBatteries = d.evenementsBatteries.filter((e) => e.batterie_id !== B.id)));
    await telephoneRempli(mettreEtat('retiree'), trace);
    choisira(muet('retiree'));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(screen.getAllByText(apres.refaire)).toHaveLength(1);
    expect(screen.queryByText(/^Batterie /)).toBeNull();
    expect(await donnees.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
    await screen.unmount();

    choisira(muet('bonne'));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(screen.getAllByText(apres.refaire)).toHaveLength(1);
    expect(screen.getByText(remplir(apres.etat_autre, { nom, etat: bat.etat.bonne, avant: bat.etat.retiree }))).toBeTruthy();
  });

  it('retirée ici, « À surveiller » dans le fichier', async () => {
    await telephoneRempli(mettreEtat('retiree'));
    choisira(avecEtat('a_surveiller'));
    await choisirFichier();
    const etats = { nom, etat: bat.etat.a_surveiller };
    expect(screen.getByText(remplir(imp.etat_autre, { ...etats, ici: bat.etat.retiree }))).toBeTruthy();
    await appuyer(imp.bouton);
    expect(await screen.findByText(remplir(apres.etat_autre, { ...etats, avant: bat.etat.retiree }))).toBeTruthy();
  });

  it.each(['bonne', 'retiree', 'abime'])('gonflée dans le fichier, « %s » ici : jamais « à vérifier », pas de nouvelle sauvegarde demandée', async (ici) => {
    await telephoneRempli(mettreEtat(ici));
    choisira(avecEtat('gonflee'));
    await choisirFichier();
    expect(screen.getByText(remplir(imp.etat_gonflee_fichier, { nom }))).toBeTruthy();
    expect(screen.queryByText(/n'arrive pas à lire son état/)).toBeNull();
    await appuyer(imp.bouton);
    expect(await screen.findByText(remplir(apres.etat_gonflee_fichier, { nom }))).toBeTruthy();
    expect(screen.queryByText(apres.refaire)).toBeNull();
  });

  it('état illisible ici : celui du fichier est pris, à vérifier', async () => {
    await telephoneRempli(mettreEtat('abime'));
    choisira();
    await choisirFichier();
    expect(screen.getByText(remplir(imp.etat_illisible, { nom, etat: bat.etat.bonne }))).toBeTruthy();
    await appuyer(imp.bouton);
    expect(await screen.findByText(remplir(apres.etat_illisible, { nom, etat: bat.etat.bonne }))).toBeTruthy();
  });

  it.each([
    ['gonflee', perte.batterie_gonflee, apres.batterie_gonflee],
    ['abime', perte.batterie_illisible, apres.batterie_illisible],
  ])('« %s » ici, absente du fichier : dite une fois avant, une fois après', async (etat, avant, ensuite) => {
    await telephoneRempli(mettreEtat(etat));
    choisira((d) => retirerBatterie(d, B.id));
    await choisirFichier();
    expect(screen.getAllByText(remplir(avant, { nom }))).toHaveLength(1);
    expect(screen.queryByText(remplir(perte.batteries_one, { noms: nom }))).toBeNull();
    await appuyer(imp.bouton);
    expect(await screen.findAllByText(remplir(ensuite, { nom }))).toHaveLength(1);
  });

  it('devenue gonflée entre la confirmation et l’import : elle le reste, et le bilan le dit', async () => {
    await telephoneRempli();
    choisira();
    await choisirFichier();
    await donnees.base.executerScript(mettreEtat('gonflee'));
    await appuyer(imp.bouton);
    expect(await screen.findByText(remplir(apres.etat_gonflee, { nom, etat: bat.etat.bonne }))).toBeTruthy();
    expect(await etatEnBase()).toBe('gonflee');
  });
});

describe('anciens rappels (052)', () => {
  it.each<[string, string[], (d: Donnees) => void, EtatBatterie]>([
    ['gonflée ici, bonne dans le fichier', [mettreEtat('gonflee')], avecEtat('bonne'), 'gonflee'],
    ['retirée ici, à surveiller dans le fichier', [mettreEtat('retiree')], avecEtat('a_surveiller'), 'retiree'],
    ['bonne ici, gonflée dans le fichier', [mettreEtat('bonne')], avecEtat('gonflee'), 'gonflee'],
    ['bonne ici, retirée dans le fichier', [mettreEtat('bonne')], avecEtat('retiree'), 'retiree'],
    ['gonflée ici, retirée dans le fichier (BUG-041)', [mettreEtat('gonflee')], avecEtat('retiree'), 'gonflee'],
    ['retirée ici, gonflée dans le fichier', [mettreEtat('retiree')], avecEtat('gonflee'), 'gonflee'],
    ['bonne des deux côtés', [mettreEtat('bonne')], avecEtat('bonne'), 'bonne'],
    ['même QR, autre identifiant ici, gonflée', [`UPDATE batterie SET etat = 'gonflee' WHERE id = '${B.id}'`], avecEtat('bonne', (d) => {
      const [{ id }] = d.batteries;
      const autre = JSON.parse(JSON.stringify(d).replaceAll(`"${id}"`, '"id-autre"')) as Donnees;
      Object.assign(d, autre);
    }), 'gonflee'],
  ])('%s : l’état en base après l’import est noté, juste avant de refaire les rappels', async (_, sql, fichier, etat) => {
    await telephoneRempli(...sql);
    choisira(fichier);
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(noterImport).toHaveBeenCalledTimes(1);
    const notees = jest.mocked(noterImport).mock.calls[0][0].map(({ id, etat: note }) => ({ id, etat: note }));
    const enBase = (await contenuBase()).batteries.map(({ id, etat: ici }) => ({ id, etat: ici }));
    expect(notees).toHaveLength(enBase.length);
    expect(notees).toEqual(expect.arrayContaining(enBase));
    expect(notees[0].etat).toBe(etat);
    expect(jest.mocked(noterImport).mock.invocationCallOrder[0]).toBeLessThan(jest.mocked(replanifierRappels).mock.invocationCallOrder[0]);
  });
});

describe('manques du fichier', () => {
  const lignesDeManque = () => screen.getAllByText(/^(Quad|Batterie|Build|Pièce) .*[.]$/).map((e) => enEspacesSimples(textePlein(e)));

  it('les mêmes avant et après ; copie de pièce abîmée et pièce écartée au nom du quad ; « Importer le reste »', async () => {
    choisira((d, f) => {
      d.quadPieces[0].instantane = 'abîmé';
      d.quads.push({ ...d.quads[0], id: 'q2', nom: 'Vapor' });
      d.quadPieces.push({ ...d.quadPieces[1], id: 'p2', quad_id: 'q2', quantite: 0 });
      f.manques = [{ table: 'quads', id: 'id-15', nom: 'Ancien', champ: 'photo', effet: 'champ_vide' }];
    });
    await choisirFichier();
    expect(screen.getByText(imp.abime)).toBeTruthy();
    expect(screen.getByText(imp.deja_incomplet)).toBeTruthy();
    expect(screen.getAllByText(imp.autre_copie)).toHaveLength(1);
    const avant = lignesDeManque();
    expect(avant).toEqual([
      remplir(manque.pieces_quad, { nom: 'Hibou' }),
      remplir(manque.pieces_quad, { nom: 'Vapor' }),
      remplir(manque.photo, { nom: 'Ancien' }),
    ]);
    await appuyer(imp.bouton_reste);
    await titre(apres.titre);
    expect(lignesDeManque()).toEqual(avant);
    expect(screen.getByText(apres.manques)).toBeTruthy();
    expect(screen.getByText(apres.liste_unique)).toBeTruthy();
    expect(await donnees.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
  });

  it('batterie écartée du fichier mais présente ici : dans les manques et dans les pertes', async () => {
    await telephoneRempli();
    choisira((d) => void (d.batteries[0].etat = 'inconnu'));
    await choisirFichier();
    expect(screen.getByText(remplir(manque.batterie, { nom: B.numero }))).toBeTruthy();
    expect(screen.getByText(remplir(perte.batteries_one, { noms: B.numero }))).toBeTruthy();
  });

  it('batterie en double dans le fichier : une seule est gardée, elle n’est pas dite perdue', async () => {
    choisira((d) => void d.batteries.push({ ...d.batteries[0] }));
    await choisirFichier();
    expect(screen.getByText(remplir(manque.batterie_double, { nom: B.numero }))).toBeTruthy();
  });

  it('11 manques : 10 lignes, « et 1 autre », « Tout voir », avant comme après', async () => {
    choisira((_, f) => {
      f.manques = Array.from({ length: 11 }, (_vide, n) => ({ table: 'quads', id: `q${n}`, nom: `Q${n}`, champ: 'photo', effet: 'champ_vide' }));
    });
    await choisirFichier();
    const verifier = async () => {
      expect(screen.getAllByText(/: la photo\.$/)).toHaveLength(10);
      expect(screen.getByText('et 1 autre')).toBeTruthy();
      await appuyer(manque.tout_voir);
      expect(screen.getAllByText(/: la photo\.$/)).toHaveLength(11);
    };
    await verifier();
    await appuyer(imp.bouton_reste);
    await titre(apres.titre);
    await verifier();
  });
});

describe('import', () => {
  it('réussi : données du fichier, brouillons effacés, rappels refaits, préférences gardées, puis « Terminé »', async () => {
    mockStockage.set(BROUILLON, 'x').set('brouillon.piece.id-1', 'x').set('apparence', 'terrain');
    choisira();
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(screen.getByText('2 batteries, 1 cycle, 2 quads, 2 builds, 1 pièce')).toBeTruthy();
    expect(screen.getByText(apres.charge)).toBeTruthy();
    expect([apres.refaire, apres.manques, apres.notifications].filter((texte) => screen.queryByText(texte))).toEqual([]);
    expect((await contenuBase()).batteries.map(({ id }) => id)).toEqual(['id-16', 'id-17']);
    expect([...mockStockage]).toEqual([['apparence', 'terrain']]);
    expect(replanifierRappels).toHaveBeenCalledTimes(1);
    await appuyer(apres.termine);
    expect(await titre(textes.titre)).toBeTruthy();
    expect(await screen.findByText(/^Dernière sauvegarde : 25\s+décembre\s+2026/)).toBeTruthy();
  });

  it('réussi : les brouillons de batterie sont effacés aussi (ADR 0013)', async () => {
    mockStockage.set('brouillon.batterie.ajout', 'x').set('brouillon.batterie.id-16', 'x');
    choisira();
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect([...mockStockage]).toEqual([]);
  });

  it('en panne au milieu : base et brouillons d’avant ; « Réessayer » reprend le même fichier', async () => {
    await telephoneRempli();
    const avant = await contenuBase();
    mockStockage.set(BROUILLON, 'x').set('brouillon.batterie.id-16', 'x');
    choisira((d) => retirerBatterie(d, B.id));
    await choisirFichier();
    await donnees.base.executerScript(
      `CREATE TRIGGER panne BEFORE INSERT ON ${TABLES_PILOTE.batteries.nom} BEGIN SELECT RAISE(ABORT, 'disque plein'); END`,
    );
    await appuyer(imp.bouton);
    expect(await titre(imp.echec_titre)).toBeTruthy();
    expect(screen.getByText(imp.echec)).toBeTruthy();
    expect(screen.queryByText(/disque plein/)).toBeNull();
    expect(await contenuBase()).toEqual(avant);
    expect([mockStockage.has(BROUILLON), mockStockage.has('brouillon.batterie.id-16')]).toEqual([true, true]);
    expect(replanifierRappels).not.toHaveBeenCalled();
    expect(noterImport).not.toHaveBeenCalled();
    await donnees.base.executerScript('DROP TRIGGER panne');
    const choix = telephone.choisir.mock.calls.length;
    await appuyer(commun.reessayer);
    await titre(apres.titre);
    expect(telephone.choisir).toHaveBeenCalledTimes(choix);
    expect((await contenuBase()).batteries.map(({ id }) => id)).toEqual(['id-17']);
  });

  it('en cours : ni bouton, ni retour ; double appui : un seul import ; page fermée quand même : il va au bout', async () => {
    choisira();
    await choisirFichier();
    mockStockage.set(BROUILLON, 'x');
    const remplacerTout = donnees.depots.sauvegarde.remplacerTout;
    let lancer!: () => void;
    const attente = new Promise<void>((resolve) => (lancer = resolve));
    const espion = jest.spyOn(donnees.depots.sauvegarde, 'remplacerTout').mockImplementation(async (...a) => {
      await attente;
      return remplacerTout(...a);
    });
    const importer = await bouton(imp.bouton);
    await appuyerDeuxFois(importer);
    await titre(imp.en_cours);
    expect(screen.getByText(imp.en_cours_aide)).toBeTruthy();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect([...retours].at(-1)?.({} as never)).toBe(true);
    await screen.unmount();
    await act(async () => lancer());
    await waitFor(() => expect(replanifierRappels).toHaveBeenCalledTimes(1));
    expect(espion).toHaveBeenCalledTimes(1);
    expect(mockStockage.has(BROUILLON)).toBe(false);
    expect((await contenuBase()).batteries).toHaveLength(2);
  });

  describe('photo du fichier', () => {
    const perdue = apres.photos_one.replace('{{count, number}}', '1');
    const importer = async () => {
      choisira((d, f) => {
        d.quads[0].photo_chemin = 'photos/a.jpg';
        f.photos = referenceV1.photos;
      });
      await choisirFichier();
      await appuyer(imp.bouton);
      await titre(apres.titre);
      return (await donnees.depots.quads.listerPhotos()).map(({ photo_chemin }) => photo_chemin);
    };

    it('rangée sur ce téléphone, sous un nouveau nom : le bilan n’en dit rien', async () => {
      const [chemin] = await importer();
      expect(chemin).not.toBe('photos/a.jpg');
      expect(await new File(adressePhoto(chemin)!).base64()).toBe(Object.values(referenceV1.photos)[0]);
      expect(screen.queryByText(perdue)).toBeNull();
    });

    it('téléphone plein : le bilan dit qu’elle n’a pas été gardée', async () => {
      jest.spyOn(File.prototype, 'write').mockRejectedValue(new Error('ENOSPC'));
      expect(await importer()).toEqual([]);
      expect(screen.getByText(perdue)).toBeTruthy();
    });
  });

  it('format 2 (migration 002) : chimie, pièces de la poussée, pesée et quads arrivent tels quels en base', async () => {
    const fichier = structuredClone(referenceV2) as unknown as { donnees: Donnees; photos: object };
    fichier.photos = {};
    fichier.donnees.quads.forEach((quad) => (quad.photo_chemin = null));
    choisira(JSON.stringify(fichier));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    const { reglages: _, ...base } = await donnees.depots.sauvegarde.lireTout();
    const { reglages: __, ...attendu } = fichier.donnees;
    expect(base).toEqual(attendu);
    expect(new Set(base.batteries.map((b) => b.chimie))).toEqual(new Set(['li_ion', null, 'lipo', 'lihv']));
    expect(base.builds.some((b) => b.poussee_saisie_pour)).toBe(true);
    expect(base.quads.some((q) => q.poids_pese_le)).toBe(true);
  });

  it('sans batterie : pas de conseil de charge', async () => {
    choisira((d) => d.batteries.forEach(({ id }) => retirerBatterie(d, String(id))));
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(screen.queryByText(apres.charge)).toBeNull();
  });
});

describe('rappel de sauvegarde (032)', () => {
  /** Ce que la base dit du rappel au moment où il est refait. */
  const suivre = () => {
    const lus: ReturnType<typeof rappelSauvegarde.lireRappelEnBase>[] = [];
    jest
      .spyOn(rappelSauvegarde, 'replanifierRappelSauvegarde')
      .mockImplementation(async () => void lus.push(rappelSauvegarde.lireRappelEnBase(donnees.depots, new Date('2027-01-10T12:00:00Z'))));
    return () => Promise.all(lus);
  };

  it('import complet : compté depuis la date du fichier, avec le réglage du fichier', async () => {
    const lus = suivre();
    choisira((d) => void (d.reglages.find(({ cle }) => cle === 'rappel_sauvegarde')!.valeur = 'jamais'));
    await choisirFichier();
    expect(await lus()).toEqual([]);
    await appuyer(imp.bouton);
    await titre(apres.titre);
    expect(await lus()).toEqual([expect.objectContaining({ derniere: '2026-12-25T20:15:00.000Z', choix: 'jamais' })]);
  });

  it('import incomplet : date effacée, compté depuis la donnée la plus ancienne', async () => {
    const lus = suivre();
    choisira((_, f) => void (f.manques = [{ table: 'quads', id: 'q', nom: 'Q', champ: 'photo', effet: 'champ_vide' }]));
    await choisirFichier();
    await appuyer(imp.bouton_reste);
    await titre(apres.titre);
    const [lu] = await lus();
    const donnee = (await donnees.depots.sauvegarde.datesDeCreation()).sort()[0];
    expect(lu).toMatchObject({ derniere: null, choix: 'mensuel', reference: String(Date.parse(donnee)) });
  });
});

describe('notifications au bilan', () => {
  const importer = async (modifier?: (d: Donnees) => void) => {
    choisira(modifier);
    await choisirFichier();
    await appuyer(imp.bouton);
    await titre(apres.titre);
  };

  it('batterie chargée, jamais demandées : la demande part de l’appui, puis les rappels sont refaits', async () => {
    permission.lireAutorisation.mockResolvedValue('a_demander');
    permission.demanderAutorisation.mockImplementation(async () => void permission.lireAutorisation.mockResolvedValue('accordee'));
    await importer();
    expect(await screen.findByText(apres.notifications)).toBeTruthy();
    expect(permission.demanderAutorisation).not.toHaveBeenCalled();
    await appuyer(textes.rappel.autoriser);
    await waitFor(() => expect(screen.queryByText(apres.notifications)).toBeNull());
    expect(replanifierRappels).toHaveBeenCalledTimes(2);
  });

  it('bloquées : les réglages du téléphone', async () => {
    permission.lireAutorisation.mockResolvedValue('bloquee');
    const ouvrir = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    await importer();
    await appuyer(commun.ouvrir_reglages);
    expect(ouvrir).toHaveBeenCalledTimes(1);
  });

  it.each<[string, (d: Donnees) => void]>([
    ['aucune batterie chargée', (d) => d.batteries.forEach((b) => (b.chargee_depuis = null))],
    ['seule une retirée est chargée', avecEtat('retiree')],
  ])('%s : rien', async (_, modifier) => {
    permission.lireAutorisation.mockResolvedValue('a_demander');
    await importer(modifier);
    await act(async () => {});
    expect(screen.queryByText(apres.notifications)).toBeNull();
  });

  const ouvrirListe = async () => {
    await appuyer(apres.termine);
    await fireEvent.press(await screen.findByRole('tab', { name: fr.onglets.batteries }));
  };

  it('autorisation illisible : rien au bilan, la liste le dit', async () => {
    permission.lireAutorisation.mockRejectedValue(new Error('téléphone'));
    await importer();
    await act(async () => {});
    expect(screen.queryByText(bat.rappel.inconnu)).toBeNull();
    await ouvrirListe();
    expect(await screen.findByText(bat.rappel.inconnu)).toBeTruthy();
  });

  it('gonflée rendue par l’import, rappels en échec : la liste le dit', async () => {
    jest.mocked(replanifierRappels).mockImplementation(async () => {
      mockAJour = false;
      throw new Error('téléphone');
    });
    await importer(avecEtat('gonflee'));
    await ouvrirListe();
    expect(await screen.findByText(bat.rappel.erreur_liste)).toBeTruthy();
  });
});

/** Texte d'un élément, avec celui des textes qu'il contient. */
function textePlein(element: ReturnType<typeof screen.getByText>): string {
  return element.children.map((enfant) => (typeof enfant === 'string' ? sansLiant(enfant) : textePlein(enfant))).join('');
}
