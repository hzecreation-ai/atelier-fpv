/** Planche de QR codes (ticket 025) : choix, aperçu, partage et impression, dans la vraie appli et sur une vraie base. */
import { getRandomBytes } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { printAsync, printToFileAsync } from 'expo-print';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { shareAsync } from 'expo-sharing';
import { AccessibilityInfo, Dimensions } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { lireContenuQr } from '@/qr/contenu';

import { enEspacesSimples } from '../jeux/textes';
import { lirePlanche } from '../qr/lirePlanche';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { onglets, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(), isAvailableAsync: jest.fn(async () => true) }));
jest.mock('expo-print', () => ({ printAsync: jest.fn(), printToFileAsync: jest.fn() }));

const { bat, cat, commun } = fr;
const LISTE = '/batteries';
const PLANCHE = '/batteries/planche';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let creees = 0;
let pdf = 0;
const bouton = (nom: string) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string) => fireEvent.press(await bouton(nom));
const creer = async (numero: string, etat: EtatBatterie = 'bonne') => {
  creees += 1;
  // Compteur en base 8, écrit avec des signes de l'alphabet des codes.
  const code = `CDEF${creees.toString(8).padStart(4, '0').replace(/\d/g, (chiffre) => 'STUVWXYZ'[Number(chiffre)])}`;
  const batterie = await donnees.depots.batteries.creer({ numero, code, s: 6, capacite_mah: 1300, c: null });
  if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(batterie.id, etat);
  return batterie;
};
async function rendreIllisible(id: string) {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer('UPDATE batterie SET etat = ? WHERE id = ?', ['?', id]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
}
/** Numéros proposés, avec « coché » ou non. */
const cases = () =>
  screen.queryAllByRole('checkbox').map(({ props }) => [/^Batterie ([^,]+),/.exec(props.accessibilityLabel)![1], props.accessibilityState.checked]);
const choix = () => screen.findByRole('header', { name: bat.planche.titre });
const cocher = async (numero: string) => fireEvent.press(await screen.findByRole('checkbox', { name: new RegExp(`^Batterie ${numero},`) }));
/** Dernière page HTML envoyée à l'impression. */
const html = () => enEspacesSimples(jest.mocked(printToFileAsync).mock.lastCall![0]!.html!);
const imprimees = () => lirePlanche(html()).flat().map(({ contenu, numero }) => [lireContenuQr(contenu!), numero]);

prechargerAppli(LISTE, PLANCHE, `${PLANCHE}/apercu`, '/batteries/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  creees = 0;
  donnees = await nouvelleBase();
  jest.mocked(printToFileAsync).mockReset().mockImplementation(async () => {
    const fichier = new File(Paths.cache, `essai-${(pdf += 1)}.pdf`);
    await fichier.write('PDF');
    return { uri: fichier.uri, numberOfPages: 1 };
  });
  jest.mocked(shareAsync).mockReset().mockResolvedValue(undefined);
  jest.mocked(printAsync).mockReset().mockResolvedValue(undefined);
  let octet = 0;
  jest.mocked(getRandomBytes).mockImplementation((nombre) => {
    octet += 1;
    return Uint8Array.from({ length: nombre }, (_, i) => Math.floor(octet / 32 ** i) % 32);
  });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});

async function ajouterSerie(nombre: number) {
  await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
  for (let n = 1; n < nombre; n += 1) await fireEvent.press(screen.getByLabelText(bat.ajout['plus.a11y']));
  await appuyer(bat.ajout.enregistrer_other.replace('{{n}}', String(nombre)));
  await screen.findByRole('header', { name: `${nombre} batteries ajoutées` });
}

