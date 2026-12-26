/** « Composer un build » (ticket 015), dans la vraie appli et sur une vraie base. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor, within } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES } from '@/catalogue/schema';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece, corrigerPiece, retirerPieceAjoutee } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, onglets, ouvrirEcran, passerDelaiAnnuler, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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

const { build: textes, cal, cat, perso, commun } = fr;
type Piece = (typeof CATEGORIES)[number];
const NOMS = { chassis: 'Cadre', moteur: 'Hélios 2207', helice: 'Trident', fc: 'Cerveau', esc: 'Quatuor', batterie: 'Lipo', camera: 'Œil', vtx: 'Onde', recepteur: 'Nano' };
const ROLES = Object.keys(NOMS) as Piece[];
const catalogue = chargeur.creerCatalogue([
  fichierFictif([
    moteurFictif({ id: 'moteur-1', nom: NOMS.moteur, poids_g: 31.6 }),
    ...ROLES.filter((role) => role !== 'moteur').map((role) => pieceMinimale(role, { id: `${role}-1`, nom: NOMS[role] })),
    ...ROLES.map((role) => pieceMinimale(role, { id: `${role}-2`, nom: `${NOMS[role]} bis`, poids_g: 7, classes: ['5po'] })),
    pieceMinimale('fc', { id: 'aio', nom: 'AIO', poids_g: 4.6, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } }),
    pieceMinimale('vtx', { id: 'video', nom: 'Unité vidéo', caracteristiques: { roles_integres: ['camera'] } }),
    pieceMinimale('esc', { id: 'esc-ancien', nom: 'Vieux', retiree: true }),
  ]),
]);

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const absent = (name: string | RegExp) => expect(screen.queryByRole('button', { name })).toBeNull();
const titre = (name: string) => screen.findByRole('header', { name });
const taper = (libelle: string, texte: string) => fireEvent.changeText(screen.getByLabelText(libelle), texte);
const choisirRole = (role: Piece) => bouton(`Choisir : ${cal.role[role]}`);
const builds = () => donnees.depots.builds.lister();
const lignesDe = async (id: string) =>
  (await donnees.depots.builds.listerPieces(id)).map(({ role, ref_id, libelle_divers }) => `${role} ${ref_id ?? libelle_divers}`);

async function creer(nom: string, ...pieces: [Role, string][]): Promise<string> {
  const { id } = await donnees.depots.builds.creer({ nom });
  for (const [role, ref_id] of pieces) await donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}
const divers = (id: string, libelle_divers = 'Sangle', poids_divers_g = 6) =>
  donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers, poids_divers_g, quantite: 1 });
async function ouvrir(id: string) {
  await ouvrirEcran(`/build/${id}`);
  await bouton(textes.menu.a11y);
}
/** Depuis la liste : c'est ainsi que l'on revient et que l'on quitte. */
async function ouvrirDepuisListe(nom: string) {
  await ouvrirEcran('/builds');
  await appuyer(new RegExp(`^${nom},`));
  await titre(nom);
  await bouton(textes.menu.a11y);
}
/** Ce que font le bouton et le geste retour du téléphone. */
const retourTelephone = () => act(async () => router.back());
/** Dates du téléphone, sans arrêter les minuteries. */
const nousSommesLe = (date: Date) =>
  jest.useFakeTimers({
    now: date,
    doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'nextTick', 'queueMicrotask', 'performance', 'hrtime', 'requestAnimationFrame', 'cancelAnimationFrame', 'requestIdleCallback', 'cancelIdleCallback'],
  });

