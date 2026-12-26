/** Cas limites de « Mes pièces » (revue du ticket 014) : rien de perdu, rien de faussé. */
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { controlerEntraxePile } from '@/domaine/compatibilite/mecanique';
import fr from '@/i18n/fr.json';
import { ajouterPiece, chargerPieces, corrigerPiece } from '@/pieces';
import { controler, saisieDe, valeursCorrigees, type Saisie } from '@/ui/pieces/saisie';

import { buildCompatible } from '../jeux/compatibilite';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli, styleDe } from './lancer-appli';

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
const reel = chargeur.chargerCatalogue();
const xing = (caracteristiques: object = {}) =>
  chargeur.creerCatalogue([
    fichierFictif([moteurFictif({ id: 'xing', nom: 'XING2', poids_g: 32.5 }, { kv: 1755, s_min: 4, s_max: 6, poussee: undefined, ...caracteristiques })]),
  ]);
const catalogue = xing();
const POIDS_MOTEUR = `${cat.poids.moteur}, g`;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const taper = (libelle: string, texte: string) => fireEvent.changeText(screen.getByLabelText(libelle), texte);
const titre = (name: string) => screen.findByRole('header', { name });
const lignes = () => donnees.depots.piecesPerso.lireToutes();
const ajouterMoteur = () =>
  ajouterPiece(donnees.depots, { categorie: 'moteur', nom: 'Abeille', marque: null, poids_g: 31, prix_centimes: null, caracteristiques: {} });
const MIN = 'Batteries acceptées, Minimum, S';
const MAX = 'Batteries acceptées, Maximum, S';

