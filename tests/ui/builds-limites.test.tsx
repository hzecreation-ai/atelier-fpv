/** Cas limites de « Composer un build » (ticket 015), ajoutés à la revue : gestes pressés, retours, échecs. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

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

const { build: textes, cal, cat, commun, perso } = fr;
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
/** Appuis répétés sans attendre que l'écran réagisse. */
const marteler = (cible: { props: Record<string, unknown> }) =>
  act(async () => {
    for (let i = 0; i < 300; i++) {
      (cible.props.onClick as () => void)();
      await Promise.resolve();
    }
  });
/** Retient l'écriture d'une pièce jusqu'à `finir()`, comme sur un téléphone lent. */
function poseLente() {
  const vraie = donnees.depots.builds.poserPiece;
  let finir = () => {};
  const attente = new Promise<void>((resolve) => (finir = resolve));
  jest.spyOn(donnees.depots.builds, 'poserPiece').mockImplementation(async (...args) => {
    await attente;
    return vraie(...args);
  });
  return () => act(async () => finir());
}

prechargerAppli('/builds');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogue);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('gestes pressés', () => {
  it('appuis répétés sur une pièce : une seule pose, retour au build et pas plus loin', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await marteler(await bouton(/^Quintette/));
    expect(await bouton(/^ESC, Quintette/)).toBeTruthy();
    expect(await lignesDe(id)).toEqual(['esc-2']);
  });

  it('double appui sur un rôle : le choix ramène quand même au build', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    const ligne = await bouton(/^ESC, Quatuor/);
    await act(async () => {
      ligne.props.onClick();
      ligne.props.onClick();
    });
    await fireEvent.press((await screen.findAllByRole('button', { name: /^Quintette/ })).at(-1)!);
    expect(await bouton(/^ESC, Quintette/)).toBeTruthy();
    expect(screen.queryByText(textes.choix.titre.esc)).toBeNull();
  });

  // Défaut 1 de la revue du 015 : retirer `.failing` une fois corrigé.
  it.failing('retour du téléphone pendant l’enregistrement d’un choix : on reste sur le build, la pièce y est', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    const finir = poseLente();
    await appuyer(/^Quintette/);
    await act(async () => router.back());
    await bouton(textes.menu.a11y);
    await finir();
    expect(await bouton(/^ESC, Quintette/)).toBeTruthy();
    expect(await lignesDe(id)).toEqual(['esc-2']);
  });

  it('build neuf quitté aussitôt après un choix : gardé, avec sa pièce', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await fireEvent.press(await choisirEsc());
    const piece = await bouton(/^Quatuor/);
    await act(async () => {
      piece.props.onClick();
      router.back();
      router.back();
    });
    expect(await bouton(/^Build du /)).toBeTruthy();
    const [build] = await builds();
    expect(await lignesDe(build.id)).toEqual(['esc-1']);
  });

  it('dupliquer, appuis répétés : une seule copie', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(textes.menu.a11y);
    await marteler(await bouton(textes.menu.dupliquer));
    expect(await screen.findByRole('header', { name: 'A (copie)' })).toBeTruthy();
    expect(await builds()).toHaveLength(2);
  });
});

describe('« Annuler » depuis la liste', () => {
  it('un remplacement : l’ancienne pièce revient dans le build', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await appuyer(/^Quintette/);
    await bouton(/^ESC, Quintette/);
    await appuyer(cal.liste.titre);
    await bouton(/^A,/);
    await appuyer(commun.annuler);
    await act(async () => {});
    expect(await lignesDe(id)).toEqual(['esc-1']);
  });

  // Défaut 2 de la revue du 015 : retirer `.failing` une fois corrigé.
  it.failing('la seule pièce d’un build neuf, retirée puis build quitté : « Annuler » ne finit pas en erreur', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await fireEvent.press(await choisirEsc());
    await appuyer(/^Quatuor/);
    await appuyer(/^ESC, Quatuor/);
    await appuyer(textes.choix.retirer.esc);
    await choisirEsc();
    await appuyer(cal.liste.titre);
    await screen.findByText(cal.liste.vide);
    const annuler = screen.queryByRole('button', { name: commun.annuler });
    if (annuler) await fireEvent.press(annuler);
    await act(async () => {});
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
  });
});

it('« Ajouter ma pièce », catégorie changée vers un rôle déjà pris : l’ancienne est remplacée, « Annuler » la remet', async () => {
  const id = await creer('A', ['fc', 'aio']);
  await ouvrirDepuisListe('A');
  await fireEvent.press(await bouton(`Choisir : ${cal.role.batterie}`));
  await appuyer(textes.choix.ma_piece);
  await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Ma carte');
  await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '5');
  await appuyer(/^Catégorie, /);
  await fireEvent.press(screen.getByRole('radio', { name: cat.categorie.fc }));
  await appuyer(perso.enregistrer);
  expect(await bouton(/^FC, Ma carte/)).toBeTruthy();
  expect(screen.getByText(textes.remplace.fc)).toBeTruthy();
  expect(await bouton(`Choisir : ${cal.role.batterie}`)).toBeTruthy();
  await appuyer(commun.annuler);
  expect(await bouton(/^FC, AIO/)).toBeTruthy();
  expect(await lignesDe(id)).toEqual(['aio']);
});

describe('échecs', () => {
  it.each(['supprimer', 'dupliquer'] as const)('%s : message, le build reste', async (action) => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(textes.menu.a11y);
    if (action === 'supprimer') await appuyer(textes.menu.supprimer);
    const dernier = await bouton(textes.menu[action]);
    mettreEnPanne();
    await fireEvent.press(dernier);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await bouton(/^ESC, Quatuor/)).toBeTruthy();
    mettreEnPanne(false);
    expect(await builds()).toHaveLength(1);
  });

  it('divers : message, la saisie reste ; puis réussite, une seule ligne', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^Ajouter un divers/);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Sangle');
    await fireEvent.changeText(screen.getByLabelText(`${textes.divers.poids}, g`), '6');
    mettreEnPanne();
    await appuyer(textes.divers.valider);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(perso.champ.nom).props.value).toBe('Sangle');
    mettreEnPanne(false);
    await appuyer(textes.divers.valider);
    expect(await bouton('Divers, Sangle, 6 grammes')).toBeTruthy();
    expect(await lignesDe(id)).toHaveLength(2);
  });
});

describe('rien de bon à la place d’un manque', () => {
  it('ESC introuvable sous une carte qui l’intègre : il reste « à choisir », dans le build et dans la liste', async () => {
    const autres = (['chassis', 'moteur', 'helice', 'batterie', 'camera'] as const).map((role): [Role, string] => [role, `${role}-1`]);
    await creer('A', ['fc', 'aio'], ['esc', 'disparu'], ...autres);
    await ouvrirEcran('/builds');
    await appuyer(/^A, .*À choisir : ESC$/);
    await bouton(`ESC, ${textes.piece.introuvable}`);
    expect(await screen.findByText('À choisir : ESC')).toBeTruthy();
    expect(screen.queryByText(textes.pieces_choisies)).toBeNull();
  });
});
