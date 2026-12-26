/** « Mes batteries » (ticket 024a) : liste, tri, ajout d'une batterie ou d'une série, dans la vraie appli et sur une vraie base. */
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { getRandomBytes } from 'expo-crypto';
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library';
import { AppState, BackHandler, Dimensions, Platform, ScrollView, type AppStateStatus } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { CLE_TRI } from '@/ui/batteries/tri';
import { ecrireJour, formaterDate } from '@/ui/nombres';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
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
jest.mock('expo-crypto', () => ({ getRandomBytes: jest.fn() }));
jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: (props: object) => jest.requireActual('react').createElement(View, { testID: 'calendrier', ...props }),
    DateTimePickerAndroid: { open: jest.fn() },
  };
});

const { bat, perso, cat, commun } = fr;
const BROUILLON = 'brouillon.batterie.ajout';
const AJOUT = '/batteries/ajouter';
const CHAMP_S = `${cat.champ.s}, S`;
const CAPACITE = `${cat.champ.capacite_mah}, mAh`;
const PRIX = `${bat.ajout.prix}, €`;
const POIDS = `${bat.ajout.poids}, g`;
const JOUR_MS = 24 * 3_600_000;

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let codes = 0;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const cocher = (name: string) => fireEvent.press(screen.getByRole('radio', { name }));
const champ = (libelle: string) => screen.getByLabelText(libelle);
const taper = (libelle: string, texte: string) => fireEvent.changeText(champ(libelle), texte);
const lister = async () => (await donnees.depots.batteries.lister()).lignes;
const enregistrerN = (n: number) => bat.ajout.enregistrer_other.replace('{{n}}', String(n));
const passerA = async (nombre: number) => {
  for (let n = 1; n < nombre; n += 1) await fireEvent.press(champ(bat.ajout['plus.a11y']));
};
const remplir = async () => {
  await taper(CHAMP_S, '6');
  await taper(CAPACITE, '1 300');
};
const creer = (numero: string, plus: Partial<NouvelleBatterie> = {}) =>
  donnees.depots.batteries.creer({ numero, code: `CODE${String((codes += 1)).padStart(4, 'A')}`, s: 6, capacite_mah: 1300, c: 160, ...plus });
/** Écrit en base ce que l'appli n'écrirait pas : état inconnu, date illisible. */
async function forcer(id: string, colonne: 'etat' | 'chargee_depuis', valeur: string) {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer(`UPDATE batterie SET ${colonne} = ? WHERE id = ?`, [valeur, id]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
}
const ajouterCycles = async (batterie_id: string, nombre: number) => {
  for (let i = 0; i < nombre; i += 1) {
    await donnees.base.executer('INSERT INTO cycle (id, batterie_id, date) VALUES (?, ?, ?)', [`${batterie_id}-${i}`, batterie_id, '2026-01-01T00:00:00.000Z']);
  }
};
const lignes = () => screen.getAllByLabelText(/^Batterie /).map((ligne) => enEspacesSimples(ligne.props.accessibilityLabel as string));
const numeros = () => lignes().map((ligne) => /^Batterie ([^,]+),/.exec(ligne)![1]);
/** L'enregistrement est fini : la confirmation est là. */
const confirmee = () => screen.findByText(/ajoutées?$/);
const laListe = () => screen.findByText(bat.avertissement.general);
/** L'appli passe en arrière-plan (ou revient), pour tous ceux qui l'écoutent. */
const changerEtatAppli = (etat: AppStateStatus) =>
  act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecouter]) => ecouter(etat)));

