/** Écrans du catalogue (ticket 013) : accueil, catégorie, fiche. */
import { fireEvent, screen } from 'expo-router/testing-library';
import Storage from 'expo-sqlite/kv-store';
import { Dimensions, Linking } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import { fichierFictif, moteurFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import fr from '@/i18n/fr.json';
import { CLE_TAILLE } from '@/ui/catalogue/taille';

import { fichiersDe1500Pieces } from '../jeux/catalogue';
import { enEspacesSimples } from '../jeux/textes';
import './donnees-appli'; // dès le départ : il ajoute un `beforeAll`
import { lancerAppli, onglets, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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

const reel = chargeur.chargerCatalogue();
const XING = 'moteur-iflight-xing2-2306-1755kv';

const utiliser = (...fichiers: object[]) =>
  jest.spyOn(chargeur, 'chargerCatalogue').mockReturnValue(chargeur.creerCatalogue(fichiers));
const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const chercher = async (texte: string) => fireEvent.changeText(screen.getByLabelText(fr.cat.recherche), texte);
/** Noms lus des rangs affichés qui ouvrent une fiche ou une catégorie. */
const rangs = () =>
  screen
    .getAllByRole('button')
    .map((bouton) => enEspacesSimples(bouton.props.accessibilityLabel))
    .filter((nom) => nom.includes(', '));

prechargerAppli('/plus/catalogue', '/catalogue/moteur', `/catalogue/piece/${XING}`);
beforeEach(() => {
  mockStockage.clear();
  // Taille de police normale ; Jest simule sinon une police × 2.
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('accueil', () => {
  it('« Plus » → « Catalogue » : les 9 catégories dans l’ordre, avec leur compte, onglets gardés', async () => {
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: 'Plus' }));
    await appuyer(fr.cat.titre);
    expect(await screen.findByRole('header', { name: fr.cat.titre })).toBeTruthy();
    expect(onglets()).toHaveLength(4);
    const nombre = (categorie: string) =>
      reel.pieces.filter((piece) => piece.categorie === categorie && !piece.retiree).length;
    expect(rangs()).toEqual([
      'Mes pièces, 0 pièce',
      ...['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur'].map(
        (categorie) =>
          `${fr.cat.categorie[categorie as keyof typeof fr.cat.categorie]}, ${nombre(categorie)} pièces`,
      ),
    ]);
    await appuyer(fr.plus.titre);
    expect(await screen.findByRole('header', { name: fr.reglages.titre })).toBeTruthy();
  });

  it('« xing 2306 » : les moteurs iFlight 2306, sous « Moteurs » ; effacer ramène les catégories', async () => {
    await ouvrirEcran('/plus/catalogue');
    await chercher('xing 2306');
    expect(screen.getAllByRole('header').map((titre) => titre.props.children)).toEqual([
      fr.cat.titre,
      fr.cat.categorie.moteur,
    ]);
    for (const nom of ['XING-E Pro 2306 1700KV', 'XING-E Pro 2306 2450KV', 'XING2 2306 1755KV']) {
      expect(screen.getByText(nom)).toBeTruthy();
    }
    expect(rangs().every((nom) => /^XING.*2306.*, iFlight, /.test(nom))).toBe(true);

    await appuyer(fr.cat['recherche.effacer.a11y']);
    expect(rangs()).toHaveLength(10); // « Mes pièces » et les 9 catégories
    expect(screen.queryByText('XING2 2306 1755KV')).toBeNull();
  });

  it('ignore le filtre de taille gardé ; sans résultat, aucune action', async () => {
    mockStockage.set(CLE_TAILLE, '65mm');
    await ouvrirEcran('/plus/catalogue');
    await chercher('xing2 2306 1755');
    expect(screen.getByText('XING2 2306 1755KV')).toBeTruthy();
    await chercher('zzzz');
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
    expect(screen.queryByRole('button', { name: fr.cat.vide.toutes_tailles })).toBeNull();
  });

  it('une fiche ouverte depuis la recherche y ramène, texte gardé', async () => {
    await ouvrirEcran('/plus/catalogue');
    await chercher('xing2 2306 1755');
    await appuyer(/^XING2 2306 1755KV/);
    expect(await screen.findByText(fr.cat.poids.moteur)).toBeTruthy();
    await appuyer(fr.cat.titre);
    expect(screen.getByLabelText(fr.cat.recherche).props.value).toBe('xing2 2306 1755');
  });
});

describe('catégorie', () => {
  const FICHIER = fichierFictif([
    moteurFictif({ id: 'm-1', nom: 'Hélios 2207 1900KV', classes: ['5po', '3.5po'] }),
    moteurFictif({ id: 'm-2', nom: 'Hélios 2207 900KV', classes: ['5po'] }),
    moteurFictif({ id: 'm-3', nom: 'Ambre 1103', marque: 'Martinet', classes: ['75mm'] }, { s_max: 1, s_min: 1 }),
    moteurFictif({ id: 'm-4', nom: 'Retiré', retiree: true }),
  ]);

  it('triée par nom, nombres compris ; compte juste ; pièce retirée absente', async () => {
    utiliser(FICHIER);
    await ouvrirEcran('/catalogue/moteur');
    expect(rangs()).toEqual([
      'Ambre 1103, Martinet, 1S seulement, 30 grammes',
      'Hélios 2207 900KV, Écureuil, 4S à 6S, 30 grammes',
      'Hélios 2207 1900KV, Écureuil, 4S à 6S, 30 grammes',
    ]);
    expect(screen.getByText('3 pièces')).toBeTruthy();
    expect(screen.getByText('Martinet · 1S seulement')).toBeTruthy();
  });

  it.each([
    ['HELIOS', 2],
    ['ecureuil 1900', 1],
    ['martinet', 1],
  ])('recherche « %s », sans accents ni casse, nom et marque', async (texte, nombre) => {
    utiliser(FICHIER);
    await ouvrirEcran('/catalogue/moteur');
    await chercher(texte);
    expect(rangs()).toHaveLength(nombre);
    expect(screen.getByText(nombre === 1 ? '1 pièce' : `${nombre} pièces`)).toBeTruthy();
  });

  it('filtre : une pièce à deux classes est dans les deux ; choix repris après relance', async () => {
    utiliser(FICHIER);
    const premiere = await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : toutes tailles');
    expect(screen.getAllByRole('radio').map((choix) => choix.props.accessibilityLabel.replace(/\u00A0/g, ' '))).toEqual([
      'Toutes tailles', // majuscule dans la liste ouverte seulement
      '5 pouces',
      '3,5 pouces',
      'Whoop 75 mm', // 65 mm, 2, 2,5 et 3 pouces : aucune pièce ici, donc pas proposés
    ]);
    await fireEvent.press(screen.getByRole('radio', { name: '5 pouces' }));
    expect(rangs()).toHaveLength(2);
    expect(screen.queryByRole('radio')).toBeNull(); // la liste des tailles se referme

    await appuyer('Quad : 5 pouces');
    expect(screen.getByRole('radio', { name: '5 pouces' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: '3,5 pouces' }));
    expect(rangs()).toEqual([expect.stringContaining('1900KV')]);
    await premiere.unmount();

    await ouvrirEcran('/catalogue/moteur');
    expect(screen.getByRole('button', { name: 'Quad : 3,5 pouces' })).toBeTruthy();
    expect(rangs()).toHaveLength(1);
  });

  it('petit écran : les tailles qui ont une pièce, dans l’ordre ; une pièce retirée ne compte pas', async () => {
    Dimensions.set({ window: { width: 320, height: 568, scale: 2, fontScale: 1 } });
    utiliser(
      fichierFictif([
        moteurFictif({ id: 'm-1', nom: 'Hélios 1404', classes: ['3po', '2.5po'] }),
        moteurFictif({ id: 'm-2', nom: 'Hélios 0702', classes: ['65mm'], retiree: true }),
      ]),
      // Une autre catégorie suffit : la liste des tailles est la même partout.
      fichierFictif([pieceMinimale('chassis', { classes: ['2po'] })]),
    );
    await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : toutes tailles');
    const choix = () => screen.getAllByRole('radio').map((c) => c.props.accessibilityLabel.replace(/\u00A0/g, ' '));
    expect(choix()).toEqual(['Toutes tailles', '3 pouces', '2,5 pouces', '2 pouces']);
    await fireEvent.press(screen.getByRole('radio', { name: '2,5 pouces' }));
    expect(screen.getByRole('button', { name: 'Quad : 2,5 pouces' })).toBeTruthy();
    expect(rangs()).toHaveLength(1);
    expect(mockStockage.get(CLE_TAILLE)).toBe('2.5po');
  });

  it.each([
    ['7 pouces', '7po', 'EM2807 1350KV', 'F1303 5000KV'],
    ['3 pouces', '3po', 'F1303 5000KV', 'F2004 1700KV'],
    ['2,5 pouces', '2.5po', 'Spark 1106 4500KV', 'F1303 5000KV'],
    ['2 pouces', '2po', 'SPEEDX2 1104 7500KV', 'Spark 1106 4500KV'],
  ])('vrai catalogue, %s : seulement les moteurs de cette taille', async (libelle, classe, present, absent) => {
    await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : toutes tailles');
    await fireEvent.press(screen.getByRole('radio', { name: libelle }));
    expect(screen.getByRole('button', { name: `Quad : ${libelle}` })).toBeTruthy();
    const attendus = reel.pieces.filter((p) => p.categorie === 'moteur' && !p.retiree && p.classes.some((c) => c === classe));
    expect(screen.getByText(`${attendus.length} pièces`)).toBeTruthy();
    await chercher(present);
    expect(rangs()).toEqual([expect.stringContaining(present)]);
    await chercher(absent);
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
  });

  it.each([
    ['batterie', '7 pouces', '7po', 'VTC6 6S Li-ion 3000', 'Pizza 4S 600'],
    ['batterie', '3 pouces', '3po', 'TheFPV', 'Pizza 4S 600'],
    ['batterie', '2,5 pouces', '2.5po', 'Pizza 4S 600', 'TheFPV'],
    ['batterie', '2 pouces', '2po', 'Graphene 4S 380', 'Lightning 4S LiHV 750'],
    ['vtx', '2,5 pouces', '2.5po', 'Ape 600mW', 'O4 Air Unit Pro'],
    ['helice', '7 pouces', '7po', 'Hurricane 7050-3', 'Hurricane 3020-3'],
    ['chassis', '7 pouces', '7po', 'Rocky 7 SE', 'Foxwhoop 25'],
    ['helice', '3 pouces', '3po', 'Hurricane 3020-3', 'Hurricane 2520-3'],
    ['helice', '2,5 pouces', '2.5po', 'Hurricane 2520-3', 'Hurricane 2009-3'],
    ['helice', '2 pouces', '2po', 'Hurricane 2009-3', 'Hurricane 3020-3'],
    ['chassis', '3 pouces', '3po', 'CinemAh', 'Foxwhoop 25'],
    ['chassis', '2,5 pouces', '2.5po', 'Foxwhoop 25', 'Nanofly20'],
    ['chassis', '2 pouces', '2po', 'Nanofly20', 'CinemAh'],
  ])('vrai catalogue, %s, %s : seulement les pièces de cette taille (041-12, 041-15, 041-16)', async (categorie, libelle, classe, present, absent) => {
    await ouvrirEcran(`/catalogue/${categorie}`);
    await appuyer('Quad : toutes tailles');
    await fireEvent.press(screen.getByRole('radio', { name: libelle }));
    const attendus = reel.pieces.filter((p) => p.categorie === categorie && !p.retiree && p.classes.some((c) => c === classe));
    expect(screen.getByText(attendus.length > 1 ? `${attendus.length} pièces` : '1 pièce')).toBeTruthy();
    await chercher(present);
    expect(rangs()).toEqual([expect.stringContaining(present)]);
    await chercher(absent);
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
  });

  it('vrai catalogue : « 7 pouces » vient en premier ; ailleurs que dans les batteries, vide expliqué et sortie possible', async () => {
    const premier = await ouvrirEcran('/catalogue/batterie');
    await appuyer('Quad : toutes tailles');
    const choix = screen.getAllByRole('radio').map((c) => c.props.accessibilityLabel.replace(/\u00A0/g, ' '));
    expect(choix.slice(0, 3)).toEqual(['Toutes tailles', '7 pouces', '5 pouces']);
    await fireEvent.press(screen.getByRole('radio', { name: '7 pouces' }));
    expect(mockStockage.get(CLE_TAILLE)).toBe('7po');
    await premier.unmount();
    const vides = (['chassis', 'moteur', 'helice', 'esc', 'fc', 'camera', 'vtx', 'recepteur'] as const)
      .filter((categorie) => !reel.pieces.some((p) => p.categorie === categorie && !p.retiree && p.classes.some((c) => c === '7po')));
    for (const categorie of vides) {
      mockStockage.set(CLE_TAILLE, '7po');
      const ecran = await ouvrirEcran(`/catalogue/${categorie}`);
      expect(screen.getByRole('button', { name: 'Quad : 7 pouces' })).toBeTruthy();
      expect(rangs()).toHaveLength(0);
      expect(screen.getByText(fr.cat.vide.texte_taille)).toBeTruthy();
      await appuyer(fr.cat.vide.toutes_tailles);
      expect(rangs().length).toBeGreaterThan(0);
      await ecran.unmount();
    }
  });

  it('taille gardée qui n’a plus de pièce : encore dans la liste, cochée', async () => {
    mockStockage.set(CLE_TAILLE, '2po');
    utiliser(FICHIER);
    await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : 2 pouces');
    expect(screen.getByRole('radio', { name: '2 pouces' })).toBeChecked();
  });

  it('catalogue livré : aucune taille de 2 à 3 pouces tant qu’aucune pièce ne l’a', async () => {
    await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : toutes tailles');
    const livrees = new Set(reel.pieces.filter((piece) => !piece.retiree).flatMap((piece) => piece.classes));
    expect(screen.getAllByRole('radio')).toHaveLength(1 + livrees.size);
    expect(screen.queryAllByRole('radio', { name: '2 pouces' })).toHaveLength(livrees.has('2po') ? 1 : 0);
  });

  it.each(['12po', ''])('taille enregistrée inconnue (« %s ») : toutes tailles', async (valeur) => {
    mockStockage.set(CLE_TAILLE, valeur);
    await ouvrirEcran('/catalogue/moteur');
    expect(screen.getByRole('button', { name: 'Quad : toutes tailles' })).toBeTruthy();
  });

  it('enregistrement du filtre impossible : il s’applique quand même', async () => {
    utiliser(FICHIER);
    jest.mocked(Storage.setItemSync).mockImplementationOnce(() => {
      throw new Error('plus de place');
    });
    await ouvrirEcran('/catalogue/moteur');
    await appuyer('Quad : toutes tailles');
    await fireEvent.press(screen.getByRole('radio', { name: 'Whoop 75 mm' }));
    expect(rangs()).toHaveLength(1);
  });

  it('aucun résultat : « toutes les tailles » seulement avec un filtre, et garde le texte cherché', async () => {
    mockStockage.set(CLE_TAILLE, '5po');
    utiliser(FICHIER);
    await ouvrirEcran('/catalogue/moteur');
    await chercher('ambre');
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
    expect(screen.queryByText(/^0 pièce/)).toBeNull();

    await appuyer(fr.cat.vide.toutes_tailles);
    expect(screen.getByLabelText(fr.cat.recherche).props.value).toBe('ambre');
    expect(rangs()).toHaveLength(1);
    expect(mockStockage.get(CLE_TAILLE)).toBe('toutes');

    await chercher('zzzz');
    expect(screen.getByText(fr.cat.vide.titre)).toBeTruthy();
    expect(screen.queryByRole('button', { name: fr.cat.vide.toutes_tailles })).toBeNull();
  });

  it('une carte tout-en-un le dit dans la liste', async () => {
    utiliser(fichierFictif([pieceMinimale('fc', { caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } })]));
    await ouvrirEcran('/catalogue/fc');
    expect(screen.getByText('Intègre aussi : ESC, VTX, récepteur')).toBeTruthy();
  });

  it('zones tactiles d’au moins 48, rangs d’au moins 56', async () => {
    utiliser(FICHIER);
    await ouvrirEcran('/catalogue/moteur');
    await chercher('helios');
    await appuyer('Quad : toutes tailles');
    for (const zone of [...screen.getAllByRole('button'), ...screen.getAllByRole('radio')]) {
      expect(styleDe(zone).minHeight).toBeGreaterThanOrEqual(48);
    }
    expect(styleDe(screen.getByRole('button', { name: /2207 900KV/ })).minHeight).toBeGreaterThanOrEqual(56);
    expect(styleDe(screen.getByRole('button', { name: fr.cat['recherche.effacer.a11y'] })).width).toBeGreaterThanOrEqual(48);
  });

  it('police agrandie : le poids passe sous le nom', async () => {
    utiliser(FICHIER);
    Dimensions.set({ window: { width: 320, height: 700, scale: 2, fontScale: 2 } });
    await ouvrirEcran('/catalogue/moteur');
    expect(styleDe(screen.getByRole('button', { name: /^Ambre/ })).flexDirection).toBe('column');
  });
});

