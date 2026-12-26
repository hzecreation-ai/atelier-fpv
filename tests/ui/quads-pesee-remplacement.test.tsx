/** Poids pesé et photo (021) avec le remplacement de pièces et l'historique (022), dans la vraie appli et sur une vraie base. */
import { Directory, File, Paths } from 'expo-file-system';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { adressePhoto, enregistrerPhoto, importerPhotos, lirePhotos } from '@/photos';
import { validerBuild } from '@/quads/validation';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { PHOTO_GEOLOCALISEE } from '../jeux/photo-geolocalisee';
import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('expo-image-manipulator', () => jest.requireActual('../jeux/faux-traitement-image'));

const { quad: textes, build, cat, commun } = fr;
const FREESTYLE: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra',
};
const RETRAIT = build.retire['annuler.a11y'];
const ECART = /de (plus|moins) que le calcul$/;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;

const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const bouton = async (name: string | RegExp) => (await screen.findAllByRole('button', { name })).at(-1)!;
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const surFiche = async () => {
  await bouton(textes.menu.a11y);
  await act(async () => {});
};
const ouvrirFiche = async () => {
  await ouvrirEcran(`/quad/${id}`);
  await surFiche();
};
const choisir = async (recherche: string, nouvelle: RegExp) => {
  await fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${cat.recherche}(, .)?$`)), recherche);
  await appuyer(nouvelle);
};
const annuler = async (name: string) => {
  passerDelaiAnnuler();
  await appuyer(name);
  await act(async () => {});
};
/** Ce que la fiche dit de la pesée. */
const etatPesee = () => ({
  avis: screen.queryAllByText(textes.poids.a_refaire).length > 0,
  ecart: screen.queryAllByText(ECART).length > 0,
  pese: lectures().find((texte) => texte.startsWith('Pesé')),
});
const VALABLE = { avis: false, ecart: true, pese: 'Pesé, 512 g' };
const DEPASSEE = { avis: true, ecart: false, pese: expect.stringMatching(/^Pesé le .*, 512 g$/) };
const quad = () => donnees.depots.quads.lire(id);
const historique = async () => (await donnees.depots.quads.listerHistorique(id)).lignes;
const fichiers = () => {
  const dossier = new Directory(Paths.document, 'photos');
  return dossier.exists ? dossier.list().map(({ name }) => name) : [];
};
const poserPhoto = async () => {
  const source = new File(Paths.cache, 'originale.jpg');
  await source.write(Uint8Array.from(Buffer.from(PHOTO_GEOLOCALISEE, 'base64')));
  await enregistrerPhoto(id, source.uri);
};

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  const dossier = new Directory(Paths.document, 'photos');
  if (dossier.exists) dossier.delete();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  const { builds, quads } = donnees.depots;
  const { id: idBuild } = await builds.creer({ nom: 'Freestyle' });
  for (const [role, ref_id] of Object.entries(FREESTYLE)) await builds.poserPiece(idBuild, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await builds.poserPiece(idBuild, { role: 'divers', libelle_divers: 'GoPro', poids_divers_g: 165, quantite: 1 });
  id = (await validerBuild(donnees.depots, idBuild, { nom: 'Hibou', date_construction: '2026-01-01' }))!;
  await quads.peser(id, 512);
});

const GESTES: [string, () => Promise<void>, string][] = [
  ['remplacer les moteurs', async () => {
    await appuyer(/^Moteurs, /);
    await appuyer(textes.remplacer.moteur);
    await choisir('XING2 2306 1755', /^XING2 2306 1755KV/);
  }, commun.annuler],
  ['choisir le récepteur qui manque', async () => {
    await appuyer(/^Récepteur, /);
    await choisir('ELRS Nano', /^ELRS Nano/);
  }, commun.annuler],
  ['ajouter un divers', async () => {
    await appuyer(build.divers.ajouter);
    await fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${fr.perso.champ.nom}(, .)?$`)), 'Antenne');
    await fireEvent.changeText(await screen.findByLabelText(new RegExp(`^${build.divers.poids}(, .)?$`)), '5');
    await appuyer(textes.divers.ajouter);
  }, commun.annuler],
  ['retirer le VTX', async () => {
    await appuyer(/^VTX, /);
    await appuyer(textes.piece.retirer);
  }, RETRAIT],
];

it.each(GESTES)('%s : pesée « À vérifier », sans écart ; « Annuler » la remet comme avant', async (_, geste, nomAnnuler) => {
  const avant = await quad();
  await ouvrirFiche();
  expect(etatPesee()).toEqual(VALABLE);
  await geste();
  await surFiche();
  expect(await historique()).toHaveLength(1);
  expect(etatPesee()).toEqual(DEPASSEE);
  await annuler(nomAnnuler);
  expect(await historique()).toHaveLength(0);
  expect(etatPesee()).toEqual(VALABLE);
  expect(await quad()).toMatchObject({ poids_pese_g: avant!.poids_pese_g, poids_pese_le: avant!.poids_pese_le });
});