prechargerAppli('/builds', '/plus/catalogue');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogue);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('liste', () => {
  it('aucun build : le message et « Nouveau build », rien d’autre', async () => {
    await ouvrirEcran('/builds');
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(await bouton(textes.nouveau)).toBeTruthy();
    expect(screen.queryByText(commun.pas_encore_disponible)).toBeNull();
  });

  it('dernier modifié d’abord ; jusqu’à 4 rôles nommés, puis leur nombre, ou « toutes choisies »', async () => {
    const tous = ROLES.map((role): [Role, string] => [role, `${role}-1`]);
    const quatre = await creer('Quatre', ...tous.slice(0, 5));
    await creer('Cinq', ...tous.slice(0, 4));
    await creer('Complet', ...tous);
    await donnees.depots.builds.modifier(quatre, { notes: 'x' });
    await ouvrirEcran('/builds');
    await bouton(/^Complet/);
    const rangs = screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel)).slice(0, 3);
    expect(rangs[0]).toMatch(/^Quatre, Modifié le .*, À choisir : batterie, caméra, VTX, récepteur$/);
    expect(rangs[1]).toMatch(/^Complet, .*, Toutes les pièces sont choisies$/);
    expect(rangs[2]).toMatch(/^Cinq, .*, À choisir : 5.pièces$/);
  });

  it('efface à l’ouverture un build jamais touché, laissé par un arrêt brutal', async () => {
    await creer('Oublié');
    await divers(await creer('Avec divers'));
    await ouvrirEcran('/builds');
    await bouton(/^Avec divers/);
    absent(/^Oublié/);
    expect(await builds()).toHaveLength(1);
  });

  it('base illisible : dit, puis « Réessayer » relit', async () => {
    await divers(await creer('A'));
    mettreEnPanne();
    await ouvrirEcran('/builds');
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    absent(textes.nouveau);
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await bouton(/^A,/)).toBeTruthy();
  });

  it('création impossible : message, la liste reste', async () => {
    await divers(await creer('A'));
    await ouvrirEcran('/builds');
    await bouton(/^A,/);
    mettreEnPanne();
    await appuyer(textes.nouveau);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await bouton(/^A,/)).toBeTruthy();
  });

  it('version diffusée : ni onglet ni écran de build', async () => {
    simulerVersionDiffusee();
    await lancerAppli();
    expect(onglets()).toEqual(['Plus']);
    await screen.unmount();
    const id = await creer('Secret', ['fc', 'aio']);
    await renderRouter('./app', { initialUrl: `/build/${id}` });
    await act(async () => {});
    expect(screen.queryByText('Secret')).toBeNull();
    expect(onglets()).toEqual(['Plus']);
  });
});

describe('nouveau build', () => {
  it('deux fois le même jour, avec une pièce : un numéro s’ajoute au nom', async () => {
    nousSommesLe(new Date(2026, 11, 25, 21, 4));
    await ouvrirEcran('/builds');
    for (const nom of ['Build du 25 déc.', 'Build du 25 déc. (2)']) {
      await appuyer(textes.nouveau);
      await titre(nom);
      await fireEvent.press(await choisirRole('esc'));
      await appuyer(/^Quatuor, /);
      await bouton('ESC, Quatuor, 5 grammes');
      await appuyer(cal.liste.titre);
      await bouton(new RegExp(`^${nom.replace(/[().]/g, '\\$&')},`));
    }
    expect((await builds()).map(({ nom }) => nom).sort()).toEqual(['Build du 25 déc.', 'Build du 25 déc. (2)']);
  });

  it.each([
    ['le bouton', () => appuyer(cal.liste.titre)],
    ['le retour du téléphone', retourTelephone],
  ])('quitté sans rien toucher par %s : effacé', async (_, quitter) => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await choisirRole('chassis');
    expect(await builds()).toHaveLength(1);
    await quitter();
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    expect(await builds()).toEqual([]);
  });

  it('une pièce choisie puis retirée : effacé aussi', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await fireEvent.press(await choisirRole('esc'));
    await appuyer(/^Quatuor, /);
    await appuyer('ESC, Quatuor, 5 grammes');
    await appuyer(textes.choix.retirer.esc);
    await choisirRole('esc');
    await appuyer(cal.liste.titre);
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    expect(await builds()).toEqual([]);
  });

  it('un seul divers : il reste', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await appuyer(/^Ajouter un divers/);
    await titre(textes.divers.ajouter);
    await taper(perso.champ.nom, 'Sangle');
    await taper(`${textes.divers.poids}, g`, '6');
    await appuyer(textes.divers.valider);
    await bouton('Divers, Sangle, 6 grammes');
    await appuyer(cal.liste.titre);
    expect(await bouton(/^Build du .*À choisir : 9.pièces$/)).toBeTruthy();
  });

  it('renommé et vide : il reste, même quitté pendant la saisie du nom', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await choisirRole('esc');
    await fireEvent.press(screen.getAllByRole('header').at(-1)!);
    await taper(perso.champ.nom, '  Projet  ');
    await appuyer(cal.liste.titre);
    expect(await bouton(/^Projet, /)).toBeTruthy();
    expect((await builds()).map(({ nom }) => nom)).toEqual(['Projet']);
  });

  it('deux appuis rapides : un seul build', async () => {
    await ouvrirEcran('/builds');
    const nouveau = await bouton(textes.nouveau);
    await act(async () => {
      nouveau.props.onClick?.();
      nouveau.props.onClick?.();
    });
    await choisirRole('esc');
    expect(await builds()).toHaveLength(1);
  });
});