prechargerAppli('/plus/catalogue', '/catalogue/moteur', '/catalogue/mes-pieces', '/catalogue/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(catalogue);
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it('chaque pièce du catalogue livré : rouvrir puis enregistrer sans rien changer ne corrige rien', async () => {
  const { depots } = await nouvelleBase();
  const pieces = await chargerPieces(depots, reel);
  const fautives: string[] = [];
  for (const { id } of reel.pieces) {
    const prete = pieces.lire('catalogue', id)!;
    const controle = controler(saisieDe(prete), prete.catalogue);
    if (controle.erreurs.length > 0) fautives.push(`${id} : ${controle.erreurs[0].champ}`);
    await corrigerPiece(depots, id, valeursCorrigees(controle, prete), reel);
  }
  expect(fautives).toEqual([]);
  expect(await depots.piecesPerso.lireToutes()).toEqual([]);
});

it.each([
  ['les deux bornes', { caracteristiques: { s_min: 3, s_max: 8 } }],
  ['une seule borne', { caracteristiques: { s_min: 4 } }],
  ['prix seul', { prix_centimes: 0 }],
  ['tout', { poids_g: 33.15, prix_centimes: 2199, caracteristiques: { kv: 1800, s_max: 5, taille: '1303.5', entraxe_mm: [16, 19] } }],
])('correction rouverte et enregistrée sans changement (%s) : identique', async (_, saisie) => {
  await corrigerPiece(donnees.depots, 'xing', saisie, catalogue);
  const [avant] = await lignes();
  await ouvrirEcran('/catalogue/modifier/xing');
  await appuyer(perso.corriger.enregistrer);
  await titre('XING2');
  const apres = await lignes();
  expect(apres).toEqual([{ ...avant, modifie_le: apres[0].modifie_le }]);
});

it('une borne vidée d’une plage du catalogue reste vide, sans reprendre l’ancienne', async () => {
  await ouvrirEcran('/catalogue/modifier/xing');
  await appuyer(/^Batteries acceptées, 4S/);
  await taper(MAX, '');
  await appuyer(perso.corriger.enregistrer);
  await titre('XING2');
  expect((await lignes())[0].caracteristiques).toEqual({ s_min: 4 });
  await appuyer(cat.fiche.corriger);
  await appuyer(/^Batteries acceptées, /);
  expect(screen.getByLabelText(MIN).props.value).toBe('4');
  expect(screen.getByLabelText(MAX).props.value).toBe('');
});

it('échec d’une correction : saisie et correction précédente gardées', async () => {
  await corrigerPiece(donnees.depots, 'xing', { prix_centimes: 100 }, catalogue);
  await ouvrirEcran('/catalogue/modifier/xing');
  await taper(POIDS_MOTEUR, '33');
  mettreEnPanne();
  await appuyer(perso.corriger.enregistrer);
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  expect(screen.getByLabelText(POIDS_MOTEUR).props.value).toBe('33');
  mettreEnPanne(false);
  expect(await lignes()).toMatchObject([{ poids_g: null, prix_centimes: 100 }]);
});

/** Appuis répétés jusqu'à la fin de l'écriture et juste après, avant que l'écran suivant soit dessiné. */
const marteler = (appui: () => void) =>
  act(async () => {
    for (let i = 0; i < 300; i++) {
      appui();
      await Promise.resolve();
    }
  });

it('appuis répétés sur « Enregistrer la pièce » : une seule pièce', async () => {
  await ouvrirEcran('/catalogue/ajouter?depuis=moteur&nom=M');
  await taper(POIDS_MOTEUR, '31');
  const bouton = await screen.findByRole('button', { name: perso.enregistrer });
  await marteler(bouton.props.onClick as () => void);
  await titre('M');
  expect(await lignes()).toHaveLength(1);
});

it('appuis répétés sur « Enregistrer la correction » : retour à la fiche, pas plus loin', async () => {
  await ouvrirEcran('/catalogue/moteur');
  await appuyer(/^XING2/);
  await appuyer(cat.fiche.corriger);
  await screen.findByText(perso.corriger.aide);
  await taper(POIDS_MOTEUR, '33');
  const bouton = await screen.findByRole('button', { name: perso.corriger.enregistrer });
  await marteler(bouton.props.onClick as () => void);
  expect(await screen.findByRole('button', { name: cat.fiche.corriger })).toBeTruthy();
});

it('double appui sur « Retirer » : un seul retour en arrière', async () => {
  await ajouterMoteur();
  await ouvrirEcran('/plus/catalogue');
  await appuyer(/^Mes pièces/);
  await appuyer(/^Abeille/);
  const bouton = await screen.findByRole('button', { name: perso.retirer });
  const appui = bouton.props.onClick as () => void;
  await act(async () => {
    appui();
    appui();
  });
  await titre(perso.titre);
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  expect(await screen.findByRole('button', { name: /^Abeille/ })).toBeTruthy();
});

it('brouillon d’une correction retrouvé après une mise à jour du catalogue : seule la valeur tapée est corrigée', async () => {
  const premiere = await ouvrirEcran('/catalogue/modifier/xing');
  await taper(POIDS_MOTEUR, '33');
  await act(async () => jest.advanceTimersByTime(300));
  const garde = mockStockage.get('brouillon.piece.xing')!;
  await premiere.unmount();
  mockStockage.set('brouillon.piece.xing', garde);
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(xing({ kv: 1800 }));
  await ouvrirEcran('/catalogue/modifier/xing');
  expect(screen.getByText(perso.brouillon)).toBeTruthy();
  await appuyer(perso.corriger.enregistrer);
  await titre('XING2');
  expect((await lignes()).map(({ poids_g, caracteristiques }) => ({ poids_g, caracteristiques }))).toEqual([{ poids_g: 33, caracteristiques: {} }]);
});

it('brouillon d’avant cette correction, sans valeurs de départ : repris tel quel', async () => {
  const saisie = { ...saisieDe({ piece: catalogue.pieces[0] }), poids: '33' };
  mockStockage.set('brouillon.piece.xing', JSON.stringify({ version: 1, saisie }));
  await ouvrirEcran('/catalogue/modifier/xing');
  expect(screen.getByText(perso.brouillon)).toBeTruthy();
  expect(screen.getByLabelText(POIDS_MOTEUR).props.value).toBe('33');
});

it('catalogue illisible : le formulaire d’ajout garde un moyen de sortir', async () => {
  jest.spyOn(chargeur, 'chargerCatalogue').mockImplementation(() => {
    throw new Error('illisible');
  });
  await renderRouter('./app', { initialUrl: '/catalogue/ajouter' });
  await screen.findByText(cat.erreur);
  expect(screen.getByRole('button', { name: commun.annuler })).toBeTruthy();
});

it('« Annuler » un retrait, base en panne : c’est dit, et la pièce n’est pas perdue', async () => {
  const id = await ajouterMoteur();
  await ouvrirEcran(`/catalogue/piece/${id}`);
  await appuyer(perso.retirer);
  await screen.findByText(perso.retiree);
  mettreEnPanne();
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  mettreEnPanne(false);
  expect(await lignes()).toMatchObject([{ id, nom: 'Abeille', poids_g: 31, archive: 1 }]);
});

it.each([
  ['moteur', [16, 16], [[19, 19]]],
  ['esc', [30.5, 30.5], [[20, 20]]],
  ['fc', [30.5, 30.5], [[25.5, 25.5], [20, 20]]],
  ['vtx', [20, 20], [[25.5, 25.5]]],
])('%s à plusieurs entraxes (045) : corriger le poids les garde, en corriger un transmet le groupe', async (categorie, entraxe_mm, autres_entraxes_mm) => {
  const livre = chargeur.creerCatalogue([
    fichierFictif([pieceMinimale(categorie, { id: 'x', nom: 'X', poids_g: 10, caracteristiques: { entraxe_mm, autres_entraxes_mm } })]),
  ]);
  const lire = async () => (await chargerPieces(donnees.depots, livre)).lire('catalogue', 'x')!;
  const enregistrer = async (changer: (saisie: Saisie) => Saisie) => {
    const prete = await lire();
    const controle = controler(changer(saisieDe(prete)), prete.catalogue);
    expect(controle.erreurs).toEqual([]);
    await corrigerPiece(donnees.depots, 'x', valeursCorrigees(controle, prete), livre);
  };

  await enregistrer((saisie) => ({ ...saisie, poids: '11' }));
  expect((await lignes())[0]).toMatchObject({ poids_g: 11, caracteristiques: {} });
  expect((await lignes())[0].caracteristiques).toEqual({});

  await enregistrer((saisie) => ({
    ...saisie,
    lignes: Object.fromEntries(Object.entries(saisie.lignes).map(([cle, [, , ...suite]]) => [cle, ['17', '17', ...suite]])),
  }));
  expect((await lignes())[0].caracteristiques).toEqual({ entraxe_mm: [17, 17], autres_entraxes_mm });
  expect((await lire()).piece.caracteristiques).toMatchObject({ entraxe_mm: [17, 17], autres_entraxes_mm });
});

describe('brouillon repris après une mise à jour du catalogue', () => {
  const esc = (caracteristiques: object, poids_g = 15) =>
    chargeur.creerCatalogue([fichierFictif([pieceMinimale('esc', { id: 'e', nom: 'E', poids_g, caracteristiques })])]);
  const AVANT = { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]], courant_continu_a: 50, s_min: 3, s_max: 6 };
  const APRES = { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[25.5, 25.5]], courant_continu_a: 60, s_min: 2, s_max: 8 };
  const LIGNE = cat.champ.entraxe_mm;
  const POIDS = `${cat.poids.unite}, g`;

  /** Saisit sur l'ancien catalogue, ferme, met le catalogue à jour, rouvre et enregistre. */
  const reprendre = async (saisir: () => Promise<void>) => {
    jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(esc(AVANT));
    const premiere = await ouvrirEcran('/catalogue/modifier/e');
    await saisir();
    await premiere.unmount();
    expect(mockStockage.has('brouillon.piece.e')).toBe(true);
    jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(esc(APRES, 16));
    await ouvrirEcran('/catalogue/modifier/e');
    expect(screen.getByText(perso.brouillon)).toBeTruthy();
    await appuyer(perso.corriger.enregistrer);
    await titre('E');
    return (await lignes()).map(({ poids_g, prix_centimes, caracteristiques }) => ({ poids_g, prix_centimes, caracteristiques }));
  };
  const RIEN = { poids_g: null, prix_centimes: null, caracteristiques: {} };

  it('prix seul', async () => {
    expect(await reprendre(async () => void (await taper('Prix payé, €', '12,5')))).toEqual([{ ...RIEN, prix_centimes: 1250 }]);
  });

  it('une borne : la plage tapée entière, rien d’autre', async () => {
    const lu = await reprendre(async () => {
      await appuyer(/^Batteries acceptées, 3S/);
      await taper(MAX, '4');
    });
    expect(lu).toEqual([{ ...RIEN, caracteristiques: { s_min: 3, s_max: 4 } }]);
  });

  it('un entraxe : le groupe tapé entier, rien d’autre', async () => {
    const lu = await reprendre(async () => {
      await appuyer(new RegExp(`^${LIGNE}, 30,5`));
      await taper(`${LIGNE} 2, Largeur, mm`, '26');
      await taper(`${LIGNE} 2, Longueur, mm`, '26');
    });
    expect(lu).toEqual([{ ...RIEN, caracteristiques: { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[26, 26]] } }]);
  });

  it('champ vidé : rétabli, donc la valeur d’aujourd’hui', async () => {
    const lu = await reprendre(async () => {
      await taper(POIDS, '');
      await appuyer(/^Courant continu par moteur, 50/);
      await taper('Courant continu par moteur, A', '');
    });
    expect(lu).toEqual([]);
  });

  it('correction d’avant et brouillon par-dessus : les deux restent, le reste suit', async () => {
    await corrigerPiece(donnees.depots, 'e', { poids_g: 14, caracteristiques: { courant_continu_a: 45 } }, esc(AVANT));
    const lu = await reprendre(async () => void (await taper('Prix payé, €', '9')));
    expect(lu).toEqual([{ poids_g: 14, prix_centimes: 900, caracteristiques: { courant_continu_a: 45 } }]);
  });

  // Défaut 6 de la revue du 014 : à passer en `it` une fois corrigé.
  it.failing('valeur déjà corrigée puis rétablie dans le brouillon : elle suit le catalogue', async () => {
    await corrigerPiece(donnees.depots, 'e', { poids_g: 14, caracteristiques: {} }, esc(AVANT));
    expect(await reprendre(async () => void (await appuyer(new RegExp(`^${perso.corriger.retablir}`))))).toEqual([]);
  });
});