prechargerAppli('/batteries', AJOUT);
beforeEach(async () => {
  mockStockage.clear();
  codes = 0;
  donnees = await nouvelleBase();
  let octet = 0;
  // Compteur en base 32 : 8 octets toujours différents, comme le vrai tirage.
  jest.mocked(getRandomBytes).mockImplementation((nombre) => {
    octet += 1;
    return Uint8Array.from({ length: nombre }, (_, i) => Math.floor(octet / 32 ** i) % 32);
  });
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('liste', () => {
  it('vide : une phrase et « Ajouter », ni tri ni « pas encore disponible »', async () => {
    await lancerAppli();
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(screen.queryByText(commun.pas_encore_disponible)).toBeNull();
    expect(screen.queryByRole('button', { name: /^Tri/ })).toBeNull();
    await appuyer(commun.ajouter);
    expect(await screen.findByRole('header', { name: bat.ajout.titre })).toBeTruthy();
  });

  it('erreur de lecture : le dit, puis « Réessayer » montre la liste', async () => {
    await creer('B-01');
    mettreEnPanne();
    await lancerAppli();
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    expect(screen.queryByText(bat.liste.vide)).toBeNull();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await laListe();
    expect(numeros()).toEqual(['B-01']);
  });

  /** Ordre de création sans rapport avec aucun tri. */
  async function parc() {
    const etats: [string, EtatBatterie, number, string | null][] = [
      ['Retirée', 'retiree', 5, '2024-01-10'],
      ['Bonne-1', 'bonne', 1, null],
      ['Bonne-3', 'bonne', 3, '2026-12-20'],
      ['Illisible', 'bonne', 0, null],
      ['Surveiller', 'a_surveiller', 2, '2025-05-02'],
      ['Gonflée', 'gonflee', 0, '2026-01-01'],
    ];
    for (const [numero, etat, cycles, date_achat] of etats) {
      const { id } = await creer(numero, { date_achat });
      if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(id, etat);
      await ajouterCycles(id, cycles);
      if (numero === 'Illisible') await forcer(id, 'etat', 'Gonflée?');
    }
  }

  it('trois tris, illisible toujours en tête ; le choix survit à un redémarrage', async () => {
    await parc();
    const premiere = await lancerAppli();
    await laListe();
    expect(numeros()).toEqual(['Illisible', 'Gonflée', 'Surveiller', 'Bonne-3', 'Bonne-1', 'Retirée']);

    await appuyer(bat.liste.tri.etat);
    expect(screen.getByRole('radio', { name: bat.liste.tri.etat })).toBeChecked();
    await cocher(bat.liste.tri.cycles);
    expect(screen.queryByRole('radio')).toBeNull();
    expect(numeros()).toEqual(['Illisible', 'Retirée', 'Bonne-3', 'Surveiller', 'Bonne-1', 'Gonflée']);

    await appuyer(bat.liste.tri.cycles);
    await cocher(bat.liste.tri.achat);
    const parAchat = ['Illisible', 'Retirée', 'Surveiller', 'Gonflée', 'Bonne-3', 'Bonne-1'];
    expect(numeros()).toEqual(parAchat);
    await premiere.unmount();

    await lancerAppli();
    await laListe();
    expect(await bouton(bat.liste.tri.achat)).toBeTruthy();
    expect(numeros()).toEqual(parAchat);
    expect(mockStockage.get(CLE_TRI)).toBe('achat');
  });

  it('état illisible : texte de sécurité en entier, jamais « Bonne » ni « Gonflée »', async () => {
    const { id } = await creer('B-01');
    await forcer(id, 'etat', 'neuve');
    await lancerAppli();
    await laListe();
    expect(screen.getByText(bat.illisible.titre)).toBeTruthy();
    expect(screen.getByText(bat.illisible.texte).props.numberOfLines).toBeUndefined();
    expect(screen.queryByText(bat.etat.bonne)).toBeNull();
    expect(screen.queryByText(bat.etat['gonflee.badge'])).toBeNull();
    // Non chargée : rien n'en est dit. Ses cycles ne sont pas affichés, donc pas lus.
    expect(screen.queryByText(/chargée/i)).toBeNull();
    expect(lignes()).toEqual([`Batterie B-01, État illisible. ${bat.illisible.texte}`]);
  });

  it('état illisible et encore chargée : la mention entre l’état et la consigne, sans aucune action', async () => {
    const ilYA = (jours: number) => new Date(Date.now() - jours * JOUR_MS).toISOString();
    const cas: [string, string, string][] = [
      ['B-01', ilYA(4), 'Chargée depuis 4 jours'],
      ['B-02', 'hier soir', bat.liste.chargee_sans_date],
      ['B-03', ilYA(-2), bat.liste.chargee_sans_date],
      ['B-04', ilYA(62), bat.liste.chargee_sans_date],
    ];
    for (const [numero, date] of cas) {
      const { id } = await creer(numero);
      await forcer(id, 'chargee_depuis', date);
      await forcer(id, 'etat', 'neuve');
    }
    await lancerAppli();
    await laListe();
    expect(lignes()).toEqual(cas.map(([numero, , charge]) => `Batterie ${numero}, État illisible, ${charge}. ${bat.illisible.texte}`));
    for (const [numero, , charge] of cas) {
      const ligne = within(screen.getByLabelText(new RegExp(`^Batterie ${numero},`)));
      expect(ligne.getAllByText(/./).map((texte) => enEspacesSimples(String(texte.props.children)))).toEqual([numero, bat.illisible.titre, charge, bat.illisible.texte]);
      expect(ligne.queryByRole('button')).toBeNull();
    }
  });

  it('lecture d’écran : tout ce qui est affiché, l’état et la charge d’abord, rien pour une partie absente', async () => {
    const nom = 'Une, , batterie au nom vraiment très long '.repeat(4).trim();
    const cas: [string, Partial<NouvelleBatterie>, EtatBatterie, number, string][] = [
      ['B-05', { nom: 'Verte' }, 'bonne', 31, 'Bonne, Chargée, date à vérifier, Verte, 6 éléments, 1 300 milliampères-heures, taux de décharge 160 C, 31 cycles'],
      ['B-04', {}, 'a_surveiller', 86, 'À surveiller, 6 éléments, 1 300 milliampères-heures, taux de décharge 160 C, 86 cycles'],
      ['B-09', { c: null }, 'bonne', 1, 'Bonne, 6 éléments, 1 300 milliampères-heures, 1 cycle'],
      ['B-03', { nom, s: 1, capacite_mah: 1_000_000, c: null }, 'gonflee', 0, `Gonflée : ne plus utiliser, ${nom}, 1 élément, 1 000 000 milliampères-heures, 0 cycle`],
    ];
    for (const [numero, plus, etat, cycles] of cas) {
      const { id } = await creer(numero, plus);
      if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(id, etat);
      await ajouterCycles(id, cycles);
      if (numero === 'B-05') await forcer(id, 'chargee_depuis', 'hier soir');
    }
    await lancerAppli();
    await laListe();
    expect(lignes().sort()).toEqual(cas.map(([numero, , , , texte]) => `Batterie ${numero}, ${texte}`).sort());
  });

  it('charge : une durée seulement si la date est fiable', async () => {
    const maintenant = new Date();
    const ilYA = (jours: number) => {
      const date = new Date(maintenant);
      date.setDate(date.getDate() - jours);
      return date.toISOString();
    };
    const cas: [string, string, string][] = [
      ['jour', ilYA(0), "Chargée aujourd'hui"],
      ['hier', ilYA(1), 'Chargée depuis 1 jour'],
      ['60', ilYA(60), 'Chargée depuis 60 jours'],
      ['61', ilYA(61), 'Chargée, date à vérifier'],
      ['demain', ilYA(-1), 'Chargée, date à vérifier'],
      ['illisible', 'hier soir', 'Chargée, date à vérifier'],
    ];
    for (const [numero, date] of cas) await forcer((await creer(numero)).id, 'chargee_depuis', date);
    await creer('vide');
    await lancerAppli();
    await laListe();
    const suite = '6 éléments, 1 300 milliampères-heures, taux de décharge 160 C, 0 cycle';
    expect(lignes()).toEqual([
      ...cas.map(([numero, , texte]) => `Batterie ${numero}, Bonne, ${texte}, ${suite}`),
      `Batterie vide, Bonne, ${suite}`,
    ]);
    for (const [numero, , texte] of cas) {
      expect(within(screen.getByLabelText(new RegExp(`^Batterie ${numero},`))).getByText(texte)).toBeTruthy();
    }
  });

  it('gonflée et chargée : le badge et la mention ; retirée aussi', async () => {
    for (const [numero, etat] of [['B-03', 'gonflee'], ['B-02', 'retiree']] as const) {
      const { id } = await creer(numero);
      await donnees.depots.batteries.changerEtat(id, etat);
      await forcer(id, 'chargee_depuis', new Date().toISOString());
    }
    await lancerAppli();
    await laListe();
    for (const [numero, badge] of [['B-03', bat.etat['gonflee.badge']], ['B-02', bat.etat['retiree.badge']]]) {
      const ligne = within(screen.getByLabelText(new RegExp(`^Batterie ${numero}, ${badge}, ${bat.liste.chargee_aujourdhui}`)));
      expect(ligne.getByText(badge)).toBeTruthy();
      expect(ligne.getByText(bat.liste.chargee_aujourdhui)).toBeTruthy();
    }
  });

  it('l’appli revient le lendemain : « aujourd’hui » devient « depuis 1 jour »', async () => {
    const { id } = await creer('B-01');
    await forcer(id, 'chargee_depuis', new Date().toISOString());
    await lancerAppli();
    expect(await screen.findByText(bat.liste.chargee_aujourdhui)).toBeTruthy();
    await forcer(id, 'chargee_depuis', new Date(Date.now() - JOUR_MS).toISOString());
    await changerEtatAppli('active');
    expect(await screen.findByText('Chargée depuis 1 jour')).toBeTruthy();
  });

  it('caractéristiques, C inconnu, nom long sur 2 lignes ; aucune ligne ni bouton sans destination', async () => {
    const nom = 'Une batterie au nom vraiment très long '.repeat(4).trim();
    await creer('B-01', { nom });
    await creer('B-02', { c: null });
    await lancerAppli();
    await laListe();
    expect(screen.getByText('6S · 1\u202f300\u00a0mAh · 160C')).toBeTruthy();
    expect(screen.getByText('6S · 1\u202f300\u00a0mAh')).toBeTruthy();
    expect(screen.getByText(nom).props.numberOfLines).toBe(2);
    // Bouton de mode, menu, tri, « Ajouter », les deux lignes et « Scanner ».
    expect(screen.getAllByRole('button').slice(0, 4).map((b) => enEspacesSimples(b.props.accessibilityLabel))).toEqual([
      fr.apparence['terrain.a11y'], bat.liste['menu.a11y'], bat.liste.tri.etat, bat.ajout.titre,
    ]);
    expect(screen.getAllByRole('button').slice(4)).toEqual([
      ...screen.getAllByLabelText(/^Batterie /),
      screen.getByRole('button', { name: bat.liste.scanner }),
    ]);
    for (const b of screen.getAllByRole('button')) expect(styleDe(b).minHeight ?? styleDe(b).height).toBeGreaterThanOrEqual(48);
  });

  it('police × 2 : « Gonflée : ne plus utiliser » sans coupure, cycles d’un bloc sous l’état', async () => {
    Dimensions.set({ window: { width: 320, height: 2000, scale: 2, fontScale: 2 } });
    const { id } = await creer('B-03');
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await ajouterCycles(id, 2);
    const rendu = await lancerAppli();
    expect((await screen.findByText(bat.etat['gonflee.badge'])).props.numberOfLines).toBeUndefined();
    expect(screen.getByText('2 cycles')).toBeTruthy();
    expect(styleDe(screen.getByLabelText(/^Batterie B-03/)).flexDirection).toBe('column');
    await rendu.unmount();
  });

  it('version diffusée : ni l’onglet, ni l’adresse du formulaire', async () => {
    simulerVersionDiffusee();
    await ouvrirEcran(AJOUT).catch(() => {});
    expect(screen.queryByText(bat.ajout.titre)).toBeNull();
    expect(onglets()).toEqual(['Plus']);
  });
});

describe('ajouter une batterie', () => {
  it('numéro proposé, enregistrement, retour à la liste avec une confirmation sans « Annuler »', async () => {
    await creer('B-07');
    await lancerAppli();
    await appuyer(bat.ajout.titre);
    await screen.findByRole('header', { name: bat.ajout.titre });
    expect(champ(bat.ajout.numero).props.value).toBe('B-08');
    await remplir();
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText('Batterie B-08 ajoutée')).toBeTruthy();
    await waitFor(() => expect(numeros()).toEqual(['B-07', 'B-08']));
    expect(screen.queryByRole('button', { name: commun.annuler })).toBeNull();
    expect((await lister())[1]).toMatchObject({
      numero: 'B-08', s: 6, capacite_mah: 1300, chimie: null, nom: null, c: null, marque: null,
      date_achat: null, prix_centimes: null, poids_g: null, etat: 'bonne', chargee_depuis: null,
    });
    expect(mockStockage.has(BROUILLON)).toBe(false);
  });

  it('deux appuis rapprochés : une seule batterie', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    const enregistrer = await bouton(bat.ajout.enregistrer_one);
    await act(async () => {
      enregistrer.props.onClick();
      enregistrer.props.onClick();
    });
    await confirmee();
    expect(await lister()).toHaveLength(1);
  });

  it('valeurs facultatives, prix 0 compris', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    for (const [libelle, lecture, texte] of [
      [perso.champ.nom, perso.champ.nom, ' Li-ion 6S '],
      [cat.champ.c, cat.champ.c, '160'],
      [perso.champ.marque, perso.champ.marque, 'CNHL'],
      [bat.ajout.prix, PRIX, '0'],
      [bat.ajout.poids, POIDS, '203,5'],
    ]) {
      await appuyer(`${libelle}, ${commun.ajouter}`);
      expect(champ(lecture).props.autoFocus).toBe(true);
      await taper(lecture, texte);
    }
    await appuyer(bat.ajout.enregistrer_one);
    await confirmee();
    expect(await lister()).toHaveLength(1);
    // Un nom ne dit pas le type : il reste inconnu.
    expect((await lister())[0]).toMatchObject({ nom: 'Li-ion 6S', chimie: null, c: 160, marque: 'CNHL', prix_centimes: 0, poids_g: 203.5 });
  });

  it.each([
    ['active', 'bonne', 'Tu as déjà une batterie B-01. Avec deux numéros identiques, tu risques de les confondre. Numéro libre : B-02.'],
    ['retirée', 'retiree', "Une batterie retirée porte déjà le numéro B-01. Tu peux le réutiliser : pense à enlever l'ancien QR code."],
    ['illisible', 'neuve', 'Tu as déjà une batterie B-01. Avec deux numéros identiques, tu risques de les confondre. Numéro libre : B-02.'],
  ])('numéro d’une batterie %s : signalé, enregistré quand même', async (_, etat, message) => {
    const { id } = await creer('B-01');
    await forcer(id, 'etat', etat);
    await ouvrirEcran(AJOUT);
    expect(champ(bat.ajout.numero).props.value).toBe('B-02');
    await remplir();
    expect(screen.queryByText(message)).toBeNull();
    await taper(bat.ajout.numero, ' b-01');
    expect(screen.getByText(message)).toBeTruthy();
    await appuyer(bat.ajout.enregistrer_one);
    await confirmee();
    expect((await lister()).map((b) => b.numero)).toContain('b-01');
  });

  it.each(['', '0', 'abc', '5,5', '-6'])('S ou capacité « %s » : refusé, rien d’enregistré, l’écran remonte', async (texte) => {
    const remonter = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockImplementation((() => {}) as never);
    await ouvrirEcran(AJOUT);
    for (const [faux, juste] of [[CHAMP_S, CAPACITE], [CAPACITE, CHAMP_S]]) {
      await taper(juste, '6');
      await taper(faux, texte);
      await appuyer(bat.ajout.enregistrer_one);
      expect(screen.getAllByText(bat.ajout.entier_invalide)).toHaveLength(1);
      expect(champ(faux).props.accessibilityHint).toBe(bat.ajout.entier_invalide);
      expect(champ(faux).props.value).toBe(texte);
    }
    expect(remonter).toHaveBeenCalledTimes(2);
    remonter.mockClear();
    expect(await lister()).toEqual([]);
  });

  it('valeurs absurdes : refusées avec leur message, sans échec de la base', async () => {
    await ouvrirEcran(AJOUT);
    await taper(CHAMP_S, '6');
    await taper(CAPACITE, '9'.repeat(20));
    await appuyer(bat.ajout.enregistrer_one);
    expect(screen.getByText(perso.valeur.hors_limites)).toBeTruthy();
    expect(await lister()).toEqual([]);
  });

  it.each([
    [CHAMP_S, ['1', '8'], ['9', '12', '1300']],
    [CAPACITE, ['150', '16000'], ['149', '16001']],
  ])('%s : avertissement hors des valeurs habituelles, une fois la saisie finie', async (libelle, habituelles, inhabituelles) => {
    await ouvrirEcran(AJOUT);
    const averti = () => screen.queryByText(bat.ajout.valeur_inhabituelle);
    for (const texte of habituelles) {
      await taper(libelle, texte);
      expect(averti()).toBeNull();
    }
    for (const texte of inhabituelles) {
      await fireEvent(champ(libelle), 'focus');
      await taper(libelle, texte);
      expect(averti()).toBeNull();
      await fireEvent(champ(libelle), 'blur');
      expect(averti()!.props.accessibilityLiveRegion).toBe('polite');
    }
    // Valeur refusée : seulement son erreur.
    for (const [texte, erreur] of [
      ['0', bat.ajout.entier_invalide], ['abc', bat.ajout.entier_invalide],
      ['5,5', bat.ajout.entier_invalide], ['1000001', perso.valeur.hors_limites],
    ]) {
      await taper(libelle, texte);
      expect(averti()).toBeNull();
      await taper(libelle === CHAMP_S ? CAPACITE : CHAMP_S, '6'.repeat(libelle === CHAMP_S ? 3 : 1));
      await appuyer(bat.ajout.enregistrer_one);
      expect(screen.getByText(erreur)).toBeTruthy();
      expect(averti()).toBeNull();
    }
    expect(await lister()).toEqual([]);
  });

  it.each([1, 3])('valeurs inhabituelles, %i batterie(s) : enregistrées sans question', async (nombre) => {
    await ouvrirEcran(AJOUT);
    await passerA(nombre);
    await taper(CHAMP_S, '1300');
    await taper(CAPACITE, '6');
    expect(screen.getAllByText(bat.ajout.valeur_inhabituelle)).toHaveLength(2);
    await appuyer(nombre === 1 ? bat.ajout.enregistrer_one : enregistrerN(nombre));
    expect(await confirmee()).toBeTruthy();
    expect((await lister()).map(({ s, capacite_mah }) => [s, capacite_mah])).toEqual(Array(nombre).fill([1300, 6]));
  });

  it('numéro vide ou fait d’espaces : refusé', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    await taper(bat.ajout.numero, '  ');
    await appuyer(bat.ajout.enregistrer_one);
    expect(screen.getByText(bat.ajout.numero_manquant)).toBeTruthy();
    expect(await lister()).toEqual([]);
  });

  it('facultatifs faux : chacun garde son texte et son message', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    for (const [libelle, lecture] of [[cat.champ.c, cat.champ.c], [bat.ajout.prix, PRIX], [bat.ajout.poids, POIDS]]) {
      await appuyer(`${libelle}, ${commun.ajouter}`);
      await taper(lecture, 'x');
    }
    await appuyer(bat.ajout.enregistrer_one);
    for (const message of [perso.valeur.invalide, perso.prix.invalide, perso.poids.invalide]) expect(screen.getByText(message)).toBeTruthy();
    expect(await lister()).toEqual([]);
  });
});

