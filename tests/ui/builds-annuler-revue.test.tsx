/** Revue du BUG-015 : « Annuler » après un effacement, retours et échecs pendant chaque écriture. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
  },
}));

const { build: textes, cal, commun, perso } = fr;
const catalogue = chargeur.creerCatalogue([
  fichierFictif([
    pieceMinimale('esc', { id: 'esc-1', nom: 'Quatuor' }),
    pieceMinimale('esc', { id: 'esc-2', nom: 'Quintette' }),
    ...(['chassis', 'moteur', 'helice', 'batterie', 'camera'] as const).map((role) =>
      pieceMinimale(role, { id: `${role}-1`, nom: `Pièce ${role}` }),
    ),
    pieceMinimale('fc', { id: 'aio', nom: 'AIO', caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } }),
  ]),
]);

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const builds = () => donnees.depots.builds.lister();
const lignesDe = async (id: string) => (await donnees.depots.builds.listerPieces(id)).map(({ ref_id }) => ref_id);
const choisirEsc = () => bouton(`Choisir : ${cal.role.esc}`);

async function creer(nom: string, ...pieces: [Role, string][]): Promise<string> {
  const { id } = await donnees.depots.builds.creer({ nom });
  for (const [role, ref_id] of pieces) await donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}
async function ouvrirDepuisListe(nom: string) {
  await ouvrirEcran('/builds');
  await appuyer(new RegExp(`^${nom},`));
  await bouton(textes.menu.a11y);
}
prechargerAppli('/builds');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogue);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

/** Retient une écriture jusqu'à `finir()`, puis la fait ou la refuse. */
function lente(methode: 'poserPiece' | 'retirerPiece' | 'modifierPiece' | 'supprimer' | 'dupliquer', refus = false) {
  const { builds: depot } = donnees.depots;
  const vraie = depot[methode] as (...args: unknown[]) => Promise<never>;
  let finir = () => {};
  const attente = new Promise<void>((resolve) => (finir = resolve));
  jest.spyOn(depot, methode).mockImplementationOnce(async (...args: unknown[]) => {
    await attente;
    if (refus) throw new Error('refus');
    return vraie(...args);
  });
  return () => act(async () => finir());
}
const retour = () => act(async () => router.back());
const surBuild = async (nom: string) => {
  expect(await screen.findByRole('header', { name: nom })).toBeTruthy();
  expect(await bouton(textes.menu.a11y)).toBeTruthy();
};
async function supprimer() {
  await appuyer(textes.menu.a11y);
  await appuyer(textes.menu.supprimer);
  await appuyer(textes.menu.supprimer);
}
/** Deux appuis avant que l'écran ne réagisse. */
const deuxAppuis = async (name: string) => {
  const cible = await bouton(name);
  await act(async () => {
    cible.props.onClick();
    cible.props.onClick();
  });
  await act(async () => {});
};
async function retirerEsc() {
  await appuyer(/^ESC, Quatuor/);
  await appuyer(textes.choix.retirer.esc);
  await choisirEsc();
}
async function neufAvecEsc() {
  await ouvrirEcran('/builds');
  await appuyer(textes.nouveau);
  await fireEvent.press(await choisirEsc());
  await appuyer(/^Quatuor/);
  await bouton(/^ESC, Quatuor/);
}

describe('« Annuler » après l’effacement d’un build neuf', () => {
  it('deux appuis : un seul build, une seule pièce, à l’identique', async () => {
    await neufAvecEsc();
    const [avant] = await builds();
    const pieces = await donnees.depots.builds.listerPieces(avant.id);
    await retirerEsc();
    await appuyer(cal.liste.titre);
    await screen.findByText(cal.liste.vide);
    expect(await builds()).toEqual([]);
    passerDelaiAnnuler();
    await deuxAppuis(textes.retire['annuler.a11y']);
    expect(await builds()).toEqual([{ ...avant, modifie_le: expect.any(String) }]);
    expect(await donnees.depots.builds.listerPieces(avant.id)).toEqual(pieces);
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
  });

  it('un divers seul : il revient aussi', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await appuyer(/^Ajouter un divers/);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Sangle');
    await fireEvent.changeText(screen.getByLabelText(`${textes.divers.poids}, g`), '6');
    await appuyer(textes.divers.valider);
    await appuyer('Divers, Sangle, 6 grammes');
    await appuyer(textes.divers.retirer);
    await bouton(/^Ajouter un divers/);
    await appuyer(cal.liste.titre);
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await appuyer(/^Build du /);
    expect(await bouton('Divers, Sangle, 6 grammes')).toBeTruthy();
  });

  it('revenu puis supprimé par le pilote : une annulation tardive ne le ramène pas', async () => {
    await neufAvecEsc();
    await retirerEsc();
    await appuyer(cal.liste.titre);
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await appuyer(/^Build du /);
    await retirerEsc();
    await supprimer();
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await act(async () => {});
    expect(await builds()).toEqual([]);
  });

  it('build neuf quitté avec sa pièce, rouvert, vidé puis supprimé par le pilote : il ne revient pas', async () => {
    await neufAvecEsc();
    await appuyer(cal.liste.titre);
    await appuyer(/^Build du /);
    await retirerEsc();
    await supprimer();
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await act(async () => {});
    expect(await builds()).toEqual([]);
  });

  it('build neuf vidé puis supprimé par le pilote, avec un retour aussitôt : il ne revient pas', async () => {
    await neufAvecEsc();
    await retirerEsc();
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    const confirmer = await bouton(textes.menu.supprimer);
    await act(async () => {
      confirmer.props.onClick();
      router.back();
    });
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await act(async () => {});
    expect(await builds()).toEqual([]);
  });
});