describe('fiche', () => {
  it('XING2 2306 1755KV : valeurs, poussée manquante expliquée, réserve, source ; retour à « Moteurs »', async () => {
    const piece = reel.pieceParId(XING);
    if (!piece) throw new Error('pièce absente');
    await ouvrirEcran(`/catalogue/piece/${XING}`);
    expect(screen.getByRole('header', { name: 'XING2 2306 1755KV' })).toBeTruthy();
    expect(screen.getByText('iFlight · Moteur · 5 pouces')).toBeTruthy();
    expect(screen.getByLabelText("Poids d'un seul moteur, 32,5 grammes")).toBeTruthy();
    expect(screen.getByText('32,5\u00A0g')).toBeTruthy();
    expect(screen.getByLabelText('KV, 1\u202F755')).toBeTruthy();
    expect(screen.getByLabelText('Entraxe des trous moteur, 16 × 16 mm')).toBeTruthy();
    expect(screen.getByLabelText('Courant maximal, 36,21\u00A0A')).toBeTruthy();
    expect(screen.getByLabelText("Batteries acceptées, jusqu'à 6S")).toBeTruthy();
    expect(
      screen.getByLabelText(`Tableau de poussée, Donnée manquante. ${fr.cat.fiche.poussee_manquante}`),
    ).toBeTruthy();
    expect(screen.getByText(fr.cat.reserve.s_max_deduit)).toBeTruthy();
    expect(screen.getByText('Fiche du fabricant, consultée le 25 décembre 2026.')).toBeTruthy();

    await appuyer(fr.cat.categorie.moteur);
    expect(await screen.findByRole('header', { name: fr.cat.categorie.moteur })).toBeTruthy();
  });

  it('le lien ouvre l’adresse de la source telle quelle', async () => {
    const ouverture = jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('aucun navigateur'));
    await ouvrirEcran(`/catalogue/piece/${XING}`);
    await fireEvent.press(screen.getByRole('link', { name: 'Voir la source (shop.iflight.com)' }));
    expect(ouverture.mock.calls).toEqual([[reel.pieceParId(XING)?.source.url]]);
    expect(screen.getByRole('header', { name: 'XING2 2306 1755KV' })).toBeTruthy();
  });

  it('carte tout-en-un, pièce retirée, réserves : une ligne chacune ; remarque jamais affichée', async () => {
    utiliser(
      fichierFictif([
        pieceMinimale('fc', {
          caracteristiques: { roles_integres: ['esc', 'vtx'] },
          retiree: true,
          source: {
            type: 'boutique',
            url: 'https://www.exemple.test/fiche?a=1',
            verifie_le: '2026-12-01',
            remarque: 'Note interne',
            reserves: ['courant_esc_ambigu', 'poids_approche'],
          },
        }),
      ]),
    );
    await ouvrirEcran('/catalogue/piece/fc-minimal');
    expect(screen.getByText('Intègre aussi : ESC, VTX')).toBeTruthy();
    expect(screen.getByText(fr.cat.fiche.retiree)).toBeTruthy();
    expect(screen.getByText(fr.cat.reserve.courant_esc_ambigu)).toBeTruthy();
    expect(screen.getByText(fr.cat.reserve.poids_approche)).toBeTruthy();
    expect(screen.queryByText(/Note interne/)).toBeNull();
    expect(screen.getByText("Page d'une boutique, consultée le 1 décembre 2026.")).toBeTruthy();
    expect(screen.getByLabelText('Courant continu par moteur, Donnée manquante')).toBeTruthy();
  });

  it('mesure de l’équipe : pas de lien', async () => {
    utiliser(
      fichierFictif([pieceMinimale('recepteur', { source: { type: 'mesure_porteur', verifie_le: '2026-12-25' } })]),
    );
    await ouvrirEcran('/catalogue/piece/recepteur-minimal');
    expect(screen.getByText("Mesurée par l'équipe d'Atelier FPV le 25 décembre 2026.")).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByText(fr.commun.donnee_manquante)).toBeNull(); // poids et source seulement
  });

  it.each(['/catalogue/piece/inconnue', '/catalogue/inconnue'])('%s : ramène au catalogue', async (adresse) => {
    await ouvrirEcran(adresse);
    expect(await screen.findByRole('header', { name: fr.cat.titre })).toBeTruthy();
  });
});