describe('après une série', () => {
  it('« Plus tard » ramène à la liste, avec les 10 batteries', async () => {
    await creer('B-01');
    await ouvrirEcran(LISTE);
    await appuyer(bat.ajout.titre);
    await ajouterSerie(10);
    expect(screen.getByText(bat.ajout.serie_suite)).toBeTruthy();
    await appuyer(bat.ajout.plus_tard);
    await screen.findByText(bat.avertissement.general);
    expect(onglets()).toHaveLength(4);
    expect((await donnees.depots.batteries.lister()).lignes).toHaveLength(11);
    // La liste ne dessine que ses premières lignes tant qu'elle ne défile pas.
    expect(screen.getAllByLabelText(/^Batterie /).length).toBeGreaterThanOrEqual(10);
  });

  it('« Créer la planche » : la série est cochée, pas les autres ; le retour mène à la liste', async () => {
    await creer('B-01');
    await ouvrirEcran(LISTE);
    await appuyer(bat.ajout.titre);
    await ajouterSerie(10);
    await appuyer(bat.ajout.creer_planche);
    await choix();
    await waitFor(() => expect(cases()).toHaveLength(11));
    expect(cases()).toEqual([['B-01', false], ...['02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map((n) => [`B-${n}`, true])]);
    await appuyer(bat.planche.continuer);
    expect(await screen.findByRole('header', { name: '10 QR codes · 1 page' })).toBeTruthy();
    await appuyer(bat.planche.titre);
    await choix();
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
  });

  it('une seule batterie : retour direct à la liste', async () => {
    await creer('B-01');
    await ouvrirEcran(LISTE);
    await appuyer(bat.ajout.titre);
    await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
    await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText('Batterie B-02 ajoutée')).toBeTruthy();
    expect(screen.queryByText(bat.ajout.creer_planche)).toBeNull();
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
  });
});

describe('choix', () => {
  it('depuis le menu : rien de coché, bouton désactivé avec sa raison ; « Tout choisir », puis « Ne rien choisir »', async () => {
    await creer('B-10');
    await creer('B-9');
    await ouvrirEcran(LISTE);
    await appuyer(bat.liste['menu.a11y']);
    await appuyer(bat.planche.titre);
    await choix();
    await waitFor(() => expect(cases()).toEqual([['B-9', false], ['B-10', false]]));
    expect(screen.queryByText(bat.liste.masquees.info)).toBeNull();
    expect((await bouton(bat.planche.continuer)).props.accessibilityState).toEqual({ disabled: true });
    expect(screen.getByText(bat.planche.aucune)).toBeTruthy();
    await appuyer(bat.lot.tout);
    expect(cases()).toEqual([['B-9', true], ['B-10', true]]);
    expect(screen.queryByText(bat.planche.aucune)).toBeNull();
    await appuyer(bat.lot.rien);
    expect(cases()).toEqual([['B-9', false], ['B-10', false]]);
  });

  it('une bonne, une à surveiller, une gonflée, une retirée, une illisible : deux lignes et les deux notes', async () => {
    await creer('B-01');
    await creer('B-02', 'a_surveiller');
    await creer('B-03', 'gonflee');
    await creer('B-04', 'retiree');
    await rendreIllisible((await creer('B-05')).id);
    await ouvrirEcran(PLANCHE);
    await waitFor(() => expect(cases()).toEqual([['B-01', false], ['B-02', false]]));
    expect(screen.getByText(bat.liste.masquees.info)).toBeTruthy();
    expect(screen.getByText("1 batterie à l'état illisible n'est pas proposée. Choisis d'abord son état.")).toBeTruthy();
    const [ligne] = screen.getAllByRole('checkbox');
    expect(enEspacesSimples(ligne.props.accessibilityLabel)).toBe('Batterie B-01, 6 éléments, 1 300 milliampères-heures');
    expect(styleDe(ligne).minHeight).toBeGreaterThanOrEqual(48);
  });

  it.each([['sans batterie', false], ['seulement une gonflée', true]])('%s : le dit, sans bouton', async (_, gonflee) => {
    if (gonflee) await creer('B-01', 'gonflee');
    await ouvrirEcran(PLANCHE);
    expect(await screen.findByText(bat.planche.vide)).toBeTruthy();
    expect(screen.queryByText(bat.liste.masquees.info) !== null).toBe(gonflee);
    expect(screen.queryByRole('button', { name: bat.planche.continuer })).toBeNull();
    expect(screen.queryByRole('button', { name: bat.lot.tout })).toBeNull();
  });

  it('erreur de lecture, puis « Réessayer »', async () => {
    await creer('B-01');
    mettreEnPanne();
    await ouvrirEcran(PLANCHE);
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await waitFor(() => expect(cases()).toEqual([['B-01', false]]));
  });

  it('batterie devenue gonflée pendant l’aperçu : décochée et retirée de la planche', async () => {
    const { id } = await creer('B-01');
    await creer('B-02');
    await ouvrirEcran(PLANCHE);
    await appuyer(bat.lot.tout);
    await appuyer(bat.planche.continuer);
    await screen.findByRole('header', { name: '2 QR codes · 1 page' });
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await appuyer(bat.planche.titre);
    await waitFor(() => expect(cases()).toEqual([['B-02', true]]));
    await appuyer(bat.planche.continuer);
    expect(await screen.findByRole('header', { name: '1 QR code · 1 page' })).toBeTruthy();
  });
});

it.each([PLANCHE, `${PLANCHE}/apercu`])('version diffusée : %s n’est pas accessible', async (adresse) => {
  simulerVersionDiffusee();
  await ouvrirEcran(adresse).catch(() => {});
  expect(screen.queryByText(bat.planche.titre)).toBeNull();
  jest.restoreAllMocks();
});

describe('aperçu et PDF', () => {
  async function ouvrirApercu(...numeros: string[]) {
    await ouvrirEcran(PLANCHE);
    for (const numero of numeros) await cocher(numero);
    await appuyer(bat.planche.continuer);
    await bouton(bat.planche.partager);
  }

  it('B-03 et B-08 : deux codes, leur titre, les consignes à l’écran et sur la page', async () => {
    const batteries = [];
    for (const n of ['01', '03', '05', '08']) batteries.push(await creer(`B-${n}`));
    await ouvrirApercu('B-03', 'B-08');
    expect(screen.getByRole('header', { name: '2 QR codes · 1 page' })).toBeTruthy();
    expect(screen.getByText(bat.planche.consigne)).toBeTruthy();
    expect(screen.getByText(bat.planche.decoupe)).toBeTruthy();
    // Rien n'est créé ni partagé sans un appui.
    expect(printToFileAsync).not.toHaveBeenCalled();
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalledTimes(1));
    expect(imprimees()).toEqual([[batteries[1].code, 'B-03'], [batteries[3].code, 'B-08']]);
    expect(html()).toContain('Atelier FPV · 2 QR codes');
    expect(html()).toContain(bat.planche.decoupe);
    expect(html()).toContain(bat.planche.pdf_trait);
    expect(printAsync).not.toHaveBeenCalled();
    // Partage refermé : retour à l'aperçu, sans message.
    await waitFor(async () => expect((await bouton(bat.planche.partager)).props.accessibilityState).toEqual({ disabled: false }));
    expect(screen.queryByText(bat.planche.erreur)).toBeNull();
    await appuyer(bat.planche.imprimer);
    await waitFor(() => expect(printAsync).toHaveBeenCalledWith({ uri: jest.mocked(shareAsync).mock.lastCall![0] }));
  });

  it.each([[90, '90 QR codes · 1 page', 1], [91, '91 QR codes · 2 pages', 2]])('%i batteries : « %s », comme le PDF', async (nombre, titre, pages) => {
    for (let i = 1; i <= nombre; i += 1) await creer(`B-${i}`);
    await ouvrirEcran(PLANCHE);
    await appuyer(bat.lot.tout);
    await appuyer(bat.planche.continuer);
    expect(await screen.findByRole('header', { name: titre })).toBeTruthy();
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalled());
    expect(html().split('class="page"')).toHaveLength(pages + 1);
    expect(html()).toContain(`${nombre} QR codes`);
  });

  it('échec du PDF : le dit, « Réessayer » refait la même action, la sélection reste', async () => {
    await creer('B-01');
    await creer('B-02');
    await ouvrirApercu('B-02');
    jest.mocked(printToFileAsync).mockRejectedValueOnce(new Error('panne'));
    await appuyer(bat.planche.imprimer);
    expect(await screen.findByText(bat.planche.erreur)).toBeTruthy();
    expect(printAsync).not.toHaveBeenCalled();
    expect(screen.getByRole('header', { name: '1 QR code · 1 page' })).toBeTruthy();
    await appuyer(commun.reessayer);
    await waitFor(() => expect(printAsync).toHaveBeenCalledTimes(1));
    expect(shareAsync).not.toHaveBeenCalled();
    expect(screen.queryByText(bat.planche.erreur)).toBeNull();
    await appuyer(bat.planche.titre);
    await waitFor(() => expect(cases()).toEqual([['B-01', false], ['B-02', true]]));
  });

  it.each([
    ['partage', bat.planche.partager, bat.planche.imprimer, bat.planche.partage_impossible, shareAsync, printAsync],
    ['impression', bat.planche.imprimer, bat.planche.partager, bat.planche.impression_impossible, printAsync, shareAsync],
  ] as const)('%s en panne, PDF créé : son message, annoncé ; « Réessayer » refait la même action, l’autre bouton l’efface', async (_, action, autre, message, enPanne, issue) => {
    const annoncer = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await creer('B-01');
    await ouvrirApercu('B-01');
    jest.mocked(enPanne as jest.Mock).mockRejectedValue(new Error('panne'));
    await appuyer(action);
    expect(await screen.findByText(message)).toBeTruthy();
    expect(screen.queryByText(bat.planche.erreur)).toBeNull();
    expect(annoncer.mock.lastCall!.map(enEspacesSimples)).toEqual([message]);
    await appuyer(commun.reessayer);
    await waitFor(() => expect(enPanne).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(message)).toBeTruthy();
    expect(issue).not.toHaveBeenCalled();
    await appuyer(autre);
    await waitFor(() => expect(issue).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(message)).toBeNull();
    expect(screen.getByRole('header', { name: '1 QR code · 1 page' })).toBeTruthy();
    annoncer.mockRestore();
  });

  it('étiquettes au même texte : le dit, sans bloquer ; numéros longs différents : rien', async () => {
    for (const numero of ['CNHL MiniStar 08', 'CNHL MiniStar 09', 'B-01', 'B-01', '<A> & "B"', '<A> & "B"']) await creer(numero);
    await ouvrirApercu('CNHL MiniStar 08', 'CNHL MiniStar 09');
    expect(screen.queryByText(/^Plusieurs étiquettes/)).toBeNull();
    await appuyer(bat.planche.titre);
    await choix();
    await appuyer(bat.lot.tout);
    await appuyer(bat.planche.continuer);
    expect(await screen.findByText(bat.planche.identiques.replace('{{etiquettes}}', '<A> & "B", B-01'))).toBeTruthy();
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalledTimes(1));
    expect(imprimees()).toHaveLength(6);
  });

  it('deux appuis rapprochés : un seul PDF, un seul partage', async () => {
    await creer('B-01');
    await ouvrirApercu('B-01');
    const partager = await bouton(bat.planche.partager);
    await act(async () => {
      partager.props.onClick();
      partager.props.onClick();
    });
    await waitFor(() => expect(shareAsync).toHaveBeenCalled());
    expect(printToFileAsync).toHaveBeenCalledTimes(1);
    expect(shareAsync).toHaveBeenCalledTimes(1);
  });

  it('aperçu quitté pendant la création : aucune fenêtre de partage', async () => {
    await creer('Quittée');
    await ouvrirApercu('Quittée');
    let finir = () => {};
    jest.mocked(printToFileAsync).mockImplementationOnce(
      () => new Promise((resolve) => (finir = () => resolve({ uri: new File(Paths.cache, 'absent.pdf').uri, numberOfPages: 1 }))),
    );
    await new File(Paths.cache, 'absent.pdf').write('PDF');
    await appuyer(bat.planche.partager);
    await appuyer(bat.planche.titre);
    await choix();
    await act(async () => finir());
    expect(shareAsync).not.toHaveBeenCalled();
  });

  it('numéro avec des signes du HTML et doublon : imprimés tels quels, chacun avec son code', async () => {
    const a = await creer('<b>"&\'');
    const b = await creer('B-01');
    const c = await creer('B-01');
    await ouvrirEcran(PLANCHE);
    await appuyer(bat.lot.tout);
    await appuyer(bat.planche.continuer);
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalled());
    expect(new Map(imprimees() as [string, string][])).toEqual(new Map([[a.code, a.numero], [b.code, 'B-01'], [c.code, 'B-01']]));
  });
});