describe('retour pendant une écriture qui échoue', () => {
  it('choix : on reste sur le build, et choisir marche ensuite', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    const finir = lente('poserPiece', true);
    await appuyer(/^Quintette/);
    await retour();
    await finir();
    await surBuild('A');
    expect(await lignesDe(id)).toEqual(['esc-1']);
    await appuyer(/^ESC, Quatuor/);
    await appuyer(/^Quintette/);
    expect(await bouton(/^ESC, Quintette/)).toBeTruthy();
  });

  it('divers : la croix attend, puis demande de nouveau après l’échec ; « Abandonner » ferme', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^Ajouter un divers/);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Sangle');
    await fireEvent.changeText(screen.getByLabelText(`${textes.divers.poids}, g`), '6');
    const finir = lente('poserPiece', true);
    await appuyer(textes.divers.valider);
    await appuyer(commun.annuler);
    expect(screen.queryByText(perso.abandon)).toBeNull();
    expect(screen.getByLabelText(perso.champ.nom)).toBeTruthy();
    await finir();
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    await appuyer(commun.annuler);
    await appuyer(perso['abandon.oui']);
    await surBuild('A');
  });

  it.each(['supprimer', 'dupliquer'] as const)('%s, sans retour : message, et le menu marche encore', async (action) => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    const finir = lente(action, true);
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu[action]);
    if (action === 'supprimer') await appuyer(textes.menu.supprimer);
    await finir();
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    await supprimer();
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
  });
});

describe('retours pendant une écriture', () => {
  it('double retour pendant un choix : la liste, pas plus loin, puis « Annuler »', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    const finir = lente('retirerPiece');
    await appuyer(textes.choix.retirer.esc);
    await retour();
    await retour();
    await finir();
    expect(await bouton(textes.nouveau)).toBeTruthy();
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await act(async () => {});
    expect(await lignesDe(id)).toEqual(['esc-1']);
  });

  it('autre choix ouvert après un retour : il reste ouvert', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    const finir = lente('poserPiece');
    await appuyer(/^Quintette/);
    await retour();
    await fireEvent.press(await bouton(`Choisir : ${cal.role.camera}`));
    await screen.findByRole('header', { name: textes.choix.titre.camera });
    await finir();
    expect(await screen.findByRole('header', { name: textes.choix.titre.camera })).toBeTruthy();
  });

  it('retour, puis autre build ouvert pendant « Dupliquer » : il reste ouvert', async () => {
    await creer('A', ['esc', 'esc-1']);
    await creer('B', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    const finir = lente('dupliquer');
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.dupliquer);
    await retour();
    await appuyer(/^B,/);
    await surBuild('B');
    await finir();
    await surBuild('B');
    expect(await builds()).toHaveLength(3);
  });

  it('pièce enregistrée mais build illisible juste après : l’écran du choix se ferme quand même', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^Ajouter un divers/);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Sangle');
    await fireEvent.changeText(screen.getByLabelText(`${textes.divers.poids}, g`), '6');
    const finir = lente('poserPiece');
    await appuyer(textes.divers.valider);
    const lecture = jest.spyOn(donnees.depots.builds, 'lire').mockRejectedValue(new Error('illisible'));
    await finir();
    lecture.mockRestore();
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    expect(await lignesDe(id)).toHaveLength(2);
    await appuyer(commun.reessayer);
    // Le formulaire vide ferait croire que le divers est perdu, et le ferait ajouter deux fois.
    await surBuild('A');
  });
});