describe('nom et menu', () => {
  const nommer = async (texte: string) => {
    await taper(perso.champ.nom, texte);
    await fireEvent(screen.getByLabelText(perso.champ.nom), 'blur');
  };

  it('toucher le nom le change ; vidé, il reprend l’ancien', async () => {
    const id = await creer('Ancien', ['esc', 'esc-1']);
    await ouvrir(id);
    await fireEvent.press(await titre('Ancien'));
    await nommer('Freestyle');
    await titre('Freestyle');
    await fireEvent.press(await titre('Freestyle'));
    await nommer('   ');
    await titre('Freestyle');
    expect((await donnees.depots.builds.lire(id))!.nom).toBe('Freestyle');
  });

  it('échec du renommage : message, le texte tapé reste', async () => {
    await ouvrir(await creer('Ancien', ['esc', 'esc-1']));
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.renommer);
    mettreEnPanne();
    await nommer('Neuf');
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(perso.champ.nom).props.value).toBe('Neuf');
  });

  it('dupliquer ouvre la copie ; la modifier ne change pas l’original', async () => {
    const id = await creer('Whoop', ['fc', 'aio'], ['esc', 'esc-1']);
    await divers(id);
    await donnees.depots.builds.modifier(id, { style_vol: 'course', poussee_saisie_g: 1500, poussee_saisie_pour: '-|-|-' });
    await ouvrirDepuisListe('Whoop');
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.dupliquer);
    await titre('Whoop (copie)');
    await appuyer(/^ESC, Quatuor/);
    await appuyer(/^Quatuor bis, /);
    await bouton('ESC, Quatuor bis, 7 grammes');

    const copie = (await builds()).find(({ nom }) => nom === 'Whoop (copie)')!;
    expect(copie).toMatchObject({ style_vol: 'course', poussee_saisie_g: 1500, poussee_saisie_pour: '-|-|-' });
    expect((await lignesDe(copie.id)).sort()).toEqual(['divers Sangle', 'esc esc-2', 'fc aio']);
    expect(await lignesDe(id)).toEqual(['fc aio', 'esc esc-1', 'divers Sangle']);
    // Le retour mène à la liste, pas à l'original.
    await appuyer(cal.liste.titre);
    expect(await bouton(/^Whoop, /)).toBeTruthy();
  });

  it('supprimer demande d’abord ; ni le quad ni la pièce du pilote ne partent', async () => {
    const perso_id = await ajouterPiece(donnees.depots, { categorie: 'esc', nom: 'À moi', marque: null, poids_g: 9, prix_centimes: null, caracteristiques: {} });
    const id = await creer('Whoop');
    await donnees.depots.builds.poserPiece(id, { role: 'esc', ref_type: 'perso', ref_id: perso_id, quantite: 1 });
    const quad = await donnees.depots.quads.creer({ nom: 'Q', build_origine_id: id }, []);
    await ouvrirDepuisListe('Whoop');
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    expect(screen.getByText("Supprimer « Whoop » ? C'est définitif. Tes fiches quad ne changent pas.")).toBeTruthy();
    await appuyer(commun.annuler);
    expect(await builds()).toHaveLength(1);
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    expect(await builds()).toEqual([]);
    expect(await donnees.depots.quads.lire(quad.id)).toMatchObject({ nom: 'Q' });
    expect(await donnees.depots.piecesPerso.lire(perso_id)).toMatchObject({ nom: 'À moi' });
  });
});

