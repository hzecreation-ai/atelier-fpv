/** Valider un build en quad, liste et fiche (ticket 020), dans la vraie appli et sur une vraie base. */
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, BackHandler, Dimensions, Platform, ScrollView } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { corrigerPiece } from '@/pieces';
import { ecrireJour } from '@/ui/nombres';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));

const { quad: textes, build, cal, cat, commun, atelier, bat, perso } = fr;
type Pieces = Partial<Record<Role, string>>;
/** « Freestyle 5 pouces 6S » de la planche. */
const FREESTYLE: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const VAPOR: Pieces = {
  ...FREESTYLE, chassis: 'chassis-geprc-vapor-d5', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', camera: 'camera-foxeer-mini-toothless-3',
};
const sauf = (pieces: Pieces, ...roles: Role[]): Pieces => Object.fromEntries(Object.entries(pieces).filter(([role]) => !roles.includes(role as Role)));

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lignes = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const lu = () => lignes().join('\n');
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const titre = (name: string) => screen.findByRole('header', { name });
const absent = (texte: string | RegExp) => expect(screen.queryByText(texte)).toBeNull();
const quads = () => donnees.depots.quads.lister();
const compterPieces = async () => (await donnees.base.lire('SELECT 1 FROM quad_piece')).length;
const retourTelephone = () => act(async () => router.back());