it('batterie prévue retirée puis choisie : la pesée reste valable, l’historique le note', async () => {
  await ouvrirFiche();
  await appuyer(/^Batterie prévue, /);
  await appuyer(textes.piece.retirer);
  await surFiche();
  expect(etatPesee()).toEqual(VALABLE);
  await appuyer(/^Batterie prévue, /);
  await choisir('R-Line V6 6S 1300', /^R-Line V6 6S 1300/);
  await surFiche();
  expect(await historique()).toHaveLength(2);
  expect(etatPesee()).toEqual(VALABLE);
});

it('« Corriger ici » : l’écart suit le nouveau calcul, sans « À vérifier »', async () => {
  await ouvrirFiche();
  const avant = screen.getByText(ECART).props.children;
  const { lignes } = await donnees.depots.quads.listerPieces(id);
  const vtx = lignes.find(({ role }) => role === 'vtx')!;
  await donnees.depots.quads.corrigerPiece(vtx.id, { poids_g: 9 });
  await screen.unmount();
  await ouvrirFiche();
  expect(etatPesee()).toEqual(VALABLE);
  expect(screen.getByText(ECART).props.children).not.toBe(avant);
});

it('fiche, de haut en bas : photo, nom, poids, batterie prévue, prix, pièces, notes, historique', async () => {
  await poserPhoto();
  await donnees.depots.quads.retirerPiece((await donnees.depots.quads.listerPieces(id)).lignes.find(({ role }) => role === 'vtx')!.id);
  await ouvrirFiche();
  const ecran = JSON.stringify(screen.toJSON());
  const reperes = [
    textes.photo.a11y.replace('{{nom}}', 'Hibou'), '"children":["Hibou"]', `"${textes.poids.titre}"`, `"${textes.poids.a_refaire}"`,
    textes.poids.calcule_avec, `"${textes.prix.titre}"`, `"${textes.pieces.titre}"`, `"${textes.notes.titre}"`, `"${textes.historique.titre}"`,
  ].map((texte) => [texte, ecran.indexOf(texte)] as const);
  expect(reperes.filter(([, place]) => place < 0)).toEqual([]);
  expect([...reperes].sort((a, b) => a[1] - b[1])).toEqual(reperes);
});

describe('photo, pesée et historique ensemble', () => {
  beforeEach(async () => {
    await poserPhoto();
    const { quads } = donnees.depots;
    await quads.retirerPiece((await quads.listerPieces(id)).lignes.find(({ role }) => role === 'vtx')!.id);
  });

  it('quad supprimé depuis la fiche : plus de ligne, plus de fichier', async () => {
    expect(fichiers()).toHaveLength(1);
    await ouvrirFiche();
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    await bouton(textes.liste.voir_builds);
    await act(async () => {});
    expect(await quad()).toBeNull();
    for (const table of ['quad_piece', 'quad_historique']) expect(await donnees.base.lire(`SELECT * FROM ${table}`)).toEqual([]);
    expect(fichiers()).toEqual([]);
  });

  it('sauvegarde puis import sur un autre téléphone : tout revient, la pesée est toujours « À vérifier »', async () => {
    const avant = { quad: await quad(), historique: await historique() };
    const { contenu } = await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: await lirePhotos(),
      momentLocal: { jour: 20_813, heure_ms: 0 },
    });
    donnees = await nouvelleBase();
    new Directory(Paths.document, 'photos').delete();
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    await importerPhotos(analyse.sauvegarde.photos, (cheminsPhotos) =>
      importerSauvegarde(donnees.depots, analyse, { cheminsPhotos, maintenant: '2026-12-26T11:00:00.000Z', piloteAvertiBaseIllisible: false }),
    );
    const apres = (await quad())!;
    expect({ ...apres, photo_chemin: null }).toEqual({ ...avant.quad, photo_chemin: null });
    expect(await historique()).toEqual(avant.historique);
    expect(adressePhoto(apres.photo_chemin)).not.toBeNull();
    expect(fichiers()).toHaveLength(1);
    await ouvrirFiche();
    expect(etatPesee()).toEqual(DEPASSEE);
    expect(await bouton(textes.photo.a11y.replace('{{nom}}', 'Hibou'))).toBeTruthy();
    expect(screen.getByRole('header', { name: textes.historique.titre })).toBeTruthy();
  });
});
