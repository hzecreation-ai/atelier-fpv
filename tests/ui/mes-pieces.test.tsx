/** « Mes pièces » (ticket 014) : ajouter, modifier, retirer, corriger, dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import Storage from 'expo-sqlite/kv-store';
import { AccessibilityInfo, AppState, BackHandler, Dimensions, ScrollView, type AppStateStatus } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import type { PieceCatalogue } from '@/catalogue/schema';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import fr from '@/i18n/fr.json';
import { ajouterPiece, chargerPieces, corrigerPiece, lireBuildPret, retirerPieceAjoutee } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, simulerVersionDiffusee, onglets, styleDe } from './lancer-appli';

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

const { perso, cat, commun } = fr;
const AJOUT = 'brouillon.piece.ajout';
const XING = moteurFictif(
  { id: 'xing', nom: 'XING2 2306', marque: 'iFlight', poids_g: 32.5, classes: ['5po'] },
  { kv: 1755, s_min: undefined, s_max: 6, courant_max_a: undefined, poussee: undefined },
);
const REFUSEES = { s_min: 6, s_max: 4 };
const catalogue = chargeur.creerCatalogue([
  fichierFictif([XING, moteurFictif({ id: 'autre', nom: 'Hélios 2207', classes: ['5po'] }), pieceMinimale('chassis', { nom: 'Cadre' })]),
]);

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const cocher = (role: 'radio' | 'checkbox', name: string) => fireEvent.press(screen.getByRole(role, { name }));
const champ = (libelle: string) => screen.getByLabelText(libelle);
const taper = (libelle: string, texte: string) => fireEvent.changeText(champ(libelle), texte);
const chercher = (texte: string) => taper(cat.recherche, texte);
const titre = (name: string) => screen.findByRole('header', { name });
const lire = async () => chargerPieces(donnees.depots, catalogue);
const mesPieces = async () => (await lire()).mesPieces().map(({ piece }) => piece);
const POIDS = `${cat.poids.unite}, g`;
const POIDS_MOTEUR = `${cat.poids.moteur}, g`;
const ajouterMoteur = (nom: string) =>
  ajouterPiece(donnees.depots, { categorie: 'moteur', nom, marque: null, poids_g: 31, prix_centimes: null, caracteristiques: {} });
const corriger = (saisie: object) => corrigerPiece(donnees.depots, 'xing', saisie, catalogue);
const poserDansBuild = async (ref_type: 'catalogue' | 'perso', ref_id: string, role: 'moteur' | 'fc' = 'moteur') => {
  const { id } = await donnees.depots.builds.creer({ nom: 'B' });
  await donnees.depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 4 });
  return id;
};
const poidsDansBuild = async (id: string) => (await lireBuildPret(donnees.depots, id, catalogue))?.lignes[0].prete?.piece.poids_g;

prechargerAppli('/plus/catalogue', '/catalogue/moteur', '/catalogue/mes-pieces', '/catalogue/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogue);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('ajouter', () => {
  it('recherche sans résultat dans Moteurs : un appui, le poids, et la pièce est là', async () => {
    await ouvrirEcran('/catalogue/moteur');
    await chercher('Éclair 100% [x]');
    expect(screen.getByText(cat.vide.texte)).toBeTruthy();
    await appuyer(cat.vide.ajouter);
    await titre(perso.ajouter);
    expect(champ(perso.champ.nom).props.value).toBe('Éclair 100% [x]');
    expect(champ(`${perso.champ.categorie}, ${cat.categorie.moteur}`)).toBeTruthy();
    expect(champ(POIDS_MOTEUR).props.autoFocus).toBe(true);
    await taper(POIDS_MOTEUR, '4,6');
    await appuyer(perso.enregistrer);

    await titre('Éclair 100% [x]');
    expect(screen.getByText(perso.mention.ajoutee)).toBeTruthy();
    expect(screen.getByText(cat.fiche.source_perso)).toBeTruthy();
    expect(screen.getByLabelText(`${cat.poids.moteur}, 4,6 grammes`)).toBeTruthy();
    expect(await mesPieces()).toMatchObject([{ categorie: 'moteur', poids_g: 4.6, caracteristiques: {} }]);
    expect(mockStockage.has(AJOUT)).toBe(false);
    // Retour à la recherche, telle quelle : la pièce y est maintenant.
    await appuyer(cat.categorie.moteur);
    expect(champ(cat.recherche).props.value).toBe('Éclair 100% [x]');
    expect(await bouton('Éclair 100% [x], Ma pièce, 4,6 grammes')).toBeTruthy();
  });

  it('depuis l’accueil : seul le nom est repris', async () => {
    await ouvrirEcran('/plus/catalogue');
    await chercher('zzz');
    await appuyer(cat.vide.ajouter);
    await titre(perso.ajouter);
    expect(champ(perso.champ.nom).props.value).toBe('zzz');
    expect(screen.getAllByRole('radio')).toHaveLength(9); // catégorie à choisir, liste ouverte
    expect(champ(POIDS).props.autoFocus).toBe(false);
  });

  it.each(['/plus/catalogue', '/catalogue/moteur'])('%s, des résultats : le lien est en fin de liste, avec le texte tapé', async (adresse) => {
    await ouvrirEcran(adresse);
    expect(screen.queryByRole('button', { name: cat.liste.ajouter })).toBeNull();
    await chercher('xing');
    const boutons = screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel));
    const [piece, lien] = [boutons.findIndex((nom) => nom.startsWith('XING2')), boutons.indexOf(cat.liste.ajouter)];
    expect(lien).toBeGreaterThan(piece);
    await appuyer(cat.liste.ajouter);
    await titre(perso.ajouter);
    expect(champ(perso.champ.nom).props.value).toBe('xing');
  });

  it('champs obligatoires vides : un message chacun, et l’écran remonte au premier', async () => {
    const defiler = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockImplementation((() => {}) as never);
    const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    await ouvrirEcran('/catalogue/ajouter');
    await appuyer(perso.enregistrer);
    for (const texte of [perso.categorie.manquante, perso.nom.manquant, perso.poids.manquant]) {
      expect(screen.getByText(texte)).toBeTruthy();
    }
    expect(annonce).toHaveBeenLastCalledWith(perso.categorie.manquante);
    expect(await mesPieces()).toEqual([]);
    // Un message part dès que son champ est rempli.
    await taper(perso.champ.nom, 'A');
    expect(screen.queryByText(perso.nom.manquant)).toBeNull();
    await taper(POIDS, '0');
    expect(screen.getByText(perso.poids.invalide)).toBeTruthy();
    // Le premier champ encore faux est maintenant le poids, plus bas dans l'écran.
    await cocher('radio', cat.categorie.moteur);
    await fireEvent(champ(POIDS_MOTEUR), 'layout', { nativeEvent: { layout: { y: 400 } } });
    await appuyer(perso.enregistrer);
    expect(defiler).toHaveBeenLastCalledWith({ y: 380 });
    expect(annonce).toHaveBeenLastCalledWith(perso.poids.invalide);
  });

  it('champ facultatif illisible : message, refus, saisie gardée ; vidé, il ne bloque plus', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
    await taper(POIDS_MOTEUR, '325');
    expect(screen.getByText(perso.valeur.douteuse)).toBeTruthy(); // sans bloquer
    await appuyer(`${cat.champ.plage_s}, ${commun.ajouter}`);
    await taper('Batteries acceptées, Minimum, S', '6');
    await taper('Batteries acceptées, Maximum, S', '4');
    await appuyer(`${perso.champ.prix_moteur}, ${commun.ajouter}`);
    expect(screen.getByText(perso.champ['prix.aide_lot'])).toBeTruthy();
    await taper(`${perso.champ.prix_moteur}, €`, '-1');
    await appuyer(perso.enregistrer);
    expect(screen.getByText(perso.plage.inversee)).toBeTruthy();
    expect(screen.getByText(perso.prix.invalide)).toBeTruthy();
    expect(champ('Batteries acceptées, Minimum, S').props.value).toBe('6');

    await taper('Batteries acceptées, Minimum, S', '');
    await taper(`${perso.champ.prix_moteur}, €`, '0');
    await appuyer(perso.enregistrer);
    await titre('M');
    expect(await mesPieces()).toMatchObject([{ poids_g: 325, prix_centimes: 0, caracteristiques: { s_max: 4 } }]);
    expect(screen.getByLabelText(/^Prix payé pour un seul moteur, 0,00/)).toBeTruthy();
  });

  it('valeurs refusées : chacune son message, sur sa ligne', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
    await taper(POIDS_MOTEUR, '9999999');
    await appuyer(`${cat.champ.taille}, ${commun.ajouter}`);
    await taper(cat.champ.taille, '23');
    await appuyer(`${cat.champ.plage_s}, ${commun.ajouter}`);
    await taper('Batteries acceptées, Maximum, S', '4,5');
    await appuyer(`${cat.champ.entraxe_moteur_mm}, ${commun.ajouter}`);
    await taper(`${cat.champ.entraxe_moteur_mm}, Largeur, mm`, '16');
    await appuyer(perso.enregistrer);
    for (const texte of [perso.valeur.hors_limites, perso.taille.invalide, perso.elements.invalide, perso.entraxe.incomplet]) {
      expect(screen.getByText(texte)).toBeTruthy();
    }
    expect(champ(POIDS_MOTEUR).props.value).toBe('9999999');
    expect(await mesPieces()).toEqual([]);
  });

  it('carte tout-en-un : comptée une fois, rôles assurés, courant inconnu jamais « ok »', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=fc&nom=AIO');
    await taper(POIDS, '4,6');
    expect(screen.queryByText(cat.champ.courant_continu_a)).toBeNull();
    for (const role of ['ESC', 'VTX', 'Récepteur']) await cocher('checkbox', role);
    expect(await bouton(`${cat.champ.courant_continu_a}, ${commun.ajouter}`)).toBeTruthy();
    await appuyer(perso.enregistrer);
    await titre('AIO');
    expect(screen.getByText('Intègre aussi : ESC, VTX, récepteur')).toBeTruthy();

    const [{ id }] = await mesPieces();
    const build = await lireBuildPret(donnees.depots, await poserDansBuild('perso', id, 'fc'), catalogue);
    expect(build?.build.lignes).toHaveLength(1);
    const controles = JSON.stringify(controlerCompatibilite(build!.build));
    expect(controles).toContain('cal.esc.');
    expect(controles).not.toContain('cal.esc.ok');
  });

  it('BUG-012 : l’unité « pouces », tirée de « 5 pouces », reste lue et affichée', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=helice');
    await appuyer(new RegExp(`^${cat.champ.diametre_po}`));
    expect(champ(`${cat.champ.diametre_po}, pouces`)).toBeTruthy();
    expect(screen.getAllByText('pouces', { includeHiddenElements: true }).length).toBeGreaterThan(0);
  });

  it('même nom dans la même catégorie : averti, sans bloquer', async () => {
    await ajouterMoteur('Été 2207');
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=ete%202207');
    expect(screen.getByText(perso.nom.existe)).toBeTruthy();
    await taper(POIDS_MOTEUR, '31');
    await appuyer(perso.enregistrer);
    await titre('ete 2207');
    expect(await mesPieces()).toHaveLength(2);
  });

  it('échec d’enregistrement : message, saisies toujours là, puis réussite', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
    await taper(POIDS_MOTEUR, '31');
    mettreEnPanne();
    await appuyer(perso.enregistrer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(champ(POIDS_MOTEUR).props.value).toBe('31');
    mettreEnPanne(false);
    await appuyer(perso.enregistrer);
    await titre('M');
    expect(await mesPieces()).toHaveLength(1);
  });

  it('deux appuis rapides : une seule pièce', async () => {
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
    await taper(POIDS_MOTEUR, '31');
    const enregistrer = await bouton(perso.enregistrer);
    await act(async () => {
      enregistrer.props.onClick?.();
      enregistrer.props.onClick?.();
    });
    await titre('M');
    expect(await mesPieces()).toHaveLength(1);
  });
});

describe('liste', () => {
  it('vide : dit quoi y mettre, un seul bouton', async () => {
    await ouvrirEcran('/plus/catalogue');
    await appuyer('Mes pièces, 0 pièce');
    expect(await screen.findByText(perso.vide.texte)).toBeTruthy();
    await appuyer(perso.ajouter);
    await titre(perso.ajouter);
    await appuyer(commun.annuler); // rien de saisi : aucune question
    await titre(perso.titre);
  });

  it('pièces ajoutées et corrigées ensemble ; une pièce abîmée est comptée, les autres s’affichent', async () => {
    await ajouterMoteur('Abeille');
    await corriger({ poids_g: 33.1 });
    const abimee = await ajouterMoteur('Zèbre');
    await donnees.depots.piecesPerso.modifier(abimee, { caracteristiques: { kv: 'vite' } });
    await ouvrirEcran('/catalogue/mes-pieces');
    expect(await bouton('Abeille, Moteur, Ma pièce, 31 grammes')).toBeTruthy();
    expect(await bouton('XING2 2306, iFlight, Moteur, Corrigée par toi, 33,1 grammes')).toBeTruthy();
    expect(screen.getByText(/^1.pièce est abîmée et ne peut pas être affichée\.$/)).toBeTruthy();
    await appuyer(/^XING2/);
    await titre('XING2 2306');
    await appuyer(perso.titre);
    await titre(perso.titre);
  });

  it('base illisible : dit, et « Réessayer » relit ; le catalogue reste visible, averti', async () => {
    await corriger({ poids_g: 33.1 });
    mettreEnPanne();
    const liste = await ouvrirEcran('/catalogue/mes-pieces');
    expect(screen.getByText(perso.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await bouton(/^XING2.*33,1 grammes$/)).toBeTruthy();
    await liste.unmount();

    mettreEnPanne();
    await ouvrirEcran('/catalogue/moteur');
    expect(await bouton('XING2 2306, iFlight, jusqu\'à 6S, 32,5 grammes')).toBeTruthy();
    expect(screen.getByText(perso.erreur_catalogue)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await bouton(/^XING2.*33,1 grammes$/)).toBeTruthy();
    expect(screen.queryByText(perso.erreur_catalogue)).toBeNull();
  });

  it.each(['/plus/catalogue', '/catalogue/piece/xing'])('base illisible, %s : dit que les valeurs sont celles du catalogue', async (adresse) => {
    mettreEnPanne();
    await ouvrirEcran(adresse);
    expect(screen.getByText(perso.erreur_catalogue)).toBeTruthy();
    expect(screen.queryByText(perso.erreur)).toBeNull();
  });

  it('le compte de l’accueil est celui de la liste, corrections à vérifier comprises, pièces abîmées exclues', async () => {
    await ajouterMoteur('Abeille');
    await ajouterMoteur('Bourdon');
    await corriger({ poids_g: 33.1 });
    await donnees.depots.piecesPerso.creer({
      categorie: 'moteur', nom: 'Hélios 2207', poids_g: null, caracteristiques: REFUSEES, id_catalogue_origine: 'autre',
    });
    const abimee = await ajouterMoteur('Zèbre');
    await donnees.depots.piecesPerso.modifier(abimee, { caracteristiques: { kv: 'vite' } });
    await retirerPieceAjoutee(donnees.depots, await ajouterMoteur('Retirée'));
    await ouvrirEcran('/plus/catalogue');
    await appuyer('Mes pièces, 4 pièces');
    await titre(perso.titre);
    expect(screen.getAllByRole('button', { name: / grammes$/ })).toHaveLength(4);
  });

  it('base illisible : une correction ne s’ouvre pas, elle effacerait la précédente', async () => {
    mettreEnPanne();
    await ouvrirEcran('/catalogue/modifier/xing');
    expect(screen.getByText(perso.erreur)).toBeTruthy();
    expect(screen.queryByRole('button', { name: perso.corriger.enregistrer })).toBeNull();
  });

  it('une pièce ajoutée s’affiche quel que soit le filtre de taille', async () => {
    await ajouterMoteur('Abeille');
    mockStockage.set('catalogue.taille', '75mm');
    await ouvrirEcran('/catalogue/moteur');
    expect(await bouton(/^Abeille/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^XING2/ })).toBeNull();
    await chercher('zzz');
    expect(screen.getByText(cat.vide.texte_filtre)).toBeTruthy();
  });

  it('une pièce ajoutée n’a pas de taille : elle n’en fait proposer aucune de plus, et reste visible en 2,5 pouces', async () => {
    await ajouterMoteur('Abeille');
    mockStockage.set('catalogue.taille', '2.5po');
    await ouvrirEcran('/catalogue/moteur');
    expect(await bouton(/^Abeille/)).toBeTruthy();
    await appuyer(/^Quad/);
    const tailles = () => screen.getAllByRole('radio').map((choix) => choix.props.accessibilityLabel.replace(/\u00A0/g, ' '));
    const classes = new Set(catalogue.pieces.flatMap((piece) => piece.classes));
    expect(tailles()).toHaveLength(classes.size + 2); // « Toutes tailles » et le choix en cours
    expect(tailles()).toContain('2,5 pouces');
    expect(tailles()).not.toContain('3 pouces');
  });
});

describe('modifier et retirer', () => {
  it('modifier : même formulaire, déjà rempli ; revient à la fiche à jour', async () => {
    const id = await ajouterMoteur('Abeille');
    await ouvrirEcran(`/catalogue/piece/${id}`);
    await appuyer(perso.modifier);
    await waitFor(() => expect(screen.getByLabelText(perso.champ.nom)).toBeTruthy());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Catégorie, Moteurs' })).toBeTruthy());
    await taper(POIDS_MOTEUR, '29,5');
    await appuyer(`${cat.champ.kv}, ${commun.ajouter}`);
    await taper(cat.champ.kv, '1900');
    await appuyer(perso.enregistrer);
    expect(await screen.findByLabelText(`${cat.poids.moteur}, 29,5 grammes`)).toBeTruthy();
    expect(await mesPieces()).toMatchObject([{ id, poids_g: 29.5, caracteristiques: { kv: 1900 } }]);
  });

  it('posée dans un build : la catégorie ne se change plus', async () => {
    const id = await ajouterMoteur('Abeille');
    await poserDansBuild('perso', id);
    await ouvrirEcran(`/catalogue/modifier/${id}`);
    expect(await screen.findByText(/^Utilisée dans 1.build : ses calculs suivront/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Catégorie, Moteurs' })).toBeNull();
    expect(screen.getByLabelText('Catégorie, Moteurs')).toBeTruthy();
    expect(screen.getByText(perso.categorie.bloquee)).toBeTruthy();
  });

  it('dans aucun build : la catégorie se change, sans explication', async () => {
    await ouvrirEcran(`/catalogue/modifier/${await ajouterMoteur('Abeille')}`);
    expect(await bouton('Catégorie, Moteurs')).toBeTruthy();
    expect(screen.queryByText(perso.categorie.bloquee)).toBeNull();
  });

  it('nombre de builds inconnu : catégorie bloquée, sans explication', async () => {
    const id = await ajouterMoteur('Abeille');
    jest.spyOn(donnees.depots.builds, 'compterAvecPiece').mockRejectedValue(new Error('panne'));
    await ouvrirEcran(`/catalogue/modifier/${id}`);
    expect(screen.getByLabelText('Catégorie, Moteurs')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Catégorie, Moteurs' })).toBeNull();
    expect(screen.queryByText(perso.categorie.bloquee)).toBeNull();
  });

  it('retirer : hors des listes, gardée dans le build ; « Annuler » la remet, pendant 6 s', async () => {
    const id = await ajouterMoteur('Abeille');
    const build = await poserDansBuild('perso', id);
    await ouvrirEcran('/catalogue/mes-pieces');
    await appuyer(/^Abeille/);
    expect(await screen.findByText(perso['retirer.aide'])).toBeTruthy();
    await appuyer(perso.retirer);
    expect(await screen.findByText(perso.retiree)).toBeTruthy();
    expect(await screen.findByText(perso.vide.titre)).toBeTruthy();
    expect(await poidsDansBuild(build)).toBe(31);

    passerDelaiAnnuler();
    await appuyer(commun.annuler);
    expect(await bouton(/^Abeille/)).toBeTruthy();
    expect(screen.queryByText(perso.retiree)).toBeNull();

    await appuyer(/^Abeille/);
    await appuyer(perso.retirer);
    await screen.findByText(perso.vide.titre);
    await act(async () => jest.advanceTimersByTime(5000));
    expect(screen.getByText(perso.retiree)).toBeTruthy();
    await act(async () => jest.advanceTimersByTime(1500));
    expect(screen.queryByText(perso.retiree)).toBeNull();
    expect(await mesPieces()).toEqual([]);
  });

  it('la confirmation se pose au-dessus d’un bouton fixe de deux lignes', async () => {
    const id = await ajouterMoteur('Abeille');
    await ajouterMoteur('Bourdon');
    await ouvrirEcran('/catalogue/mes-pieces');
    await appuyer(/^Abeille/);
    await appuyer(perso.retirer);
    const texte = await screen.findByText(perso.retiree);
    const bas = () => styleDe(texte.parent!).bottom;
    expect(bas()).toBe(84);
    await fireEvent(await bouton(perso.ajouter), 'layout', { nativeEvent: { layout: { height: 140 } } });
    expect(bas()).toBe(140);
    expect((await mesPieces()).some((piece) => piece.id === id)).toBe(false);
  });

  it('avec un lecteur d’écran, « Annuler » reste', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    const id = await ajouterMoteur('Abeille');
    await ouvrirEcran(`/catalogue/piece/${id}`);
    await appuyer(perso.retirer);
    await screen.findByText(perso.retiree);
    await act(async () => jest.advanceTimersByTime(30_000));
    expect(screen.getByRole('button', { name: commun.annuler })).toBeTruthy();
  });
});

describe('corriger', () => {
  it('33,1 g : une seule ligne, la valeur d’origine reste visible, tous les builds suivent', async () => {
    const builds = [await poserDansBuild('catalogue', 'xing'), await poserDansBuild('catalogue', 'xing')];
    await ouvrirEcran('/catalogue/moteur');
    await appuyer(/^XING2/);
    await appuyer(cat.fiche.corriger);
    expect(await screen.findByText(perso.corriger.aide)).toBeTruthy();
    expect(await screen.findByText(/^Utilisée dans 2.builds : leurs calculs suivront/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^Rétablir/ })).toBeNull();
    await taper(POIDS_MOTEUR, '33,1');
    expect(screen.getByText(/^Catalogue : 32,5.g$/)).toBeTruthy();
    await appuyer(perso.corriger.enregistrer);

    expect(await screen.findByLabelText(/^Poids d'un seul moteur, 33,1 grammes, Catalogue : 32,5.g$/)).toBeTruthy();
    expect(screen.getByText(perso.mention.corrigee)).toBeTruthy();
    expect(screen.getByText(/^Fiche du fabricant/)).toBeTruthy();
    for (const build of builds) expect(await poidsDansBuild(build)).toBe(33.1);
    await appuyer(cat.categorie.moteur);
    const noms = screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel));
    expect(noms.filter((nom) => nom.startsWith('XING2'))).toEqual([
      'XING2 2306, iFlight, jusqu\'à 6S, Corrigée par toi, 33,1 grammes',
    ]);
  });

  it('valeur manquante complétée, puis rétablie ; dernière valeur rétablie : la correction disparaît', async () => {
    await corriger({ poids_g: 33.1 });
    const build = await poserDansBuild('catalogue', 'xing');
    await ouvrirEcran('/catalogue/piece/xing');
    await appuyer(cat.fiche.corriger);
    await appuyer(`${cat.champ.courant_max_a}, ${commun.ajouter}`);
    await taper(`${cat.champ.courant_max_a}, A`, '44');
    await appuyer(perso.corriger.enregistrer);
    expect(await screen.findByLabelText(/^Courant maximal, 44.A, Catalogue : Donnée manquante$/)).toBeTruthy();

    await appuyer(cat.fiche.corriger);
    await appuyer(`${perso.corriger.retablir}, ${cat.champ.courant_max_a}`);
    expect(await bouton(`${cat.champ.courant_max_a}, ${commun.ajouter}`)).toBeTruthy();
    await appuyer(`${perso.corriger.retablir}, ${cat.poids.moteur}`);
    expect(champ(POIDS_MOTEUR).props.value).toBe('32,5');
    await appuyer(perso.corriger.enregistrer);
    expect(await screen.findByLabelText(`${cat.poids.moteur}, 32,5 grammes`)).toBeTruthy();
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
    expect(await poidsDansBuild(build)).toBe(32.5);
  });

  it('corriger le poids garde les valeurs déjà corrigées', async () => {
    await corriger({ prix_centimes: 2190, caracteristiques: { kv: 1800, s_min: 4, s_max: 6 } });
    await ouvrirEcran('/catalogue/modifier/xing');
    expect(champ(`${perso.champ.prix_moteur}, €`).props.value).toBe('21,90');
    await taper(POIDS_MOTEUR, '33');
    await appuyer(perso.corriger.enregistrer);
    await titre('XING2 2306');
    const [ligne] = await donnees.depots.piecesPerso.lireToutes();
    expect(ligne).toMatchObject({ poids_g: 33, prix_centimes: 2190, caracteristiques: { kv: 1800, s_min: 4, s_max: 6 } });
  });

  it('correction refusée : mention et textes ; la pièce reste dans « Mes pièces » jusqu’à l’enregistrement', async () => {
    await donnees.depots.piecesPerso.creer({
      categorie: 'moteur', nom: 'XING2 2306', poids_g: null, caracteristiques: REFUSEES, id_catalogue_origine: 'xing',
    });
    await ouvrirEcran('/catalogue/mes-pieces');
    await appuyer(/^XING2 2306, iFlight, Moteur, Correction à vérifier, 32,5 grammes$/);
    expect(await screen.findByText(perso.correction_ignoree)).toBeTruthy();
    expect(screen.getByLabelText("Batteries acceptées, jusqu'à 6S")).toBeTruthy();
    await appuyer(cat.fiche.corriger);
    expect(await screen.findByText(perso['correction_ignoree.aide'])).toBeTruthy();
    await appuyer(commun.annuler); // quitter n'efface rien
    expect(await screen.findByText(perso.mention.a_verifier)).toBeTruthy();
    await appuyer(cat.fiche.corriger);
    await appuyer(perso.corriger.enregistrer);
    await waitFor(() => expect(screen.queryByText(perso.mention.a_verifier)).toBeNull());
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
  });
});

it('châssis : plusieurs entraxes sur une seule ligne, un seul « Rétablir »', async () => {
  await ouvrirEcran('/catalogue/ajouter?depuis=chassis&nom=C');
  const ligne = cat.champ.entraxe_moteur_mm;
  await taper(POIDS, '80');
  await appuyer(`${ligne}, ${commun.ajouter}`);
  expect(screen.queryByRole('button', { name: `${commun.ajouter}, ${ligne}` })).toBeNull(); // paire incomplète
  await taper(`${ligne}, Largeur, mm`, '16');
  await taper(`${ligne}, Longueur, mm`, '16');
  await appuyer(`${commun.ajouter}, ${ligne}`);
  await taper(`${ligne} 2, Largeur, mm`, '19');
  await taper(`${ligne} 2, Longueur, mm`, '19');
  await appuyer(perso.enregistrer);
  await titre('C');
  expect(await mesPieces()).toMatchObject([
    { caracteristiques: { entraxe_moteur_mm: [16, 16], autres_entraxes_moteur_mm: [[19, 19]] } },
  ]);
});

it.each(['moteur', 'esc', 'fc', 'vtx'] as const)('%s ajouté avec deux entraxes : les deux sont gardés et affichés', async (categorie) => {
  await ouvrirEcran(`/catalogue/ajouter?depuis=${categorie}&nom=Double`);
  const ligne = categorie === 'moteur' ? cat.champ.entraxe_moteur_mm : cat.champ.entraxe_mm;
  await taper(categorie === 'moteur' ? POIDS_MOTEUR : POIDS, '12');
  await appuyer(`${ligne}, ${commun.ajouter}`);
  await taper(`${ligne}, Largeur, mm`, '30,5');
  await taper(`${ligne}, Longueur, mm`, '30,5');
  await appuyer(`${commun.ajouter}, ${ligne}`);
  await taper(`${ligne} 2, Largeur, mm`, '20');
  await taper(`${ligne} 2, Longueur, mm`, '20');
  await appuyer(perso.enregistrer);
  await titre('Double');
  expect((await mesPieces())[0].caracteristiques).toEqual({ entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] });
  expect(screen.getByLabelText(/^Entraxe.*30,5 × 30,5.mm, 20 × 20.mm$/)).toBeTruthy();
});

describe('Lucid 6S du catalogue livré, avec deux entraxes', () => {
  const LUCID = 'esc-tbs-lucid-6s-60a-4-en-1';
  const LIGNE = cat.champ.entraxe_mm;
  const RETABLIR = `${perso.corriger.retablir}, ${LIGNE}`;
  let lucid: PieceCatalogue;
  beforeEach(() => {
    jest.mocked(chargeur.chargerCatalogue).mockRestore();
    lucid = chargeur.chargerCatalogue().pieces.find(({ id }) => id === LUCID)!;
    expect(lucid.caracteristiques).toMatchObject({ entraxe_mm: expect.any(Array), autres_entraxes_mm: [expect.any(Array)] });
  });
  const lireLucid = async () => (await chargerPieces(donnees.depots, chargeur.chargerCatalogue())).lire('catalogue', LUCID)!;
  const enregistrer = async () => {
    await appuyer(perso.corriger.enregistrer);
    await screen.findByRole('button', { name: cat.fiche.corriger });
  };

  it('poids corrigé seul : entraxes intacts, aucune autre correction', async () => {
    await ouvrirEcran(`/catalogue/modifier/${LUCID}`);
    await taper(POIDS, '15,2');
    expect(screen.queryByRole('button', { name: RETABLIR })).toBeNull();
    await enregistrer();
    expect(await donnees.depots.piecesPerso.lireToutes()).toMatchObject([{ poids_g: 15.2, caracteristiques: {} }]);
    expect(await lireLucid()).toMatchObject({ champsCorriges: ['poids_g'], piece: { caracteristiques: lucid.caracteristiques } });
  });

  it('second entraxe changé : le groupe entier est corrigé ; un seul « Rétablir » le remet', async () => {
    await ouvrirEcran(`/catalogue/modifier/${LUCID}`);
    await appuyer(new RegExp(`^${LIGNE}, 30,5`));
    await taper(`${LIGNE} 2, Largeur, mm`, '25,5');
    await taper(`${LIGNE} 2, Longueur, mm`, '25,5');
    expect(screen.getAllByRole('button', { name: /^Rétablir/ })).toHaveLength(1);
    await enregistrer();
    const [{ caracteristiques }] = await donnees.depots.piecesPerso.lireToutes();
    expect(caracteristiques).toEqual({ entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[25.5, 25.5]] });

    await appuyer(cat.fiche.corriger);
    await appuyer(RETABLIR);
    await enregistrer();
    expect(await donnees.depots.piecesPerso.lireToutes()).toEqual([]);
    expect((await lireLucid()).piece.caracteristiques).toEqual(lucid.caracteristiques);
  });

  it('second entraxe vidé : il est retiré, « Rétablir » le ramène dans le formulaire', async () => {
    await ouvrirEcran(`/catalogue/modifier/${LUCID}`);
    await appuyer(new RegExp(`^${LIGNE}, 30,5`));
    await taper(`${LIGNE} 2, Largeur, mm`, '');
    await taper(`${LIGNE} 2, Longueur, mm`, '');
    await enregistrer();
    expect((await lireLucid()).piece.caracteristiques).toMatchObject({ entraxe_mm: [30.5, 30.5] });
    expect((await lireLucid()).piece.caracteristiques).not.toHaveProperty('autres_entraxes_mm');
    await appuyer(cat.fiche.corriger);
    await appuyer(RETABLIR);
    await appuyer(new RegExp(`^${LIGNE}, 30,5`));
    expect(champ(`${LIGNE} 2, Largeur, mm`).props.value).toBe('20');
  });
});

describe('annuler et brouillon', () => {
  const attendre = () => act(async () => jest.advanceTimersByTime(300));

  it('« Annuler » demande seulement s’il y a une saisie ; le bouton du téléphone aussi', async () => {
    let retour: Parameters<typeof BackHandler.addEventListener>[1] | undefined;
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, action) => {
      retour = action;
      return { remove: () => {} };
    });
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur');
    await taper(perso.champ.nom, 'A');
    await act(async () => void retour?.({} as never));
    expect(screen.getByText(perso.abandon)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    expect(champ(perso.champ.nom).props.value).toBe('A');
    await attendre();
    expect(mockStockage.has(AJOUT)).toBe(true);
    await appuyer(commun.annuler);
    await appuyer(perso['abandon.oui']);
    await titre(cat.categorie.moteur);
    await attendre();
    expect(mockStockage.has(AJOUT)).toBe(false);
  });

  it('appli arrêtée : la saisie revient, même illisible ; abandonnée, le nom cherché prend sa place', async () => {
    const premiere = await ouvrirEcran('/catalogue/ajouter?depuis=fc&nom=AIO');
    await taper(POIDS, '4,');
    await appuyer(`${cat.champ.plage_s}, ${commun.ajouter}`);
    await taper('Batteries acceptées, Minimum, S', 'x');
    await attendre();
    const garde = mockStockage.get(AJOUT)!;
    await premiere.unmount();
    mockStockage.set(AJOUT, garde);

    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=Autre');
    expect(screen.getByText(perso.brouillon)).toBeTruthy();
    expect(champ(perso.champ.nom).props.value).toBe('AIO');
    expect(champ(POIDS).props.value).toBe('4,');
    expect(champ('Batteries acceptées, Minimum, S').props.value).toBe('x');
    await appuyer(commun.annuler);
    await appuyer(perso['abandon.oui']);
    expect(screen.queryByText(perso.brouillon)).toBeNull();
    expect(champ(perso.champ.nom).props.value).toBe('Autre');
    expect(champ(POIDS_MOTEUR).props.value).toBe('');
    expect(mockStockage.has(AJOUT)).toBe(false);
    await taper(POIDS_MOTEUR, '3'); // le nouveau formulaire a son propre brouillon
    await attendre();
    expect(mockStockage.get(AJOUT)).toContain('Autre');
  });

  it('passage en arrière-plan : écrit aussitôt', async () => {
    const ecoutes: ((etat: AppStateStatus) => void)[] = [];
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, action) => {
      ecoutes.push(action as (etat: AppStateStatus) => void);
      return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
    });
    await ouvrirEcran('/catalogue/modifier/xing');
    await taper(POIDS_MOTEUR, '33');
    expect(mockStockage.has('brouillon.piece.xing')).toBe(false);
    await act(async () => ecoutes.forEach((ecoute) => ecoute('background')));
    expect(mockStockage.get('brouillon.piece.xing')).toContain('"poids":"33"');
  });

  it.each(['{', 'null', '[]', '{"version":2,"saisie":{}}', '{"version":1,"saisie":{"nom":4}}'])(
    'brouillon illisible %s : effacé, formulaire normal',
    async (texte) => {
      mockStockage.set(AJOUT, texte);
      await ouvrirEcran('/catalogue/ajouter?nom=A');
      expect(screen.queryByText(perso.brouillon)).toBeNull();
      expect(champ(perso.champ.nom).props.value).toBe('A');
      expect(mockStockage.has(AJOUT)).toBe(false);
    },
  );

  it('stockage en panne : le formulaire marche', async () => {
    for (const methode of ['getItemSync', 'setItemSync', 'removeItemSync'] as const) {
      jest.spyOn(Storage, methode).mockImplementation(() => {
        throw new Error('panne');
      });
    }
    await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
    await taper(POIDS_MOTEUR, '31');
    await attendre();
    await appuyer(perso.enregistrer);
    await titre('M');
  });
});

it('champs et commandes : 48 au moins', async () => {
  await corriger({ poids_g: 33.1 });
  await ouvrirEcran('/catalogue/modifier/xing');
  for (const zone of screen.getAllByRole('button')) expect(styleDe(zone).minHeight).toBeGreaterThanOrEqual(48);
});

it.each(['/catalogue/mes-pieces', '/catalogue/ajouter', '/catalogue/modifier/xing'])(
  'version diffusée, lien direct vers %s : « Plus »',
  async (adresse) => {
    simulerVersionDiffusee('batteries');
    await ouvrirEcran(adresse);
    expect(onglets()).toEqual(['Batteries', 'Plus']);
  },
);