it('enregistrement lent : « Annuler » attend ; après l’échec, il marche de nouveau, saisie intacte', async () => {
  await ouvrirEcran('/catalogue/moteur');
  await appuyer(/^XING2/);
  await appuyer(cat.fiche.corriger);
  await screen.findByText(perso.corriger.aide);
  await taper(POIDS_MOTEUR, '33');
  let echouer = () => {};
  const lent = jest.spyOn(donnees.depots.piecesPerso, 'enregistrerCorrection').mockImplementationOnce(
    () => new Promise((_, rejeter) => (echouer = () => rejeter(new Error('panne')))),
  );
  await appuyer(perso.corriger.enregistrer);
  expect(lent).toHaveBeenCalled();
  await appuyer(commun.annuler);
  expect(screen.queryByText(perso.abandon)).toBeNull();
  await act(async () => echouer());
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  await appuyer(commun.annuler);
  expect(screen.getByText(perso.abandon)).toBeTruthy();
  await appuyer(perso['abandon.oui']);
  expect(await screen.findByRole('button', { name: cat.fiche.corriger })).toBeTruthy();
  expect(await lignes()).toEqual([]);
});

it('« Retirer » en échec : un nouvel essai marche', async () => {
  const id = await ajouterMoteur();
  await ouvrirEcran(`/catalogue/piece/${id}`);
  await screen.findByRole('button', { name: perso.retirer });
  mettreEnPanne();
  await appuyer(perso.retirer);
  expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  mettreEnPanne(false);
  await appuyer(perso.retirer);
  expect(await screen.findByText(perso.retiree)).toBeTruthy();
  expect(await lignes()).toMatchObject([{ archive: 1 }]);
});