describe('date d’achat', () => {
  const demain = () => new Date(Date.now() + JOUR_MS);
  const choisir = (date: Date) => act(async () => screen.getByTestId('calendrier').props.onValueChange({}, date));

  it('aujourd’hui acceptée, demain refusée', async () => {
    const aujourdhui = new Date();
    await ouvrirEcran(AJOUT);
    await remplir();
    await appuyer(`${bat.ajout.achat}, ${commun.ajouter}`);
    expect(screen.queryByText(bat.ajout.achat_futur)).toBeNull();
    await choisir(demain());
    expect(screen.getByText(bat.ajout.achat_futur)).toBeTruthy();
    await appuyer(bat.ajout.enregistrer_one);
    expect(await lister()).toEqual([]);

    await choisir(aujourdhui);
    expect(screen.queryByText(bat.ajout.achat_futur)).toBeNull();
    expect(await bouton(`${bat.ajout.achat}, ${formaterDate(ecrireJour(aujourdhui))}`)).toBeTruthy();
    await appuyer(bat.ajout.enregistrer_one);
    await confirmee();
    expect((await lister()).map((b) => b.date_achat)).toEqual([ecrireJour(aujourdhui)]);
  });

  it('« Effacer la date » : seulement si une date est choisie, même refusée ; enregistrée sans date', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    await appuyer(`${bat.ajout.achat}, ${commun.ajouter}`);
    expect(screen.queryByText(bat.ajout.achat_effacer)).toBeNull();
    await choisir(demain());
    expect(screen.getByText(bat.ajout.achat_futur)).toBeTruthy();
    expect(styleDe(await bouton(bat.ajout.achat_effacer)).minHeight).toBeGreaterThanOrEqual(48);

    await appuyer(bat.ajout.achat_effacer);
    expect(screen.queryByText(bat.ajout.achat_futur)).toBeNull();
    expect(screen.queryByText(bat.ajout.achat_effacer)).toBeNull();
    expect(screen.queryByTestId('calendrier')).toBeNull();
    expect(await bouton(`${bat.ajout.achat}, ${commun.ajouter}`)).toBeTruthy();
    await passerA(3);
    await appuyer(enregistrerN(3));
    await confirmee();
    expect((await lister()).map((b) => b.date_achat)).toEqual([null, null, null]);
  });

  it('date effacée : elle ne revient pas après une fermeture de l’appli', async () => {
    const premiere = await ouvrirEcran(AJOUT);
    await remplir();
    await appuyer(`${bat.ajout.achat}, ${commun.ajouter}`);
    await choisir(new Date());
    await changerEtatAppli('background');
    expect(mockStockage.get(BROUILLON)).toContain(ecrireJour(new Date()));
    await appuyer(bat.ajout.achat_effacer);
    await changerEtatAppli('background');
    await premiere.unmount();

    await ouvrirEcran(AJOUT);
    expect(screen.getByText(perso.brouillon)).toBeTruthy();
    expect(await bouton(`${bat.ajout.achat}, ${commun.ajouter}`)).toBeTruthy();
    expect(screen.queryByText(bat.ajout.achat_effacer)).toBeNull();
  });

  it('Android : le calendrier du téléphone s’ouvre ; sans choix, rien n’est noté', async () => {
    const os = Platform.OS;
    Platform.OS = 'android';
    try {
      await ouvrirEcran(AJOUT);
      await appuyer(`${bat.ajout.achat}, ${commun.ajouter}`);
      const [[reglages]] = jest.mocked(DateTimePickerAndroid.open).mock.calls;
      expect(await bouton(`${bat.ajout.achat}, ${commun.ajouter}`)).toBeTruthy();
      await act(async () => reglages.onValueChange?.({} as never, new Date(2026, 0, 5)));
      expect(await bouton(new RegExp(`^${bat.ajout.achat}, 5.janvier 2026$`))).toBeTruthy();
    } finally {
      Platform.OS = os;
    }
  });
});

