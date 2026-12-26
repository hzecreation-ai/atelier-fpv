/** Cas limites de « Composer un build » (ticket 015), ajoutés à la revue : gestes pressés, retours, échecs. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { BackHandler, Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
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

  // BUG-015, 1.
  it('retour du téléphone pendant l’enregistrement d’un choix : on reste sur le build, la pièce y est', async () => {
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

  it('même retour depuis la fiche ouverte pendant le choix : le choix reste, la pièce y est marquée', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await appuyer('Voir la fiche de Quintette');
    const finir = poseLente();
    await appuyer(textes.choix.valider);
    await act(async () => router.back());
    await finir();
    expect(await bouton(/^Quintette, .*Dans ce build$/)).toBeTruthy();
    expect(await lignesDe(id)).toEqual(['esc-2']);
  });

  it('même retour pendant l’ajout d’un divers ou d’une pièce : on reste sur le build', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^Ajouter un divers/);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Sangle');
    await fireEvent.changeText(screen.getByLabelText(`${textes.divers.poids}, g`), '6');
    const finir = poseLente();
    await appuyer(textes.divers.valider);
    await act(async () => router.back());
    await finir();
    expect(await bouton('Divers, Sangle, 6 grammes')).toBeTruthy();

    await fireEvent.press(await bouton(`Choisir : ${cal.role.camera}`));
    await appuyer(textes.choix.ma_piece);
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Œil');
    await fireEvent.changeText(screen.getByLabelText(`${cat.poids.unite}, g`), '5');
    let finirAjout = () => {};
    const vraie = donnees.depots.enTransaction;
    jest.spyOn(donnees.depots, 'enTransaction').mockImplementationOnce(async (operation) => {
      await new Promise<void>((resolve) => (finirAjout = resolve));
      return vraie(operation);
    });
    await appuyer(perso.enregistrer);
    await act(async () => {
      router.back();
      router.back();
    });
    await act(async () => finirAjout());
    expect(await bouton(/^Caméra, Œil/)).toBeTruthy();
    expect(await lignesDe(id)).toHaveLength(3);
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
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await act(async () => {});
    expect(await lignesDe(id)).toEqual(['esc-1']);
  });

  // BUG-015, 3.
  it('un retrait : la ligne du build se met à jour aussitôt', async () => {
    await creer('A', ['chassis', 'chassis-1'], ['moteur', 'moteur-1'], ['helice', 'helice-1'], ['batterie', 'batterie-1'], ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await appuyer(textes.choix.retirer.esc);
    await choisirEsc();
    await appuyer(cal.liste.titre);
    await bouton(/^A, .*À choisir : 5.pièces$/);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    expect(await bouton(/^A, .*À choisir : FC, caméra, VTX, récepteur$/)).toBeTruthy();
  });

  it('puis « Nouveau build » aussitôt : le build neuf n’est pas effacé par la mise à jour de la liste', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await appuyer(/^Quintette/);
    await bouton(/^ESC, Quintette/);
    await appuyer(cal.liste.titre);
    await bouton(/^A,/);
    passerDelaiAnnuler();
    const [annuler, nouveau] = [await bouton(commun.annuler), await bouton(textes.nouveau)];
    await act(async () => {
      annuler.props.onClick();
      nouveau.props.onClick();
    });
    await choisirEsc();
    expect(await builds()).toHaveLength(2);
  });

  // BUG-015, 2.
  it('la seule pièce d’un build neuf, retirée puis build quitté : « Annuler » ne finit pas en erreur', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await fireEvent.press(await choisirEsc());
    await appuyer(/^Quatuor/);
    await appuyer(/^ESC, Quatuor/);
    await appuyer(textes.choix.retirer.esc);
    await choisirEsc();
    await appuyer(cal.liste.titre);
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    const annuler = screen.queryByRole('button', { name: textes.retire['annuler.a11y'] });
    if (annuler) await fireEvent.press(annuler);
    await act(async () => {});
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
    // Le build revient avec sa pièce, et s'ouvre.
    await appuyer(/^Build du /);
    expect(await bouton(/^ESC, Quatuor/)).toBeTruthy();
    expect(await builds()).toHaveLength(1);
  });

  it('un build supprimé par le pilote ne revient pas', async () => {
    await creer('A', ['esc', 'esc-1']);
    await ouvrirDepuisListe('A');
    await appuyer(/^ESC, Quatuor/);
    await appuyer(textes.choix.retirer.esc);
    await choisirEsc();
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    await screen.findByText(cal.liste.vide);
    passerDelaiAnnuler();
    const annuler = screen.queryByRole('button', { name: textes.retire['annuler.a11y'] });
    if (annuler) await fireEvent.press(annuler);
    await act(async () => {});
    expect(await builds()).toEqual([]);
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
  passerDelaiAnnuler();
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

// BUG-015, 5.
describe('autre geste pendant « Supprimer » ou « Dupliquer »', () => {
  /** Retient l'écriture jusqu'à `finir()`. */
  function lente(methode: 'supprimer' | 'dupliquer') {
    const vraie = donnees.depots.builds[methode] as (...args: string[]) => Promise<never>;
    let finir = () => {};
    const attente = new Promise<void>((resolve) => (finir = resolve));
    jest.spyOn(donnees.depots.builds, methode).mockImplementation(async (...args: string[]) => {
      await attente;
      return vraie(...args);
    });
    return () => act(async () => finir());
  }
  async function supprimer() {
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
  }
  async function dupliquer() {
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.dupliquer);
  }
  const surListe = async () => {
    expect(await bouton(textes.nouveau)).toBeTruthy();
    expect(screen.queryByRole('button', { name: textes.menu.a11y })).toBeNull();
  };
  beforeEach(async () => {
    await creer('A', ['esc', 'esc-1']);
    await creer('B', ['esc', 'esc-1']);
  });

  it('retour pendant « Supprimer » : on reste sur la liste, sans le build', async () => {
    await ouvrirDepuisListe('A');
    const finir = lente('supprimer');
    await supprimer();
    await act(async () => router.back());
    await bouton(/^A,/);
    await finir();
    await surListe();
    expect(await bouton(/^B,/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^A,/ })).toBeNull();
  });

  it('retour, puis autre build ouvert pendant « Supprimer » : il reste ouvert', async () => {
    await ouvrirDepuisListe('A');
    const finir = lente('supprimer');
    await supprimer();
    await act(async () => router.back());
    await appuyer(/^B,/);
    await screen.findByRole('header', { name: 'B' });
    await finir();
    expect(await screen.findByRole('header', { name: 'B' })).toBeTruthy();
    expect(await bouton(textes.menu.a11y)).toBeTruthy();
  });

  it('choix ouvert pendant « Supprimer » : retour à la liste, jamais au build supprimé', async () => {
    await ouvrirDepuisListe('A');
    const finir = lente('supprimer');
    await supprimer();
    await appuyer(/^ESC, Quatuor/);
    await screen.findByRole('header', { name: textes.choix.titre.esc });
    await finir();
    await surListe();
    expect(screen.queryByRole('button', { name: /^A,/ })).toBeNull();
  });

  it('build ouvert par un lien, puis supprimé : la liste', async () => {
    const [{ id }] = await builds();
    await ouvrirEcran(`/build/${id}`);
    await supprimer();
    await surListe();
  });

  it('retour pendant « Dupliquer » : on reste sur la liste, avec la copie', async () => {
    await ouvrirDepuisListe('A');
    const finir = lente('dupliquer');
    await dupliquer();
    await act(async () => router.back());
    await bouton(/^A,/);
    await finir();
    await surListe();
    expect(await bouton(/^A \(copie\),/)).toBeTruthy();
    expect(await builds()).toHaveLength(3);
  });

  it('choix ouvert pendant « Dupliquer » : il reste ouvert, la copie est enregistrée', async () => {
    await ouvrirDepuisListe('A');
    const finir = lente('dupliquer');
    await dupliquer();
    await appuyer(/^ESC, Quatuor/);
    await screen.findByRole('header', { name: textes.choix.titre.esc });
    await finir();
    expect(await screen.findByRole('header', { name: textes.choix.titre.esc })).toBeTruthy();
    expect(await builds()).toHaveLength(3);
    await appuyer(commun.annuler);
    expect(await screen.findByRole('header', { name: 'A' })).toBeTruthy();
    // Le menu marche encore.
    await dupliquer();
    expect(await screen.findByRole('header', { name: 'A (copie)' })).toBeTruthy();
  });
});