describe('choisir une pièce', () => {
  it('moteur : × 4 d’office, poids à l’unité, enregistré aussitôt, aucun total', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('moteur'));
    await titre(textes.choix.titre.moteur);
    await appuyer(/^Hélios 2207, Écureuil, 4S à 6S, 31,6 grammes$/);
    const ligne = await bouton('Moteurs, Hélios 2207, 4 × 31,6 grammes');
    expect(within(ligne).getByText('4\u00A0×\u00A031,6\u00A0g')).toBeTruthy();
    expect(await donnees.depots.builds.listerPieces(id)).toMatchObject([{ role: 'moteur', ref_type: 'catalogue', ref_id: 'moteur-1', quantite: 4 }]);
    expect(screen.queryByText(/126,4/)).toBeNull();
    // Première pièce de ce rôle : rien à annuler.
    absent(commun.annuler);
    // Appli tuée puis rouverte.
    await screen.unmount();
    await ouvrir(id);
    expect(await bouton('Moteurs, Hélios 2207, 4 × 31,6 grammes')).toBeTruthy();
  });

  it.each(ROLES)('%s : remplacer puis « Annuler », retirer puis « Annuler », avec les bons accords', async (role) => {
    const id = await creer('A', [role, `${role}-1`]);
    const [avant] = await donnees.depots.builds.listerPieces(id);
    const ligne = new RegExp(`^${textes.role[role]}, ${NOMS[role]},`);
    await ouvrir(id);
    await appuyer(ligne);
    await titre(textes.choix.titre[role]);
    await appuyer(new RegExp(`^${NOMS[role]} bis, `));
    expect(await screen.findByText(textes.remplace[role])).toBeTruthy();
    expect(await lignesDe(id)).toEqual([`${role} ${role}-2`]);
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await bouton(ligne);
    expect(await donnees.depots.builds.listerPieces(id)).toEqual([avant]);

    await appuyer(ligne);
    await appuyer(textes.choix.retirer[role]);
    expect(await screen.findByText(textes.retire[role])).toBeTruthy();
    await choisirRole(role);
    expect(await lignesDe(id)).toEqual([]);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await bouton(ligne);
    expect(await donnees.depots.builds.listerPieces(id)).toEqual([avant]);
  });

  it('la pièce du build est marquée ; la choisir à nouveau n’écrit rien', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    const avant = await donnees.depots.builds.lire(id);
    await ouvrir(id);
    await appuyer(/^ESC, Quatuor/);
    const marquee = await bouton(`Quatuor, 5 grammes, ${textes.choix.dans_ce_build}`);
    expect(marquee).toBeSelected();
    expect(screen.getAllByText(textes.choix.dans_ce_build)).toHaveLength(1);
    await fireEvent.press(marquee);
    await bouton('ESC, Quatuor, 5 grammes');
    absent(commun.annuler);
    expect(await donnees.depots.builds.lire(id)).toEqual(avant);
  });

  it('le « i » ouvre la fiche sans choisir ; « Choisir pour ce build » choisit et revient', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('esc'));
    const info = await bouton('Voir la fiche de Quatuor');
    expect(styleDe(info)).toMatchObject({ width: 48, height: 48 });
    expect(styleDe(await bouton('Quatuor, 5 grammes')).minHeight).toBeGreaterThanOrEqual(48);
    await fireEvent.press(info);
    await titre('Quatuor');
    expect(await lignesDe(id)).toEqual([]);
    await appuyer(textes.choix.titre.esc); // retour au choix
    await appuyer('Voir la fiche de Quatuor');
    await appuyer(textes.choix.valider);
    await bouton('ESC, Quatuor, 5 grammes');
    expect(await lignesDe(id)).toEqual(['esc esc-1']);
  });

  it('même filtre que le catalogue ; recherche sans résultat ; aucune pièce masquée', async () => {
    mockStockage.set('catalogue.taille', '5po');
    await ouvrir(await creer('A', ['chassis', 'chassis-1']));
    await fireEvent.press(await choisirRole('esc'));
    await bouton(/^Quatuor bis,/);
    absent(/^Quatuor, /);
    await taper(cat.recherche, 'zzz');
    expect(screen.getByText(cat.vide.texte_filtre)).toBeTruthy();
    await appuyer(cat.vide.toutes_tailles);
    await taper(cat.recherche, '');
    expect(await bouton(/^Quatuor, /)).toBeTruthy();
    expect(mockStockage.get('catalogue.taille')).toBe('toutes');
  });

  it.each(ROLES)('%s : rappel des cartes tout-en-un seulement s’il peut être intégré', async (role) => {
    await ouvrir(await creer('A'));
    await fireEvent.press(await choisirRole(role));
    await titre(textes.choix.titre[role]);
    const rappels = [textes.choix.rappel_esc, textes.choix.rappel_vtx, textes.choix.rappel_recepteur, textes.choix.rappel_camera];
    const attendu = (textes.choix as unknown as Record<string, string>)[`rappel_${role}`];
    expect(rappels.filter((texte) => screen.queryByText(texte))).toEqual(attendu ? [attendu] : []);
    expect(Boolean(attendu)).toBe(['esc', 'vtx', 'recepteur', 'camera'].includes(role));
  });

  it('échec : message, l’ancienne pièce reste ; puis réussite', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrir(id);
    await appuyer(/^ESC, Quatuor/);
    const autre = await bouton(/^Quatuor bis/);
    mettreEnPanne();
    await fireEvent.press(autre);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await bouton(/^Quatuor, .*Dans ce build$/)).toBeTruthy();
    mettreEnPanne(false);
    expect(await lignesDe(id)).toEqual(['esc esc-1']);
    await fireEvent.press(autre);
    expect(await bouton(/^ESC, Quatuor bis/)).toBeTruthy();
  });

  it('valeurs du pilote : le poids corrigé s’affiche, la référence reste celle du catalogue', async () => {
    await corrigerPiece(donnees.depots, 'moteur-1', { poids_g: 33.1 }, catalogue);
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('moteur'));
    await appuyer(/^Hélios 2207, .*Corrigée par toi, 33,1 grammes$/);
    expect(await bouton('Moteurs, Hélios 2207, Corrigée par toi, 4 × 33,1 grammes')).toBeTruthy();
    expect(await donnees.depots.builds.listerPieces(id)).toMatchObject([{ ref_type: 'catalogue', ref_id: 'moteur-1' }]);
  });

  it('corriger depuis la fiche : la valeur suit dans le choix, puis dans le build', async () => {
    await ouvrir(await creer('A'));
    await fireEvent.press(await choisirRole('esc'));
    await appuyer('Voir la fiche de Quatuor');
    await appuyer(cat.fiche.corriger);
    await waitFor(() => expect(screen.getByLabelText(`${cat.poids.unite}, g`)).toBeTruthy());
    await taper(`${cat.poids.unite}, g`, '12');
    await appuyer(perso.corriger.enregistrer);
    await appuyer(textes.choix.valider);
    expect(await bouton('ESC, Quatuor, Corrigée par toi, 12 grammes')).toBeTruthy();
  });
});

