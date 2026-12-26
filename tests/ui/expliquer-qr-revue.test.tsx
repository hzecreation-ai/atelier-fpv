/**
 * Expliquer les QR codes (ticket 061), revue : jamais de batterie en double ni perdue, seule la bonne étiquette est
 * imprimée, et l'espace insécable de « QR code » ne sort pas des textes de l'appli.
 */
import { getRandomBytes } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { printAsync, printToFileAsync } from 'expo-print';
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { AccessibilityInfo, BackHandler, Dimensions } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { lireContenuQr } from '@/qr/contenu';
import { prevenirBatteries } from '@/ui/batteries/useBatteries';

import { lirePlanche } from '../qr/lirePlanche';
import { nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, passerPremiereSeconde, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
    removeItemSync: (cle: string) => mockStockage.delete(cle),
  },
}));
jest.mock('expo-crypto', () => ({ getRandomBytes: jest.fn() }));
jest.mock('expo-sharing', () => ({ shareAsync: jest.fn(), isAvailableAsync: jest.fn() }));
jest.mock('expo-print', () => ({ printAsync: jest.fn(), printToFileAsync: jest.fn() }));

const { bat, cat, commun } = fr;
const AJOUT = '/batteries/ajouter';
const INSECABLE = '\u00A0';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let codes = 0;
let annoncer: jest.SpyInstance;
const retours: (() => boolean | null | undefined)[] = [];
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const la = (name: string) => screen.queryAllByRole('button', { name }).length > 0;
const chemin = () => (screen as typeof screen & { getPathname(): string }).getPathname();
const laListe = async () => {
  await screen.findByText(bat.avertissement.general);
  expect(chemin()).toBe('/batteries');
};
const creer = async (numero: string, etat: EtatBatterie = 'bonne') => {
  const code = `CDEF${'STUVWXYZ'[(codes += 1)]}AAA`;
  const { id } = await donnees.depots.batteries.creer({ numero, code, s: 6, capacite_mah: 1300 });
  if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(id, etat);
  return { id, code };
};
const numeros = async () => (await donnees.depots.batteries.lister()).lignes.map(({ numero }) => numero);
const cases = () =>
  screen.queryAllByRole('checkbox').map(({ props }) => [/^Batterie ([^,]+),/.exec(props.accessibilityLabel)![1], props.accessibilityState.checked]);
/** Laisse finir ce que rien n'annonce à l'écran. */
const calmer = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
/** Un appui sur le bouton retour d'Android : l'écran du dessus répond d'abord, sinon la navigation. */
const unRetour = () => {
  if (![...retours].reverse().some((repondre) => repondre()) && router.canGoBack()) router.back();
};
const retourTelephone = (fois = 1) =>
  act(async () => {
    for (let n = 0; n < fois; n += 1) unRetour();
  });
const enregistrerDit = (nombre: number) => (nombre === 1 ? bat.ajout.enregistrer_one : bat.ajout.enregistrer_other.replace('{{n}}', String(nombre)));
const remplir = async (nombre = 1) => {
  await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
  for (let n = 1; n < nombre; n += 1) await fireEvent.press(screen.getByLabelText(bat.ajout['plus.a11y']));
};
/** L'écriture attend `finir()`. */
const ralentir = () => {
  const reelle = donnees.depots.batteries.creerSerie.bind(donnees.depots.batteries);
  let finir = () => {};
  const attente = new Promise<void>((suite) => (finir = suite));
  const espion = jest.spyOn(donnees.depots.batteries, 'creerSerie').mockImplementation(async (batteries) => {
    await attente;
    return reelle(batteries);
  });
  return { espion, finir: () => act(async () => finir()) };
};
const rendreIllisible = async (id: string) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer('UPDATE batterie SET etat = ? WHERE id = ?', ['?', id]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
};
const html = () => jest.mocked(printToFileAsync).mock.lastCall![0]!.html!;
const imprimees = () => lirePlanche(html()).flat().map(({ contenu, numero }) => [lireContenuQr(contenu!), numero]);