describe('type de batterie', () => {
  it('« Je ne sais pas » au départ ; un type choisi peut y revenir', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    const { libelle, inconnu, lihv, aide } = bat.chimie;
    expect(screen.queryByText(aide)).toBeNull();
    await appuyer(`${libelle}, ${inconnu}`);
    expect(screen.getByText(aide)).toBeTruthy();
    expect(screen.getAllByRole('radio').map((r) => r.props.accessibilityLabel)).toEqual(['Lipo', 'LiHV', 'Li-ion', 'Je ne sais pas']);
    for (const choix of screen.getAllByRole('radio')) expect(styleDe(choix).minHeight).toBe(56);
    expect(screen.getByRole('radio', { name: inconnu })).toBeChecked();
    await cocher(lihv);
    await appuyer(`${libelle}, ${lihv}`);
    await cocher(inconnu);
    expect(await bouton(`${libelle}, ${inconnu}`)).toBeTruthy();
    await appuyer(bat.ajout.enregistrer_one);
    await confirmee();
    expect((await lister()).map((b) => b.chimie)).toEqual([null]);
  });

  it('Li-ion pour une série de 6 : les 6', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    await passerA(6);
    await appuyer(`${bat.chimie.libelle}, ${bat.chimie.inconnu}`);
    await cocher(bat.chimie.li_ion);
    await appuyer(enregistrerN(6));
    await confirmee();
    expect((await lister()).map((b) => b.chimie)).toEqual(Array(6).fill('li_ion'));
  });
});