describe('ajouter ma pièce', () => {
  it('nom et catégorie repris ; la pièce créée est aussitôt choisie, à la place de l’ancienne', async () => {
    const id = await creer('A', ['esc', 'esc-1']);
    await ouvrir(id);
    await appuyer(/^ESC, Quatuor/);
    await taper(cat.recherche, 'Maison');
    await appuyer(cat.vide.ajouter);
    await titre(perso.ajouter);
    expect(screen.getByLabelText(perso.champ.nom).props.value).toBe('Maison');
    await taper(`${cat.poids.unite}, g`, '9');
    await appuyer(perso.enregistrer);
    expect(await bouton('ESC, Maison, Ma pièce, 9 grammes')).toBeTruthy();
    expect(await screen.findByText(textes.remplace.esc)).toBeTruthy();
    expect(await donnees.depots.builds.listerPieces(id)).toMatchObject([{ role: 'esc', ref_type: 'perso' }]);
    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    await bouton(/^ESC, Quatuor/);
    expect(mockStockage.has('brouillon.piece.ajout')).toBe(false);
  });

  it('catégorie changée dans le formulaire : la carte va dans son propre rôle', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('esc'));
    await appuyer(textes.choix.ma_piece);
    await titre(perso.ajouter);
    await taper(perso.champ.nom, 'Ma carte');
    await taper(`${cat.poids.unite}, g`, '5');
    await appuyer(/^Catégorie, /);
    await fireEvent.press(screen.getByRole('radio', { name: cat.categorie.fc }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'ESC' }));
    await appuyer(perso.enregistrer);
    expect(await bouton('FC, Ma carte, Ma pièce, 5 grammes')).toBeTruthy();
    expect(await bouton('ESC, Intégré à « Ma carte »')).toBeTruthy();
  });

  it('échec : rien n’est ajouté à moitié ; réessayer n’ajoute qu’une pièce', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('esc'));
    await appuyer(textes.choix.ma_piece);
    await titre(perso.ajouter);
    await taper(perso.champ.nom, 'Maison');
    await taper(`${cat.poids.unite}, g`, '9');
    // La pièce s'écrirait, mais pas sa pose : le build manque.
    await donnees.base.executer("CREATE TRIGGER refus BEFORE INSERT ON build_piece BEGIN SELECT RAISE(ABORT, 'refus'); END");
    await appuyer(perso.enregistrer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
    await donnees.base.executer('DROP TRIGGER refus');
    await appuyer(perso.enregistrer);
    await bouton('ESC, Maison, Ma pièce, 9 grammes');
    expect(await donnees.depots.piecesPerso.lireToutes()).toHaveLength(1);
  });
});