prechargerAppli('/batteries', AJOUT, '/batteries/planche', '/batteries/planche/apercu', '/batteries/x', '/batteries/x/etat');
beforeEach(async () => {
  mockStockage.clear();
  codes = 0;
  retours.length = 0;
  donnees = await nouvelleBase();
  let pdf = 0;
  jest.mocked(printToFileAsync).mockReset().mockImplementation(async () => {
    const fichier = new File(Paths.cache, `essai-${(pdf += 1)}.pdf`);
    await fichier.write('PDF');
    return { uri: fichier.uri, numberOfPages: 1 };
  });
  jest.mocked(shareAsync).mockReset().mockResolvedValue(undefined);
  jest.mocked(isAvailableAsync).mockReset().mockResolvedValue(true);
  jest.mocked(printAsync).mockReset().mockResolvedValue(undefined);
  let octet = 0;
  jest.mocked(getRandomBytes).mockImplementation((nombre) => {
    octet += 1;
    return Uint8Array.from({ length: nombre }, (_, i) => Math.floor(octet / 32 ** i) % 32);
  });
  annoncer = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  annoncer.mockClear();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, repondre) => {
    const ecoute = repondre as () => boolean | null | undefined;
    retours.push(ecoute);
    return { remove: () => void (retours.includes(ecoute) && retours.splice(retours.indexOf(ecoute), 1)) };
  });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('ajout : jamais en double, jamais perdue', () => {
  const ouvrir = async () => {
    await creer('B-07');
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.batteries }));
    await appuyer(bat.ajout.titre);
  };
  const suite = (nombre: number) => (nombre === 1 ? bat.ajout.creer_qr : bat.ajout.creer_planche);
  const attendus = (nombre: number) => ['B-07', 'B-08', 'B-09', 'B-10'].slice(0, nombre + 1);

  it.each([1, 3])('%i : double appui et retours du téléphone pendant une écriture lente : une seule écriture, l’écran suivant s’ouvre', async (nombre) => {
    await ouvrir();
    await remplir(nombre);
    const { espion, finir } = ralentir();
    const enregistrer = await bouton(enregistrerDit(nombre));
    await act(async () => {
      enregistrer.props.onClick();
      enregistrer.props.onClick();
    });
    await retourTelephone(2);
    expect(chemin()).toBe(AJOUT);
    expect(la(suite(nombre))).toBe(false);
    // « Abandonner » pendant l'écriture ferait croire que rien n'est enregistré.
    expect(screen.queryByText(fr.perso.abandon)).toBeNull();
    await finir();
    await bouton(suite(nombre));
    expect(espion).toHaveBeenCalledTimes(1);
    expect(await numeros()).toEqual(attendus(nombre));
    expect([...mockStockage.keys()].filter((cle) => cle.startsWith('brouillon'))).toEqual([]);
  });

  it.each([1, 3])('%i : écriture en panne : rien de créé, saisie gardée ; le nouvel essai ne crée qu’une fois', async (nombre) => {
    await ouvrir();
    await remplir(nombre);
    jest.spyOn(donnees.depots.batteries, 'creerSerie').mockRejectedValueOnce(new Error('disque plein'));
    await appuyer(enregistrerDit(nombre));
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(la(suite(nombre))).toBe(false);
    expect(await numeros()).toEqual(['B-07']);
    expect(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`).props.value).toBe('1300');
    await appuyer(enregistrerDit(nombre));
    await bouton(suite(nombre));
    expect(await numeros()).toEqual(attendus(nombre));
  });

  // Contre-épreuve du développeur : garde contre deux retours de suite, retiré car inutile.
  it.each([1, 3])('%i : deux retours du téléphone dans le même instant : la liste, l’appli reste ouverte', async (nombre) => {
    await ouvrir();
    await remplir(nombre);
    await appuyer(enregistrerDit(nombre));
    await bouton(suite(nombre));
    await retourTelephone(2);
    await laListe();
    expect(await numeros()).toEqual(attendus(nombre));
  });

  it('« Créer son QR code » appuyé deux fois : une seule planche, un retour mène à la liste', async () => {
    await ouvrir();
    await remplir();
    await appuyer(bat.ajout.enregistrer_one);
    const creerQr = await bouton(bat.ajout.creer_qr);
    passerPremiereSeconde();
    await act(async () => {
      creerQr.props.onClick();
      creerQr.props.onClick();
    });
    await waitFor(() => expect(cases()).toEqual([['B-07', false], ['B-08', true]]));
    await retourTelephone();
    await laListe();
  });

  it('après l’ajout, le formulaire rouvert est vide et propose le numéro suivant', async () => {
    await ouvrir();
    await remplir();
    await appuyer(bat.ajout.enregistrer_one);
    await bouton(bat.ajout.creer_qr);
    await retourTelephone();
    await laListe();
    await appuyer(bat.ajout.titre);
    expect((await screen.findByLabelText(bat.ajout.numero)).props.value).toBe('B-09');
    expect(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`).props.value).toBe('');
    expect(screen.queryByText(fr.perso.brouillon)).toBeNull();
    await retourTelephone();
    await laListe();
    expect(await numeros()).toEqual(['B-07', 'B-08']);
  });

  it('retour à chaque étape, planche et aperçu compris : la batterie reste, seule', async () => {
    await ouvrir();
    await remplir();
    await appuyer(bat.ajout.enregistrer_one);
    await bouton(bat.ajout.creer_qr);
    passerPremiereSeconde();
    await appuyer(bat.ajout.creer_qr);
    await appuyer(bat.planche.continuer);
    await bouton(bat.planche.partager);
    await retourTelephone();
    await waitFor(() => expect(cases()).toEqual([['B-07', false], ['B-08', true]]));
    await retourTelephone();
    await laListe();
    expect(await numeros()).toEqual(['B-07', 'B-08']);
  });
});