describe('ajouter une série', () => {
  it('B-01 à B-06 et B-07 retirée : 10 annoncées « B-08 à B-17 », 10 créées avec 10 codes', async () => {
    for (let i = 1; i <= 7; i += 1) {
      const { id } = await creer(`B-0${i}`);
      if (i === 7) await donnees.depots.batteries.changerEtat(id, 'retiree');
    }
    await ouvrirEcran(AJOUT);
    await remplir();
    await passerA(10);
    expect(champ(bat.ajout.prefixe).props.value).toBe('B-');
    expect(screen.getByText('Numéros créés : B-08 à B-17')).toBeTruthy();
    await appuyer(`${bat.ajout.prix}, ${commun.ajouter}`);
    await taper(PRIX, '29,90');
    await appuyer(enregistrerN(10));
    expect(await screen.findByText('10 batteries ajoutées')).toBeTruthy();
    const creees = (await lister()).slice(7);
    expect(creees.map((b) => b.numero)).toEqual(['B-08', 'B-09', 'B-10', 'B-11', 'B-12', 'B-13', 'B-14', 'B-15', 'B-16', 'B-17']);
    expect(new Set(creees.map((b) => b.code)).size).toBe(10);
    expect(new Set(creees.map((b) => b.prix_centimes))).toEqual(new Set([2990]));
  });

  it('numéro et code d’une batterie illisible : jamais repris', async () => {
    const { id, code } = await creer('B-09', { code: 'BAAAAAAA' }); // premier tirage du test
    await forcer(id, 'etat', 'neuve');
    await ouvrirEcran(AJOUT);
    await remplir();
    await passerA(2);
    expect(screen.getByText('Numéros créés : B-10 à B-11')).toBeTruthy();
    await appuyer(enregistrerN(2));
    await confirmee();
    expect(await lister()).toHaveLength(2);
    expect((await lister()).map((b) => b.code)).not.toContain(code);
  });

  it('le compteur s’arrête à 1 et à 20', async () => {
    await ouvrirEcran(AJOUT);
    const [moins, plus] = [bat.ajout['moins.a11y'], bat.ajout['plus.a11y']];
    expect(await bouton(moins)).toBeDisabled();
    await fireEvent.press(champ(moins));
    expect(champ(`${bat.ajout.nombre}, 1`)).toBeTruthy();
    await passerA(20);
    expect(champ(`${bat.ajout.nombre}, 20`)).toBeTruthy();
    expect(await bouton(plus)).toBeDisabled();
    await fireEvent.press(champ(plus));
    expect(await bouton(enregistrerN(20))).toBeTruthy();
  });

  it('panne au milieu : aucune créée, la saisie reste, puis tout s’enregistre', async () => {
    await donnees.base.executerScript(
      "CREATE TRIGGER panne BEFORE INSERT ON batterie WHEN NEW.numero = 'B-03' BEGIN SELECT RAISE(ABORT, 'disque plein'); END",
    );
    await ouvrirEcran(AJOUT);
    await remplir();
    await passerA(5);
    await appuyer(enregistrerN(5));
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await lister()).toEqual([]);
    expect(champ(CHAMP_S).props.value).toBe('6');
    expect(champ(CAPACITE).props.value).toBe('1 300');
    await donnees.base.executerScript('DROP TRIGGER panne');
    await appuyer(enregistrerN(5));
    await confirmee();
    expect(await lister()).toHaveLength(5);
  });

  it('nom tapé, puis 3 batteries : signalé et non enregistré ; retour à 1 : le nom est là', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    await appuyer(`${perso.champ.nom}, ${commun.ajouter}`);
    await taper(perso.champ.nom, 'Verte');
    await passerA(3);
    expect(screen.getByText(bat.ajout.nom_serie)).toBeTruthy();
    expect(screen.queryByLabelText(perso.champ.nom)).toBeNull();
    await appuyer(bat.ajout['moins.a11y']);
    await appuyer(bat.ajout['moins.a11y']);
    expect(screen.queryByText(bat.ajout.nom_serie)).toBeNull();
    expect(champ(perso.champ.nom).props.value).toBe('Verte');
    await passerA(3);
    await appuyer(enregistrerN(3));
    await confirmee();
    expect((await lister()).map((b) => b.nom)).toEqual([null, null, null]);
  });
});