describe('une pièce, plusieurs rôles', () => {
  const integre = (role: Piece) => `${textes.role[role]}, Intégré à « AIO »`;

  it('AIO : trois lignes intégrées, sans poids ; retirée, elles repassent à « Choisir »', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await fireEvent.press(await choisirRole('fc'));
    await appuyer(/^AIO, /);
    for (const role of ['esc', 'vtx', 'recepteur'] as const) {
      const ligne = await bouton(integre(role));
      expect(within(ligne).queryByText(/\d.g$/)).toBeNull();
      expect(within(ligne).queryByText(textes.choisir)).toBeNull();
    }
    expect(screen.getByText('À choisir : 5\u00A0pièces')).toBeTruthy();
    for (const role of ['chassis', 'moteur', 'helice', 'batterie', 'camera'] as const) await choisirRole(role);

    await appuyer(/^FC, AIO/);
    await appuyer(textes.choix.retirer.fc);
    for (const role of ['fc', 'esc', 'vtx', 'recepteur'] as const) await choisirRole(role);
  });

  it('récepteur en plus : note, deux poids ; « Retirer… » l’enlève seul, « Annuler » le remet', async () => {
    const id = await creer('A', ['fc', 'aio']);
    await ouvrir(id);
    await appuyer(integre('recepteur'));
    await appuyer(/^Nano, /);
    await bouton('Récepteur, Nano, 5 grammes');
    await bouton('FC, AIO, 4,6 grammes');
    const note = '« AIO » intègre déjà un récepteur. Les deux sont à bord : les deux poids comptent.';
    expect(screen.getByText(note)).toBeTruthy();
    await appuyer('Retirer « Nano »');
    await bouton(integre('recepteur'));
    expect(screen.queryByText(note)).toBeNull();
    expect(await lignesDe(id)).toEqual(['fc aio']);
    expect(screen.getByText(textes.retire.recepteur)).toBeTruthy();
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await bouton('Récepteur, Nano, 5 grammes');
  });

  it('AIO retirée : le récepteur posé à part reste', async () => {
    const id = await creer('A', ['fc', 'aio'], ['recepteur', 'recepteur-1']);
    await ouvrir(id);
    await appuyer(/^FC, AIO/);
    await appuyer(textes.choix.retirer.fc);
    await choisirRole('esc');
    expect(await bouton('Récepteur, Nano, 5 grammes')).toBeTruthy();
    expect(await lignesDe(id)).toEqual(['recepteur recepteur-1']);
  });

  it('unité caméra et VTX : la caméra est intégrée', async () => {
    await ouvrir(await creer('A', ['vtx', 'video']));
    expect(await bouton('Caméra, Intégré à « Unité vidéo »')).toBeTruthy();
  });
});