const poser = (id: string, role: Role, ref_id: string) => donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
async function creer(nom: string, pieces: Pieces, divers_g = 165) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref] of Object.entries(pieces)) await poser(id, role as Role, ref);
  if (divers_g) await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'GoPro et sangle', poids_divers_g: divers_g, quantite: 1 });
  return id;
}
async function ouvrirValidation(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/valider` });
  await titre(cal.bouton.valider_quad);
  await bouton(textes.valider.creer);
}
/** Valide et rend la fiche ouverte. */
async function valider(id: string) {
  await ouvrirValidation(id);
  await appuyer(textes.valider.creer);
  await bouton(textes.menu.a11y);
  return (await quads()).at(-1)!;
}
/** Ouvre le calendrier, fenêtre du téléphone sous Android, et y choisit une date. */
async function choisir(date: Date) {
  const appel = jest.replaceProperty(Platform, 'OS', 'android');
  await appuyer(new RegExp(`^${textes.champ.date}(, |$)`));
  appel.restore();
  const [reglages] = jest.mocked(DateTimePickerAndroid.open).mock.calls.at(-1)!;
  await act(async () => reglages.onValueChange?.({} as never, date));
}
async function ouvrirFiche(id: string) {
  await renderRouter('./app', { initialUrl: `/quad/${id}` });
  await bouton(textes.menu.a11y);
}
async function abimer(quadId: string, role: Role) {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer("UPDATE quad_piece SET instantane = '{abîmé' WHERE quad_id = ? AND role = ?", [quadId, role]);
}

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  jest.mocked(DateTimePickerAndroid.open).mockClear();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('valider un build', () => {
  it('depuis le menu : tout est rempli, un appui crée la fiche ; le retour mène à la liste, le build est intact', async () => {
    const id = await creer('Freestyle 5 pouces 6S', FREESTYLE);
    const avant = await donnees.depots.builds.listerPieces(id);
    await ouvrirEcran('/builds');
    await appuyer(/^Freestyle 5 pouces 6S, /);
    await appuyer(build.menu.a11y);
    await appuyer(cal.bouton.valider_quad);
    await bouton(textes.valider.creer);
    expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Freestyle 5 pouces 6S');
    expect(lu()).toContain(`${textes.poids.titre}\n494,2 g\nestimation\n${build.pieces_choisies}\n8 contrôles OK`);
    for (const texte of [textes.valider.alertes, textes.valider.non_verifie, textes.valider.voir_alertes, textes.valider.voir_controles]) absent(texte);

    await appuyer(textes.valider.creer);
    await titre(textes.pieces.titre);
    expect(screen.getByText(textes.cree)).toBeTruthy();
    expect(lu()).toContain('697,2 g');
    const [quad] = await quads();
    expect(quad).toMatchObject({ nom: 'Freestyle 5 pouces 6S', build_origine_id: id, date_construction: ecrireJour(new Date()) });
    expect(await donnees.depots.builds.listerPieces(id)).toEqual(avant);

    await retourTelephone();
    await titre(atelier.liste.titre);
    expect(await bouton(/^Freestyle 5 pouces 6S, Construit le .*, Poids sans batterie, 494,2 grammes, estimation$/)).toBeTruthy();
  });

  it('depuis les résultats : bouton principal seulement quand rien d’autre n’est à faire', async () => {
    const fond = (nom: string) => styleDe(screen.getByRole('button', { name: nom })).backgroundColor;
    for (const [pieces, principal] of [[FREESTYLE, true], [sauf(FREESTYLE, 'helice'), false]] as const) {
      const id = await creer('A', pieces);
      await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
      await bouton(cal.bouton.valider_quad);
      expect(fond(cal.bouton.valider_quad) !== fond(build.comparer)).toBe(principal);
      await appuyer(cal.bouton.valider_quad);
      await bouton(textes.valider.creer);
      await screen.unmount();
    }
  });

  it('double appui : une seule fiche', async () => {
    await ouvrirValidation(await creer('A', FREESTYLE));
    const creerFiche = screen.getByRole('button', { name: textes.valider.creer });
    await act(async () => {
      creerFiche.props.onClick();
      creerFiche.props.onClick();
    });
    await titre(textes.pieces.titre);
    // Un troisième, tardif, sur l'écran déjà quitté.
    await act(async () => creerFiche.props.onClick());
    expect(await quads()).toHaveLength(1);
  });

  it('alertes rouges : comptées par niveau, expliquées, jamais bloquantes ; « Voir les alertes » ramène à la saisie', async () => {
    await ouvrirValidation(await creer('Vapor', sauf(VAPOR, 'recepteur'), 0));
    expect(lu()).toMatch(/1 bloquant probable\n(\d à vérifier\n)?\d non vérifiés?\n/);
    expect(screen.getByText(textes.valider.alertes)).toBeTruthy();
    absent(textes.valider.non_verifie);
    absent(textes.valider.voir_controles);
    absent(/contrôles? OK/);
    expect(lu()).toContain('Non compté : récepteur');
    expect(lu()).toContain(`À choisir : récepteur\n${textes.valider.incomplet}`);
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'Le rouge');
    await appuyer(textes.valider.voir_alertes);
    await titre(cal.alertes.titre);
    // « Valider en quad » des résultats y revient aussi, sans ouvrir une seconde validation.
    await appuyer(cal.bouton.valider_quad);
    await waitFor(() => expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Le rouge'));
    await appuyer(textes.valider.voir_alertes);
    await titre(cal.alertes.titre);
    await appuyer(cal.nav.retour);
    await waitFor(() => expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Le rouge'));
    await appuyer(textes.valider.creer);
    await titre('Le rouge');
    expect(await quads()).toHaveLength(1);
  });

  it('« Voir les alertes » ouvre les résultats à « Compatibilité », une seule fois', async () => {
    const defiler = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockImplementation((() => {}) as never);
    await ouvrirValidation(await creer('Vapor', VAPOR));
    await appuyer(textes.valider.voir_alertes);
    const bloc = (await screen.findByText(cal.alertes.titre)).parent!;
    for (const y of [640, 700]) await fireEvent(bloc, 'layout', { nativeEvent: { layout: { x: 0, y, width: 372, height: 900 } } });
    expect(defiler.mock.calls).toEqual([[{ y: 640, animated: false }]]);
  });

  it('non vérifiés seulement : le texte qui dit que ce n’est pas un OK', async () => {
    await ouvrirValidation(await creer('A', { ...FREESTYLE, batterie: 'batterie-geprc-storm2-0-6s-850' }));
    expect(screen.getByText(textes.valider.non_verifie)).toBeTruthy();
    absent(textes.valider.alertes);
    absent(textes.valider.voir_alertes);
    absent(/contrôles? OK/);
    // « Voir les contrôles » : même destination, et la saisie est gardée.
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'Gardé');
    await choisir(new Date(2026, 0, 5));
    await appuyer(textes.valider.voir_controles);
    await titre(cal.alertes.titre);
    await appuyer(cal.nav.retour);
    expect(await bouton(/^Date de construction, 5.janvier 2026$/)).toBeTruthy();
    expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Gardé');
  });

  it('build vide : « Aucune pièce choisie », et la fiche se crée', async () => {
    await ouvrirValidation(await creer('Vide', {}, 0));
    expect(lu()).toContain(`${textes.valider.vide}\nÀ choisir : 9 pièces`);
    expect(screen.getByText('8 non vérifiés')).toBeTruthy();
    expect(await bouton(textes.valider.voir_controles)).toBeTruthy();
    await appuyer(textes.valider.creer);
    await titre('Vide');
    expect(lignes().filter((l) => l === textes.role.vide)).toHaveLength(9);
    expect(await quads()).toHaveLength(1);
  });

  it('nom déjà pris : (2), puis (3) ; nom vide refusé ; date future refusée, effacée acceptée', async () => {
    const id = await creer('Hibou', FREESTYLE);
    for (const nom of ['hibou', 'Hibou (2)']) await donnees.depots.quads.creer({ nom });
    await ouvrirValidation(id);
    const nom = () => screen.getByLabelText(textes.champ.nom);
    expect(nom().props.value).toBe('Hibou (3)');
    await fireEvent.changeText(nom(), '  ');
    await appuyer(textes.valider.creer);
    expect(screen.getByText(textes.nom_manquant)).toBeTruthy();
    await fireEvent.changeText(nom(), 'Chouette');
    absent(textes.nom_manquant);

    const demain = new Date();
    demain.setDate(demain.getDate() + 1);
    await choisir(demain);
    expect(screen.getByText(textes['date.future'])).toBeTruthy();
    await appuyer(textes.valider.creer);
    expect(await quads()).toHaveLength(2);
    await appuyer(bat.ajout.achat_effacer);
    absent(textes['date.future']);
    await appuyer(textes.valider.creer);
    await titre('Chouette');
    expect(screen.getByText(textes.date_inconnue)).toBeTruthy();
  });

  it('panne pendant la création : rien n’est créé, c’est dit, puis réussite', async () => {
    await ouvrirValidation(await creer('A', FREESTYLE));
    mettreEnPanne();
    await appuyer(textes.valider.creer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    mettreEnPanne(false);
    // Au milieu des pièces : la fiche commencée est défaite.
    await donnees.base.executerScript("CREATE TRIGGER panne BEFORE INSERT ON quad_piece WHEN NEW.role = 'vtx' BEGIN SELECT RAISE(ABORT, 'disque plein'); END");
    await appuyer(textes.valider.creer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect([await quads(), await compterPieces()]).toEqual([[], 0]);
    await donnees.base.executerScript('DROP TRIGGER panne');
    await appuyer(textes.valider.creer);
    await titre(textes.pieces.titre);
    expect([(await quads()).length, await compterPieces()]).toEqual([1, 10]);
  });

  it('quads illisibles à l’ouverture : l’erreur, puis « Réessayer »', async () => {
    const id = await creer('A', FREESTYLE);
    const panne = jest.spyOn(donnees.depots.quads, 'lister').mockRejectedValue(new Error('illisible'));
    await renderRouter('./app', { initialUrl: `/build/${id}/valider` });
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    panne.mockRestore();
    await appuyer(commun.reessayer);
    expect(await bouton(textes.valider.creer)).toBeTruthy();
  });
});

describe('pièces introuvables', () => {
  it('deux : nommées d’un coup, rien ne se crée ; l’une choisie, l’autre retirée puis « Annuler », sans perdre la saisie', async () => {
    const id = await creer('A', { vtx: 'disparu', ...sauf(FREESTYLE, 'vtx'), camera: 'disparue' });
    await ouvrirValidation(id);
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'Gardé');
    expect(screen.getByText(textes.valider.introuvable_other.replace('{{roles}}', 'caméra, VTX'))).toBeTruthy();
    expect(screen.getByLabelText(`${textes.poids.titre}, ${commun.donnee_manquante}`)).toBeTruthy();
    expect(await bouton(textes.valider.voir_controles)).toBeTruthy();
    absent(new RegExp(`À choisir|${build.pieces_choisies}|contrôles? OK`));
    await appuyer(textes.valider.creer);
    expect(await quads()).toHaveLength(0);

    await appuyer('Choisir : VTX');
    await fireEvent.changeText(await screen.findByLabelText(cat.recherche), 'TX Ultra');
    await appuyer(/^TX Ultra/);
    await bouton(textes.valider.creer);
    expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Gardé');
    expect(screen.getByText(textes.valider.introuvable_one.replace('{{roles}}', 'caméra'))).toBeTruthy();

    await appuyer(build.choix.retirer.camera);
    await waitFor(() => absent(textes.valider['introuvable.titre']));
    expect(screen.getByText(build.retire.camera)).toBeTruthy();
    // La croix de l'écran montre le même mot, mais ne se lit pas pareil.
    expect(screen.getAllByRole('button', { name: commun.annuler })).toHaveLength(1);
    passerDelaiAnnuler();
    await appuyer(build.retire['annuler.a11y']);
    expect(await screen.findByText(textes.valider['introuvable.titre'])).toBeTruthy();
    await appuyer(build.choix.retirer.camera);
    await waitFor(() => absent(textes.valider['introuvable.titre']));
    await appuyer(textes.valider.creer);
    await titre('Gardé');
    const [quad] = await quads();
    expect((await donnees.depots.quads.listerPieces(quad.id)).lignes.map(({ role }) => role)).not.toContain('camera');
  });

  it('retirée, puis « Annuler » du haut par erreur : la confirmation tient ses 6 s sur le build, et remet la pièce', async () => {
    const id = await creer('A', { ...FREESTYLE, camera: 'disparue' });
    const cameras = async () => (await donnees.depots.builds.listerPieces(id)).filter(({ role }) => role === 'camera').length;
    const attendre = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
    const retirerPuisQuitter = async () => {
      await ouvrirValidation(id);
      await appuyer(build.choix.retirer.camera);
      await screen.findByText(build.retire.camera);
      await attendre(3000);
      await appuyer(commun.annuler);
      await bouton(build.menu.a11y);
      expect(await cameras()).toBe(0);
    };
    await retirerPuisQuitter();
    await attendre(2000);
    await appuyer(build.retire['annuler.a11y']);
    await waitFor(() => absent(build.retire.camera));
    expect(await bouton(/^Caméra, /)).toBeTruthy();
    expect(await cameras()).toBe(1);
    await screen.unmount();

    await retirerPuisQuitter();
    expect(screen.getByText(build.retire.camera)).toBeTruthy();
    await attendre(3500);
    absent(build.retire.camera);
  });

  it('« Créer la fiche quad » sur deux lignes : la confirmation se pose au-dessus', async () => {
    await ouvrirValidation(await creer('A', { ...FREESTYLE, camera: 'disparue' }));
    await fireEvent((await bouton(textes.valider.creer)).parent!, 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 280, height: 112 } } });
    await appuyer(build.choix.retirer.camera);
    const bande = (await screen.findByText(build.retire.camera)).parent!;
    expect(Number(styleDe(bande).bottom)).toBeGreaterThanOrEqual(112 + 24);
  });

  it('ESC introuvable, carte qui l’intègre : ni poids, ni OK, ni fiche', async () => {
    const carte = chargerCatalogue().pieces.find((p) => p.categorie === 'fc' && (p.caracteristiques as { roles_integres?: string[] }).roles_integres?.includes('esc'))!.id;
    await ouvrirValidation(await creer('A', { ...FREESTYLE, fc: carte, esc: 'disparu' }));
    expect(screen.getByLabelText(`${textes.poids.titre}, ${commun.donnee_manquante}`)).toBeTruthy();
    absent(/contrôles? OK/);
    await appuyer(textes.valider.creer);
    expect(await quads()).toHaveLength(0);
  });

  it('récepteur introuvable, 8 contrôles OK : aucun OK affiché ; batterie introuvable : le poids sans elle reste', async () => {
    await ouvrirValidation(await creer('A', { ...FREESTYLE, recepteur: 'disparu' }));
    absent(/contrôles? OK|non vérifiés?$/);
    await screen.unmount();
    await ouvrirValidation(await creer('B', { ...FREESTYLE, batterie: 'disparue' }));
    expect(screen.getByLabelText(`${textes.poids.titre}, 494,2 g, estimation`)).toBeTruthy();
    expect(screen.getByText(textes.valider['introuvable.titre'])).toBeTruthy();
  });

  it('caméra introuvable : l’alerte rouge entre les autres pièces reste comptée', async () => {
    await ouvrirValidation(await creer('A', { ...VAPOR, camera: 'disparue' }));
    expect(screen.getByText(/bloquants? probables?/)).toBeTruthy();
    expect(screen.getByText(textes.valider.alertes)).toBeTruthy();
  });

  it('pièce perdue juste avant l’appui : rien n’est créé, le bloc apparaît et se lit, la saisie reste', async () => {
    const lire = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    const id = await creer('A', FREESTYLE);
    await ouvrirValidation(id);
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'Gardé');
    await poser(id, 'vtx', 'disparu');
    lire.mockClear();
    await appuyer(textes.valider.creer);
    expect(await screen.findByText(textes.valider['introuvable.titre'])).toBeTruthy();
    expect(lire.mock.calls.map(([, type]) => type)).toEqual(['focus']);
    expect(screen.getByLabelText(textes.champ.nom).props.value).toBe('Gardé');
    expect(await quads()).toHaveLength(0);
  });
});

describe('fiche', () => {
  it('ne change ni avec une correction du catalogue, ni avec le build modifié puis supprimé', async () => {
    const id = await creer('A', FREESTYLE);
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { poids_g: 31.6, prix_centimes: 2490 });
    const quad = await valider(id);
    const avant = lectures();
    expect(avant).toContain('Prix des pièces, 99,60 €, Prix incomplet : 8 pièces sans prix');
    expect(avant).toContain('Moteurs, XING2 2207 1855KV, 4 × 31,6 grammes');
    await screen.unmount();
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { poids_g: 50, prix_centimes: 1 });
    await poser(id, 'esc', VAPOR.esc!);
    await donnees.depots.builds.supprimer(id);
    await ouvrirFiche(quad.id);
    // Sans la confirmation, encore affichée la première fois.
    expect(lectures()).toEqual(avant.filter((l) => l !== commun.annuler && l !== 'Fiche quad créée'));
    expect(lu()).toContain('494,2 g');
    expect(lu()).toContain('697,2 g');
  });

  it('ordre du build, batterie prévue en dernier, rôle intégré ; ni poussée, ni temps de vol, ni alerte', async () => {
    await valider(await creer('A', VAPOR));
    const roles = lectures().map((l) => l.split(', ')[0]).filter((l) => [...Object.values(build.role), textes.role.batterie].includes(l));
    expect(roles).toEqual(['Châssis', 'Moteurs', 'Hélices', 'FC', 'ESC', 'Caméra', 'VTX', 'Récepteur', 'Divers', 'Batterie prévue']);
    expect(lu()).not.toMatch(/Poussée|Temps de vol|:1|bloquant|vérifi|OK/);
  });

  it('sous « Pièces », sans appui : la compatibilité n’est pas contrôlée, en texte secondaire (062)', async () => {
    const verifier = () => {
      const l = lignes();
      expect(l[l.indexOf(textes.pieces.titre) + 1]).toBe(textes.pieces.sans_controle);
      const { color } = styleDe(screen.getByText(textes.pieces.sans_controle));
      expect(color).toBe(styleDe(screen.getByText(textes.date_inconnue)).color);
    };
    const { id } = await donnees.depots.quads.creer({ nom: 'Sans build' });
    await ouvrirFiche(id);
    verifier();
    await screen.unmount();
    const quad = await valider(await creer('A', VAPOR));
    await donnees.depots.quads.modifier(quad.id, { date_construction: null });
    await screen.unmount();
    await ouvrirFiche(quad.id);
    verifier();
  });

  it('poids inconnu : « Donnée manquante » et la pièce citée, une fois ; récepteur absent : « Non compté »', async () => {
    const instantane = (nom: string, poids_g?: number) => ({ nom, ...(poids_g && { poids_g }) });
    const piece = (role: Role, nom: string, poids_g?: number) => ({ role, ref_type: 'catalogue', ref_id: nom, quantite: 1, instantane: instantane(nom, poids_g) }) as const;
    const base = [piece('moteur', 'M', 10), piece('helice', 'H', 1), piece('fc', 'F', 5), piece('esc', 'E', 5), piece('camera', 'K', 1), piece('vtx', 'V', 1)];
    const sansPoids = await donnees.depots.quads.creer({ nom: 'Recollé' }, [piece('chassis', 'Châssis recollé'), ...base]);
    await ouvrirFiche(sansPoids.id);
    expect(lignes().filter((l) => l === 'châssis « Châssis recollé » : poids')).toHaveLength(1);
    expect(lignes().filter((l) => l === 'batterie : pièce non choisie')).toHaveLength(1);
    expect(lectures()).toContain('Châssis, Châssis recollé, Donnée manquante');
    expect(lu()).toContain(textes.prix.manquant);
    await screen.unmount();
    const complet = await donnees.depots.quads.creer({ nom: 'Complet' }, [piece('chassis', 'C', 100), ...base]);
    await ouvrirFiche(complet.id);
    expect(lu()).toContain('156 g\nestimation\nNon compté : récepteur');
  });

  it.each(['esc', 'batterie', 'divers'] as const)('%s illisible : le reste s’affiche, sans aucun total', async (role) => {
    await corrigerPiece(donnees.depots, FREESTYLE.moteur!, { prix_centimes: 2490 });
    const quad = await valider(await creer('A', FREESTYLE));
    await screen.unmount();
    await abimer(quad.id, role);
    await ouvrirFiche(quad.id);
    expect(screen.getByText('1 pièce illisible')).toBeTruthy();
    expect(screen.getByText(textes.pieces['illisibles.aide_one'])).toBeTruthy();
    expect(screen.getByText(textes.pieces.sans_controle)).toBeTruthy();
    expect(lectures().filter((l) => l.endsWith(`, ${textes.piece.illisible}, Remplacer`))).toHaveLength(1);
    expect(lectures()).toContain('Moteurs, XING2 2207 1855KV, 4 × 31,6 grammes');
    expect(lectures().filter((l) => /^(Poids|Calculé|Prix)/.test(l))).toEqual([
      'Calculé, Donnée manquante', 'Calculé avec la batterie prévue, Donnée manquante', 'Prix des pièces, Donnée manquante',
    ]);
    absent(/€/);
    absent(textes.prix.manquant);
    await retourListe();
    expect(await bouton(new RegExp(`${textes.liste.poids_manquant}$`))).toBeTruthy();
  });
  const retourListe = async () => {
    await screen.unmount();
    await ouvrirEcran('/atelier');
  };

  it('deux pièces illisibles : accordé, et l’action demandée est là', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    await screen.unmount();
    for (const role of ['esc', 'vtx'] as const) await abimer(quad.id, role);
    await ouvrirFiche(quad.id);
    expect(screen.getByText('2 pièces illisibles')).toBeTruthy();
    expect(screen.getByText('Leurs données sont abîmées. Le poids et le prix ne peuvent pas être calculés. Remplace-les pour les retrouver.')).toBeTruthy();
    expect(screen.getAllByText('Remplacer')).toHaveLength(2);
  });

  it('divers à la copie vide, laissée par une sauvegarde : illisible, donc aucun total', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    await screen.unmount();
    await donnees.base.executer("UPDATE quad_piece SET instantane = '{}' WHERE role = 'divers'");
    await ouvrirFiche(quad.id);
    expect(lectures()).toContain('Divers, Pièce illisible, Remplacer');
    expect(lectures().filter((l) => /^(Poids|Calculé|Prix)/.test(l) && !l.includes('Donnée manquante'))).toEqual([]);
  });

  it('renommer : enregistré, vide refusé, gardé en quittant ; panne dite', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    const nomEnBase = async () => (await donnees.depots.quads.lire(quad.id))!.nom;
    const renommer = async (nom: string) => {
      await appuyer(textes.menu.a11y);
      await appuyer(build.menu.renommer);
      await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), nom);
    };
    const finir = () => fireEvent(screen.getByLabelText(textes.champ.nom), 'blur');
    await renommer('Chouette');
    await finir();
    await titre('Chouette');
    await renommer(' ');
    await finir();
    expect(screen.getByText(textes.nom_manquant)).toBeTruthy();
    expect(await nomEnBase()).toBe('Chouette');
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'Hibou');
    mettreEnPanne();
    await finir();
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    mettreEnPanne(false);
    await retourTelephone();
    expect(await bouton(/^Hibou, /)).toBeTruthy();
    expect(await nomEnBase()).toBe('Hibou');
  });

  it('modifier la date : aussitôt enregistrée ; future refusée ; effacée ; panne dite', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    const enBase = async () => (await donnees.depots.quads.lire(quad.id))!.date_construction;
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.date);
    await choisir(new Date(2026, 0, 1));
    expect(await screen.findByText('Construit le 1er janv. 2026')).toBeTruthy();
    expect(await enBase()).toBe('2026-01-01');
    await choisir(new Date(2999, 0, 1));
    expect(await screen.findByText(textes['date.future'])).toBeTruthy();
    expect(await enBase()).toBe('2026-01-01');
    mettreEnPanne();
    await appuyer(bat.ajout.achat_effacer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    mettreEnPanne(false);
    await choisir(new Date(2026, 0, 2));
    await appuyer(bat.ajout.achat_effacer);
    await appuyer(commun.fermer);
    expect(await screen.findByText(textes.date_inconnue)).toBeTruthy();
    expect(await enBase()).toBeNull();
  });

  it.each([
    ['2026-10-03T12:00:00.000Z', 'Construit le 3 oct. 2026', /^Date de construction, 3.octobre 2026$/],
    ['hier', textes.date_inconnue, `${textes.champ.date}, ${commun.ajouter}`],
    ['1', textes.date_inconnue, `${textes.champ.date}, ${commun.ajouter}`],
  ])('date « %s » en base : la même dans la fiche et le menu ; ouvrir et fermer ne la change pas', async (date_construction, fiche, menu) => {
    const quad = await donnees.depots.quads.creer({ nom: 'A', date_construction });
    await ouvrirFiche(quad.id);
    expect(screen.getByText(fiche)).toBeTruthy();
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.date);
    expect(await bouton(menu)).toBeTruthy();
    await appuyer(commun.fermer);
    expect((await donnees.depots.quads.lire(quad.id))!.date_construction).toBe(date_construction);
  });

  it('suppression échouée pendant un renommage : le nom saisi est gardé en quittant', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    await appuyer(textes.menu.a11y);
    await appuyer(build.menu.renommer);
    await fireEvent.changeText(screen.getByLabelText(textes.champ.nom), 'B');
    mettreEnPanne();
    await appuyer(textes.menu.a11y);
    await appuyer(textes.menu.supprimer);
    await appuyer(textes.menu.supprimer);
    await screen.findByText(/^Suppression impossible/);
    mettreEnPanne(false);
    await retourTelephone();
    expect(await bouton(/^B, /)).toBeTruthy();
    expect((await donnees.depots.quads.lire(quad.id))!.nom).toBe('B');
  });

  it('notes : enregistrées pendant la frappe, retrouvées ; panne : le dire, et ne pas quitter sans demander', async () => {
    const quad = await valider(await creer('A', FREESTYLE));
    const enBase = async () => (await donnees.depots.quads.lire(quad.id))!.notes;
    await appuyer(textes.notes.ajouter);
    const champ = await screen.findByLabelText(textes.notes.titre);
    await fireEvent.changeText(champ, 'Fils du VTX refaits.');
    // Sans rien toucher d'autre : l'enregistrement part seul.
    await act(async () => jest.advanceTimersByTime(300));
    expect(await enBase()).toBe('Fils du VTX refaits.');
    // Quitté avant les 300 ms.
    await fireEvent.changeText(champ, 'Fils du VTX refaits.\nAntenne à changer.');
    await appuyer(cal.nav.retour);
    expect(await bouton(textes.notes.modifier)).toBeTruthy();
    expect(lu()).toContain('Fils du VTX refaits.\nAntenne à changer.');
    await screen.unmount();

    await ouvrirFiche(quad.id);
    await appuyer(textes.notes.modifier);
    await fireEvent.changeText(await screen.findByLabelText(textes.notes.titre), 'Perdu ?');
    mettreEnPanne();
    await appuyer(cal.nav.retour);
    expect(await screen.findByText(perso.abandon)).toBeTruthy();
    expect(screen.getByText(commun.erreur_enregistrement)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    mettreEnPanne(false);
    await appuyer(cal.nav.retour);
    await bouton(textes.notes.modifier);
    expect(await enBase()).toBe('Perdu ?');
    await appuyer(textes.notes.modifier);
    await fireEvent.changeText(await screen.findByLabelText(textes.notes.titre), ' ');
    await appuyer(cal.nav.retour);
    expect(await bouton(textes.notes.ajouter)).toBeTruthy();
    expect(await enBase()).toBeNull();
  });

  it('supprimer : après confirmation seulement ; panne dite ; puis la liste, build gardé', async () => {
    const id = await creer('A. B', FREESTYLE);
    const quad = await valider(id);
    const demander = async () => {
      await appuyer(textes.menu.a11y);
      await appuyer(textes.menu.supprimer);
    };
    await demander();
    const question = enEspacesSimples(textes.supprimer.question.replace('{{nom}}', 'A. B'));
    expect(lu().replace(/\n/g, ' ')).toContain(question);
    // Ce qui détruit n'est jamais mis en avant.
    const fond = (name: string) => styleDe(screen.getByRole('button', { name })).backgroundColor;
    expect(fond(textes.menu.supprimer)).not.toBe(fond(commun.annuler));
    await appuyer(commun.annuler);
    expect(await quads()).toHaveLength(1);
    const avant = lectures();
    mettreEnPanne();
    await demander();
    await appuyer(textes.menu.supprimer);
    expect(await screen.findByText('Suppression impossible. La fiche de « A. B » est toujours là. Réessaie.')).toBeTruthy();
    absent(commun.erreur_enregistrement);
    expect(lectures()).toEqual(avant);
    mettreEnPanne(false);
    expect(await quads()).toHaveLength(1);
    await demander();
    await appuyer(textes.menu.supprimer);
    expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
    expect(await donnees.depots.quads.lire(quad.id)).toBeNull();
    expect(await donnees.depots.builds.lire(id)).not.toBeNull();
  });

  it('lien périmé : la liste ; erreur de lecture : « Réessayer »', async () => {
    await renderRouter('./app', { initialUrl: '/quad/absent' });
    await titre(atelier.liste.titre);
    await screen.unmount();
    const quad = await donnees.depots.quads.creer({ nom: 'Q' });
    mettreEnPanne();
    await renderRouter('./app', { initialUrl: `/quad/${quad.id}` });
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await titre('Q');
  });
});

describe('liste', () => {
  it('vide : « Voir mes builds » ; erreur : « Réessayer »', async () => {
    await ouvrirEcran('/atelier');
    expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
    await appuyer(textes.liste.voir_builds);
    await titre(cal.liste.titre);
    await screen.unmount();
    mettreEnPanne();
    await ouvrirEcran('/atelier');
    expect(await screen.findByText(textes.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await screen.findByText(atelier.liste.vide)).toBeTruthy();
  });

  it('par nom ; date abîmée dite inconnue ; « Ajouter » mène aux builds', async () => {
    for (const [nom, date_construction] of [['zèbre', '2026-11-12'], ['Aigle', 'hier'], ['milan', null]] as const) {
      await donnees.depots.quads.creer({ nom, date_construction });
    }
    await ouvrirEcran('/atelier');
    await bouton(/^Aigle, /);
    expect(lectures().filter((l) => l.includes('donnée manquante'))).toEqual([
      'Aigle, Date non renseignée, Poids : donnée manquante', 'milan, Date non renseignée, Poids : donnée manquante',
      'zèbre, Construit le 12 nov. 2026, Poids : donnée manquante',
    ]);
    await appuyer(textes.liste.ajouter);
    await titre(cal.liste.titre);
  });
});

it.each([[320, 1], [412, 2]])('%i de large, police × %i : zones tactiles d’au moins 48', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 700, scale: 2, fontScale } });
  const id = await creer('A', { ...VAPOR, vtx: 'disparu' });
  const controler = () => {
    for (const e of screen.getAllByRole('button')) {
      expect(Number(styleDe(e).minHeight ?? styleDe(e).height)).toBeGreaterThanOrEqual(48);
    }
  };
  await ouvrirValidation(id);
  controler();
  await screen.unmount();
  await poser(id, 'vtx', FREESTYLE.vtx!);
  await valider(id);
  controler();
});

it('retour du téléphone dans les notes : enregistre avant de partir', async () => {
  const ecoutes: Parameters<typeof BackHandler.addEventListener>[1][] = [];
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, ecoute) => {
    ecoutes.push(ecoute);
    return { remove: () => void ecoutes.splice(ecoutes.indexOf(ecoute), 1) };
  });
  const quad = await donnees.depots.quads.creer({ nom: 'Q' });
  await renderRouter('./app', { initialUrl: `/quad/${quad.id}/notes` });
  await fireEvent.changeText(await screen.findByLabelText(textes.notes.titre), 'Vite');
  await act(async () => void ecoutes.at(-1)!({} as never));
  await titre('Q');
  expect((await donnees.depots.quads.lire(quad.id))!.notes).toBe('Vite');
});

it('version diffusée, atelier caché : ni menu, ni bouton, ni adresse', async () => {
  simulerVersionDiffusee('calculateur');
  const id = await creer('A', FREESTYLE);
  await ouvrirEcran(`/build/${id}`);
  await appuyer(build.menu.a11y);
  await bouton(build.menu.renommer);
  absent(cal.bouton.valider_quad);
  await screen.unmount();
  await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
  await bouton(build.comparer);
  absent(cal.bouton.valider_quad);
  await screen.unmount();
  await renderRouter('./app', { initialUrl: `/build/${id}/valider` });
  await bouton(build.menu.a11y);
  absent(textes.valider.creer);
  absent(textes.valider.aide);
});