it('Lucid livrée sur un châssis en 20 mm : « ok » grâce au second entraxe, plus jamais s’il est retiré ou changé', async () => {
  const ID = 'esc-tbs-lucid-6s-60a-4-en-1';
  const niveau = async () => {
    const { piece } = (await chargerPieces(donnees.depots, reel)).lire('catalogue', ID)!;
    const fc = reel.pieceParId('fc-tbs-lucid-fc-pro')!;
    return controlerEntraxePile(
      buildCompatible({ chassis: { entraxes_pile_mm: [[20, 20]] }, fc: { ...fc.caracteristiques }, esc: { ...piece.caracteristiques } }),
    ).niveau;
  };
  const corriger = async (textes: string[]) => {
    const prete = (await chargerPieces(donnees.depots, reel)).lire('catalogue', ID)!;
    const saisie = saisieDe(prete);
    const controle = controler({ ...saisie, lignes: { ...saisie.lignes, 'cat.champ.entraxe_mm': textes } }, prete.catalogue);
    await corrigerPiece(donnees.depots, ID, valeursCorrigees(controle, prete), reel);
  };
  expect(await niveau()).toBe('ok');
  await corriger(['30,5', '30,5']);
  expect(await niveau()).toBe('rouge');
  await corriger(['30,5', '30,5', '25,5', '25,5']);
  expect(await niveau()).toBe('rouge');
  await corriger([]);
  expect(await niveau()).toBe('ok');
  expect(await lignes()).toEqual([]);
});

it('bandeau « Pièce retirée » : « Annuler » à droite, sans toucher le bord', async () => {
  await ouvrirEcran(`/catalogue/piece/${await ajouterMoteur()}`);
  await appuyer(perso.retirer);
  await screen.findByText(perso.retiree);
  const { marginLeft, paddingHorizontal } = styleDe(screen.getByRole('button', { name: commun.annuler }));
  expect(marginLeft).toBe('auto');
  expect(paddingHorizontal).toBeGreaterThanOrEqual(8);
});