describe('divers', () => {
  it('ajouter : nom vide et poids à 0 refusés, chacun avec son message', async () => {
    const id = await creer('A');
    await ouvrir(id);
    await appuyer(/^Ajouter un divers/);
    await titre(textes.divers.ajouter);
    await appuyer(textes.divers.valider);
    expect(screen.getByText(textes.divers.nom_manquant)).toBeTruthy();
    expect(screen.getByText(perso.poids.manquant)).toBeTruthy();
    await taper(`${textes.divers.poids}, g`, '0');
    expect(screen.getByText(perso.poids.invalide)).toBeTruthy();
    await taper(perso.champ.nom, ' GoPro et sangle ');
    await appuyer(textes.divers.valider);
    expect(await lignesDe(id)).toEqual([]);
    await taper(`${textes.divers.poids}, g`, '165,5');
    await appuyer(textes.divers.valider);
    expect(await bouton('Divers, GoPro et sangle, 165,5 grammes')).toBeTruthy();
    expect(await donnees.depots.builds.listerPieces(id)).toMatchObject([{ role: 'divers', quantite: 1, libelle_divers: 'GoPro et sangle', poids_divers_g: 165.5 }]);
  });

  it('modifier, puis retirer, puis « Annuler »', async () => {
    const id = await creer('A');
    await divers(id);
    await divers(id, 'Vis', 3);
    await ouvrir(id);
    await appuyer('Divers, Sangle, 6 grammes');
    await titre(textes.divers.modifier);
    expect(screen.getByLabelText(perso.champ.nom).props.value).toBe('Sangle');
    await taper(`${textes.divers.poids}, g`, '8');
    await appuyer(textes.divers.enregistrer);
    await appuyer('Divers, Sangle, 8 grammes');
    await appuyer(textes.divers.retirer);
    expect(await screen.findByText(textes.retire.divers)).toBeTruthy();
    expect(await lignesDe(id)).toEqual(['divers Vis']);
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    await bouton('Divers, Sangle, 8 grammes');
    expect(await lignesDe(id)).toHaveLength(2);
  });
});