describe('1 500 pièces d’essai', () => {
  it('comptes, tri, filtre et recherche justes ; seules les lignes proches de l’écran sont dessinées', async () => {
    utiliser(...fichiersDe1500Pieces());
    await ouvrirEcran('/plus/catalogue');
    expect(rangs().map((nom) => nom.split(', ')[1])).toEqual(
      ['0 pièce', ...[150, 300, 150, 150, 150, 150, 150, 150, 150].map((nombre) => `${nombre} pièces`)],
    );
    await appuyer('Moteurs, 300 pièces');
    expect(await screen.findByText('300 pièces')).toBeTruthy();
    expect(rangs().slice(0, 3)).toEqual([1, 2, 3].map((n) => expect.stringMatching(new RegExp(`^Essai moteur ${n},`))));
    expect(rangs().length).toBeLessThan(100);

    await appuyer('Quad : toutes tailles');
    await fireEvent.press(screen.getByRole('radio', { name: '5 pouces' }));
    expect(screen.getByText('75 pièces')).toBeTruthy();
    await chercher('ecureuil moteur');
    expect(screen.getByText('25 pièces')).toBeTruthy(); // numéros multiples de 12
    expect(rangs()[0]).toMatch(/^Essai moteur 12,/);
  });
});

describe('erreur de lecture', () => {
  it.each(['/plus/catalogue', '/catalogue/moteur', `/catalogue/piece/${XING}`])(
    '%s : message, puis « Réessayer » relit',
    async (adresse) => {
      const lecture = jest.spyOn(chargeur, 'chargerCatalogue').mockImplementation(() => {
        throw new Error('illisible');
      });
      await ouvrirEcran(adresse);
      expect(screen.getByText(fr.cat.erreur)).toBeTruthy();
      await appuyer(fr.commun.reessayer);
      expect(screen.getByText(fr.cat.erreur)).toBeTruthy();
      lecture.mockReturnValue(reel);
      await appuyer(fr.commun.reessayer);
      expect(screen.queryByText(fr.cat.erreur)).toBeNull();
    },
  );
});

describe('version diffusée', () => {
  it('« Plus » ne montre pas le catalogue, ou le montre avec le calculateur', async () => {
    simulerVersionDiffusee();
    const cachee = await ouvrirEcran('/plus');
    expect(screen.queryByRole('button', { name: fr.cat.titre })).toBeNull();
    await cachee.unmount();
    simulerVersionDiffusee('calculateur');
    await ouvrirEcran('/plus');
    expect(screen.getByRole('button', { name: fr.cat.titre })).toBeTruthy();
  });

  it.each(['/plus/catalogue', '/catalogue/moteur', `/catalogue/piece/${XING}`])(
    'lien direct vers %s : « Plus », avec ses onglets',
    async (adresse) => {
      simulerVersionDiffusee('batteries');
      await ouvrirEcran(adresse);
      expect(onglets()).toEqual(['Batteries', 'Plus']);
      expect(screen.getByRole('tab', { selected: true }).props.accessibilityLabel).toBe('Plus');
      expect(screen.getByRole('header', { name: fr.plus.titre })).toBeTruthy();
    },
  );
});