describe('saisie en cours', () => {
  it('appli fermée : retrouvée en entier, avec un mot ; effacée une fois enregistrée', async () => {
    const premiere = await ouvrirEcran(AJOUT);
    await remplir();
    await passerA(3);
    await changerEtatAppli('background');
    expect(mockStockage.has(BROUILLON)).toBe(true);
    await premiere.unmount();

    await ouvrirEcran(AJOUT);
    expect(screen.getByText(perso.brouillon)).toBeTruthy();
    expect(champ(CHAMP_S).props.value).toBe('6');
    expect(champ(CAPACITE).props.value).toBe('1 300');
    await appuyer(enregistrerN(3));
    await confirmee();
    expect(await lister()).toHaveLength(3);
    expect(mockStockage.has(BROUILLON)).toBe(false);
  });

  it.each(['{', JSON.stringify({ version: 1, saisie: { nombre: 500 } })])('brouillon abîmé « %s » : formulaire neuf', async (texte) => {
    mockStockage.set(BROUILLON, texte);
    await ouvrirEcran(AJOUT);
    expect(screen.queryByText(perso.brouillon)).toBeNull();
    expect(champ(bat.ajout.numero).props.value).toBe('B-01');
  });

  it('retour du téléphone : question si quelque chose est tapé, sinon rien', async () => {
    let retour = () => {};
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, ecouter) => {
      retour = () => void (ecouter as () => void)();
      return { remove: () => {} };
    });
    await lancerAppli();
    await appuyer(commun.ajouter);
    await screen.findByRole('header', { name: bat.ajout.titre });
    await remplir();
    await act(async () => retour());
    expect(screen.getByText(perso.abandon)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    expect(champ(CHAMP_S).props.value).toBe('6');
    await appuyer(commun.annuler);
    await appuyer(perso['abandon.oui']);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(mockStockage.has(BROUILLON)).toBe(false);
  });

  it('base relue en panne pendant la saisie : le formulaire reste', async () => {
    await ouvrirEcran(AJOUT);
    await remplir();
    mettreEnPanne();
    await changerEtatAppli('active');
    expect(champ(CHAMP_S).props.value).toBe('6');
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  });

  it('base illisible à l’ouverture : erreur et « Réessayer », jamais un numéro proposé au hasard', async () => {
    mettreEnPanne();
    await ouvrirEcran(AJOUT);
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    expect(screen.queryByLabelText(bat.ajout.numero)).toBeNull();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await waitFor(() => expect(champ(bat.ajout.numero).props.value).toBe('B-01'));
  });
});