describe('pièces introuvables, retirées ou non lues', () => {
  it('introuvable : dit sur sa ligne, même si la carte l’intègre ; retirée par le pilote, elle devient intégrée', async () => {
    const id = await creer('A', ['fc', 'aio'], ['esc', 'disparu']);
    await ouvrir(id);
    const ligne = `ESC, ${textes.piece.introuvable}`;
    expect(within(await bouton(ligne)).getByText(textes.choisir)).toBeTruthy();
    await bouton('FC, AIO, 4,6 grammes');
    expect(await lignesDe(id)).toHaveLength(2);
    await appuyer(ligne);
    await appuyer(textes.choix.retirer.esc);
    expect(await bouton('ESC, Intégré à « AIO »')).toBeTruthy();
    passerDelaiAnnuler();
    await appuyer(textes.retire['annuler.a11y']);
    expect(await bouton(ligne)).toBeTruthy();
  });

  it('retirée du catalogue : gardée dans le build ; sa fiche s’ouvre depuis le choix et le dit', async () => {
    await ouvrir(await creer('A', ['esc', 'esc-ancien']));
    await appuyer('ESC, Vieux, 5 grammes');
    await appuyer('Voir la fiche de Vieux');
    expect(await screen.findByText(cat.fiche.retiree)).toBeTruthy();
    absent(textes.choix.valider);
    await screen.unmount();
    // Dans un autre build, elle n'est plus proposée.
    await ouvrir(await creer('B'));
    await fireEvent.press(await choisirRole('esc'));
    await bouton(/^Quatuor, /);
    absent(/^Vieux/);
  });

  it('pièce du pilote retirée de ses pièces : gardée aussi', async () => {
    const ref_id = await ajouterPiece(donnees.depots, { categorie: 'esc', nom: 'À moi', marque: null, poids_g: 9, prix_centimes: null, caracteristiques: {} });
    const id = await creer('A');
    await donnees.depots.builds.poserPiece(id, { role: 'esc', ref_type: 'perso', ref_id, quantite: 1 });
    await retirerPieceAjoutee(donnees.depots, ref_id);
    await ouvrir(id);
    expect(await bouton('ESC, À moi, Ma pièce, 9 grammes')).toBeTruthy();
  });

  it.each(['/builds', '/build/id-1'])('%s, pièces du pilote non lues : erreur et « Réessayer », rien d’autre', async (adresse) => {
    await creer('A', ['fc', 'aio']); // id-1
    const lecture = jest.spyOn(donnees.depots.piecesPerso, 'lireToutes').mockRejectedValue(new Error('illisible'));
    await ouvrirEcran(adresse);
    expect(await screen.findByText(perso.erreur)).toBeTruthy();
    expect(screen.queryByText(/AIO|Toutes les pièces|À choisir/)).toBeNull();
    lecture.mockRestore();
    await appuyer(commun.reessayer);
    expect(await bouton(adresse === '/builds' ? /^A, / : /^FC, AIO/)).toBeTruthy();
  });

  it('build illisible : erreur, puis « Réessayer »', async () => {
    const id = await creer('A', ['fc', 'aio']);
    mettreEnPanne();
    await ouvrirEcran(`/build/${id}`);
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await bouton(/^FC, AIO/)).toBeTruthy();
  });

  it.each(['/build/absent', '/build/id-1/divers?ligne=absente', '/build/id-1/choisir/bidule', '/build/id-1/piece/absente'])(
    'lien périmé %s : ramène à un écran utile',
    async (adresse) => {
      await creer('A', ['fc', 'aio']);
      await ouvrirEcran(adresse);
      if (adresse === '/build/absent') expect(await bouton(textes.nouveau)).toBeTruthy();
      else expect(await bouton(/^FC, AIO/)).toBeTruthy();
    },
  );
});

it('build vide renommé ou incomplet : se rouvre à l’identique', async () => {
  const id = await creer('Projet', ['moteur', 'moteur-1'], ['camera', 'camera-1']);
  await divers(id);
  await ouvrir(id);
  const libelles = () => screen.getAllByRole('button').map((b) => b.props.accessibilityLabel as string);
  const avant = libelles();
  await screen.unmount();
  await ouvrir(id);
  expect(libelles()).toEqual(avant);
});

it('retour du téléphone depuis le choix : le build, inchangé', async () => {
  const id = await creer('A', ['esc', 'esc-1']);
  await ouvrir(id);
  await appuyer(/^ESC, Quatuor/);
  await titre(textes.choix.titre.esc);
  await retourTelephone();
  expect(await bouton(/^ESC, Quatuor/)).toBeTruthy();
  expect(await lignesDe(id)).toEqual(['esc esc-1']);
});

it('police agrandie : « Retirer… » suit la liste au lieu de la recouvrir, et marche', async () => {
  Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
  const id = await creer('A', ['esc', 'esc-1']);
  await ouvrir(id);
  await appuyer(/^ESC, Quatuor/);
  await bouton(/^Quatuor bis, /);
  const libelles = screen.getAllByRole('button').map((b) => b.props.accessibilityLabel as string);
  expect(libelles.at(-1)).toBe(textes.choix.retirer.esc);
  await appuyer(textes.choix.retirer.esc);
  await choisirRole('esc');
  expect(await lignesDe(id)).toEqual([]);
});

it.each([320, 412])('zones tactiles d’au moins 48, à %i de large et police × 2', async (width) => {
  Dimensions.set({ window: { width, height: 700, scale: 2, fontScale: 2 } });
  const id = await creer('A', ['fc', 'aio'], ['recepteur', 'recepteur-1']);
  await divers(id);
  await ouvrir(id);
  for (const element of screen.getAllByRole('button')) {
    const { minHeight = 0, height = 0 } = styleDe(element) as { minHeight?: number; height?: number };
    expect(Math.max(minHeight, height)).toBeGreaterThanOrEqual(48);
  }
});