// BUG-015, 4.
describe('fermer un divers', () => {
  const nom = () => screen.getByLabelText(perso.champ.nom);
  const poids = () => screen.getByLabelText(`${textes.divers.poids}, g`);
  const question = () => screen.queryByText(perso.abandon);
  let retourAndroid: () => Promise<void>;
  beforeEach(() => {
    let ecoute: (() => unknown) | undefined;
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, action) => {
      ecoute = action as unknown as typeof ecoute;
      return { remove: () => {} };
    });
    retourAndroid = () => act(async () => void ecoute?.());
  });
  async function ouvrirDivers() {
    const id = await creer('A');
    await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'Sangle', poids_divers_g: 6, quantite: 1 });
    await ouvrirDepuisListe('A');
    await appuyer('Divers, Sangle, 6 grammes');
    await screen.findByRole('header', { name: textes.divers.modifier });
    return id;
  }
  const FERMETURES: [string, () => Promise<unknown>][] = [
    ['la croix', () => appuyer(commun.annuler)],
    ['le retour d’Android', () => retourAndroid()],
  ];

  it.each(FERMETURES)('%s, rien de changé : fermé sans question, nouveau ou existant', async (_, fermer) => {
    await ouvrirDivers();
    await fireEvent.changeText(nom(), 'Autre');
    await fireEvent.changeText(nom(), 'Sangle');
    await fermer();
    expect(question()).toBeNull();
    await appuyer(/^Ajouter un divers/);
    await screen.findByRole('header', { name: textes.divers.ajouter });
    await fermer();
    expect(question()).toBeNull();
    expect(await bouton(textes.menu.a11y)).toBeTruthy();
  });

  it.each(FERMETURES)('%s, nom ou poids changé : question ; « Continuer » garde tout, « Abandonner » n’écrit rien', async (_, fermer) => {
    const id = await ouvrirDivers();
    const avant = await donnees.depots.builds.listerPieces(id);
    await fireEvent.changeText(poids(), '8,');
    await fermer();
    expect(question()).toBeTruthy();
    await appuyer(perso['abandon.non']);
    expect(question()).toBeNull();
    expect([nom().props.value, poids().props.value]).toEqual(['Sangle', '8,']);
    await fireEvent.changeText(poids(), '6');
    await fireEvent.changeText(nom(), 'Vis');
    await fermer();
    await appuyer(perso['abandon.oui']);
    expect(await bouton('Divers, Sangle, 6 grammes')).toBeTruthy();
    expect(await donnees.depots.builds.listerPieces(id)).toEqual(avant);
  });

  it('« Enregistrer » et « Retirer » : pas de question, même avec un retour pendant l’écriture', async () => {
    const id = await ouvrirDivers();
    await fireEvent.changeText(nom(), 'Vis');
    let finir = () => {};
    const vraie = donnees.depots.builds.modifierPiece;
    jest.spyOn(donnees.depots.builds, 'modifierPiece').mockImplementationOnce(async (...args) => {
      await new Promise<void>((resolve) => (finir = resolve));
      return vraie(...args);
    });
    await appuyer(textes.divers.enregistrer);
    await retourAndroid();
    expect(question()).toBeNull();
    await act(async () => finir());
    await appuyer('Divers, Vis, 6 grammes');
    await fireEvent.changeText(await screen.findByLabelText(perso.champ.nom), 'Écrou');
    await appuyer(textes.divers.retirer);
    await bouton(/^Ajouter un divers/);
    expect(question()).toBeNull();
    expect(await donnees.depots.builds.listerPieces(id)).toEqual([]);
  });

  it('échec d’enregistrement : la croix marche de nouveau, avec la question', async () => {
    await ouvrirDivers();
    await fireEvent.changeText(nom(), 'Vis');
    mettreEnPanne();
    await appuyer(textes.divers.enregistrer);
    await screen.findByText(commun.erreur_enregistrement);
    mettreEnPanne(false);
    await appuyer(commun.annuler);
    expect(question()).toBeTruthy();
  });
});