describe('« Imprimer son QR code » : la bonne, elle seule', () => {
  const ouvrirMenu = async (id: string) => {
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(bat.fiche['menu.a11y']);
    await bouton(bat.modifier);
  };

  it('jusqu’au PDF : son code et son numéro, aucun autre', async () => {
    await creer('B-06');
    const { id, code } = await creer('B-07');
    await creer('B-08');
    await ouvrirMenu(id);
    await appuyer(bat.fiche.imprimer_qr);
    await waitFor(() => expect(cases()).toEqual([['B-06', false], ['B-07', true], ['B-08', false]]));
    await appuyer(bat.planche.continuer);
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalledTimes(1));
    expect(imprimees()).toEqual([[code, 'B-07']]);
  });

  it.each(['gonflee', 'retiree'] as const)('devenue %s, menu ouvert, fiche relue : l’action disparaît, le reste du menu demeure', async (etat) => {
    const { id } = await creer('B-07');
    await ouvrirMenu(id);
    expect(la(bat.fiche.imprimer_qr)).toBe(true);
    await donnees.depots.batteries.changerEtat(id, etat);
    await act(async () => prevenirBatteries());
    await waitFor(() => expect(la(bat.fiche.imprimer_qr)).toBe(false));
    expect([bat.modifier, bat.supprimer].map(la)).toEqual([true, true]);
  });

  it.each(['gonflee', 'retiree', 'illisible', 'supprimee'] as const)('devenue %s, menu ouvert, pas encore relue : elle n’est ni proposée ni imprimable', async (cas) => {
    await creer('B-06');
    const { id } = await creer('B-07');
    await ouvrirMenu(id);
    if (cas === 'illisible') await rendreIllisible(id);
    else if (cas === 'supprimee') await donnees.depots.batteries.supprimer(id);
    else await donnees.depots.batteries.changerEtat(id, cas);
    await appuyer(bat.fiche.imprimer_qr);
    await waitFor(() => expect(cases()).toEqual([['B-06', false]]));
    // Bouton désactivé : il ne mène pas à un aperçu vide.
    await appuyer(bat.planche.continuer);
    await calmer();
    expect(chemin()).toBe('/batteries/planche');
    expect(screen.getByText(bat.planche.aucune)).toBeTruthy();
  });

  it('état illisible : l’écran « État » s’ouvre à la place de la fiche, sans menu', async () => {
    const { id } = await creer('B-07');
    await rendreIllisible(id);
    await ouvrirEcran(`/batteries/${id}`);
    await waitFor(() => expect(chemin()).toBe(`/batteries/${id}/etat`));
    expect(la(bat.fiche['menu.a11y'])).toBe(false);
    expect(la(bat.fiche.imprimer_qr)).toBe(false);
  });
});

describe('espace insécable de « QR code »', () => {
  it('numéro « QR code 1 » tapé par le pilote : tel quel en base, annoncé, et sous son code imprimé', async () => {
    await lancerAppli();
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.batteries }));
    await appuyer(commun.ajouter);
    await remplir();
    await fireEvent.changeText(screen.getByLabelText(bat.ajout.numero), 'QR code 1');
    await appuyer(bat.ajout.enregistrer_one);
    await bouton(bat.ajout.creer_qr);
    expect(await numeros()).toEqual(['QR code 1']);
    expect(annoncer.mock.calls.flat().filter((dit) => /ajoutée/.test(dit))).toEqual(['Batterie QR code 1 ajoutée']);
    passerPremiereSeconde();
    await appuyer(bat.ajout.creer_qr);
    await appuyer(bat.planche.continuer);
    await appuyer(bat.planche.partager);
    await waitFor(() => expect(shareAsync).toHaveBeenCalledTimes(1));
    const [{ code }] = (await donnees.depots.batteries.lister()).lignes;
    expect(imprimees()).toEqual([[code, 'QR code 1']]);
    // Nom du fichier partagé : fixe, sans espace.
    expect(jest.mocked(shareAsync).mock.lastCall![0]).toMatch(/\/atelier-fpv-qr-codes\.pdf$/);
    expect(JSON.stringify(await donnees.base.lire('SELECT * FROM batterie'))).not.toContain(INSECABLE);
  });
});
