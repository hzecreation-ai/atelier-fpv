/** Expliquer les QR codes (ticket 061) : écran après l'ajout, et « Imprimer son QR code », dans la vraie appli. */
import { getRandomBytes } from 'expo-crypto';
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, BackHandler, Dimensions } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, passerPremiereSeconde, prechargerAppli, styleDe } from './lancer-appli';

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
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const { bat, cat, cal } = fr;
const AJOUT = '/batteries/ajouter';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let codes = 0;
let annoncer: jest.SpyInstance;
const retours: (() => boolean | null | undefined)[] = [];
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const chemin = () => (screen as typeof screen & { getPathname(): string }).getPathname();
const laListe = async () => {
  await screen.findByText(bat.avertissement.general);
  expect(chemin()).toBe('/batteries');
};
const creer = async (numero: string, etat: EtatBatterie = 'bonne') => {
  const { id } = await donnees.depots.batteries.creer({ numero, code: `CODE${'ABCDEFGH'[(codes += 1)]}AAA`, s: 6, capacite_mah: 1300 });
  if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const numeros = async () => (await donnees.depots.batteries.lister()).lignes.map(({ numero }) => numero);
const cases = () =>
  screen.queryAllByRole('checkbox').map(({ props }) => [/^Batterie ([^,]+),/.exec(props.accessibilityLabel)![1], props.accessibilityState.checked]);
/** Bouton retour d'Android : l'écran du dessus répond d'abord, sinon la navigation. */
const retourTelephone = () =>
  act(async () => {
    if (![...retours].reverse().some((repondre) => repondre())) router.back();
  });
const enregistrer = async (nombre = 1) => {
  await fireEvent.changeText(await screen.findByLabelText(`${cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`), '1300');
  for (let n = 1; n < nombre; n += 1) await fireEvent.press(screen.getByLabelText(bat.ajout['plus.a11y']));
  await appuyer(nombre === 1 ? bat.ajout.enregistrer_one : bat.ajout.enregistrer_other.replace('{{n}}', String(nombre)));
};
/** Depuis la liste, jusqu'à l'écran qui suit l'enregistrement. */
const ajouter = async (nombre = 1) => {
  await appuyer(bat.ajout.titre);
  await enregistrer(nombre);
  await bouton(nombre === 1 ? bat.ajout.creer_qr : bat.ajout.creer_planche);
};

prechargerAppli('/batteries', AJOUT, '/batteries/planche', '/batteries/x');
beforeEach(async () => {
  mockStockage.clear();
  codes = 0;
  retours.length = 0;
  donnees = await nouvelleBase();
  let octet = 0;
  jest.mocked(getRandomBytes).mockImplementation((nombre) => {
    octet += 1;
    return Uint8Array.from({ length: nombre }, (_, i) => Math.floor(octet / 32 ** i) % 32);
  });
  annoncer = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, repondre) => {
    const ecoute = repondre as () => boolean | null | undefined;
    retours.push(ecoute);
    return { remove: () => void (retours.includes(ecoute) && retours.splice(retours.indexOf(ecoute), 1)) };
  });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

it('textes : mot pour mot ceux du ticket', () => {
  const fiche = readFileSync(`${process.cwd()}/docs/tickets/061-expliquer-qr.md`, 'utf8');
  const lignes = [...fiche.matchAll(/^\| `bat\.(liste|ajout)\.(\w+)` \([^)]+\) \| [^|]+ \| ([^|]+) \|\r?$/gm)];
  expect(lignes).toHaveLength(6);
  for (const [, bloc, cle, texte] of lignes) expect((bat[bloc as 'liste'] as Record<string, unknown>)[cle]).toBe(texte);
});

describe('après l’ajout', () => {
  it('une seule : titre lu et annoncé sans signe invisible, phrase, deux boutons ; aucun bandeau', async () => {
    await creer('B-07');
    await lancerAppli();
    await ajouter();
    const titre = screen.getByRole('header');
    expect(titre.props.accessibilityLabel).toBe('Batterie B-08 ajoutée');
    // Le numéro ne se coupe pas en deux lignes (BUG-035).
    expect(titre.props.children).toBe('Batterie B\u2060-\u206008 ajoutée');
    expect(annoncer.mock.calls.filter(([dit]) => /ajoutée/.test(dit))).toEqual([['Batterie B-08 ajoutée']]);
    expect(screen.getAllByText('Batterie B-08 ajoutée')).toHaveLength(1);
    expect(visible(bat.ajout.une_suite)).toBe(true);
    expect(screen.getAllByRole('button').map(({ props }) => props.accessibilityLabel)).toEqual(['Créer son QR\u00A0code', 'Plus tard']);
    expect(visible(bat.ajout.serie_suite)).toBe(false);
    expect(screen.queryAllByRole('tab')).toEqual([]);
  });

  it('« Créer son QR code » : elle seule est cochée ; le retour mène à la liste', async () => {
    await creer('B-07');
    await lancerAppli();
    await ajouter();
    passerPremiereSeconde();
    await appuyer(bat.ajout.creer_qr);
    await waitFor(() => expect(cases()).toEqual([['B-07', false], ['B-08', true]]));
    await appuyer(bat.liste.titre);
    await laListe();
    expect(await numeros()).toEqual(['B-07', 'B-08']);
  });

  it.each([
    ['« Plus tard »', async () => {
      passerPremiereSeconde();
      await appuyer(bat.ajout.plus_tard);
    }],
    ['retour du téléphone, sans attendre', retourTelephone],
  ])('%s : la liste, sans bandeau, une seule batterie', async (_, partir) => {
    await lancerAppli();
    await appuyer(fr.commun.ajouter);
    await enregistrer();
    await bouton(bat.ajout.creer_qr);
    await partir();
    await laListe();
    expect(visible(/ajoutée/)).toBe(false);
    expect(await numeros()).toEqual(['B-01']);
  });

  it.each([1, 3])('double appui sur « Enregistrer », %i à la fois : l’écran reste, quel que soit le bouton sous le doigt', async (nombre) => {
    await lancerAppli();
    await appuyer(fr.commun.ajouter);
    await enregistrer(nombre);
    const creerQr = nombre === 1 ? bat.ajout.creer_qr : bat.ajout.creer_planche;
    await bouton(creerQr);
    jest.setSystemTime(Date.now() + 999);
    for (const nom of [creerQr, bat.ajout.plus_tard]) {
      await appuyer(nom);
      expect(chemin()).toBe(AJOUT);
      expect((await bouton(nom)).props.accessibilityState.disabled).toBe(false);
    }
    expect(await numeros()).toHaveLength(nombre);
    jest.setSystemTime(Date.now() + 1);
    await appuyer(bat.ajout.plus_tard);
    await laListe();
  });

  it('heure du téléphone reculée : les boutons répondent', async () => {
    await lancerAppli();
    await appuyer(fr.commun.ajouter);
    await enregistrer();
    await bouton(bat.ajout.creer_qr);
    jest.setSystemTime(Date.now() - 3_600_000);
    await appuyer(bat.ajout.plus_tard);
    await laListe();
  });

  it('deux appuis sur « Plus tard » : la liste, pas l’onglet d’avant', async () => {
    await ouvrirEcran('/builds');
    await fireEvent.press(screen.getByRole('tab', { name: fr.onglets.batteries }));
    await appuyer(fr.commun.ajouter);
    await enregistrer();
    const plusTard = await bouton(bat.ajout.plus_tard);
    passerPremiereSeconde();
    await act(async () => {
      plusTard.props.onClick();
      plusTard.props.onClick();
    });
    await laListe();
  });

  it('trois ajouts à la suite : le numéro suit, aucun n’est refait', async () => {
    await creer('B-07');
    await lancerAppli();
    for (const partir of [bat.ajout.plus_tard, bat.ajout.creer_qr, bat.ajout.plus_tard]) {
      await ajouter();
      passerPremiereSeconde();
      await appuyer(partir);
      if (partir === bat.ajout.creer_qr) await appuyer(bat.liste.titre);
      await laListe();
    }
    expect(await numeros()).toEqual(['B-07', 'B-08', 'B-09', 'B-10']);
  });

  it('formulaire ouvert par son adresse : le retour mène aussi à la liste', async () => {
    await ouvrirEcran(AJOUT);
    await enregistrer();
    await bouton(bat.ajout.creer_qr);
    await retourTelephone();
    await laListe();
  });

  it('série : mêmes textes qu’avant, même disposition', async () => {
    await lancerAppli();
    await appuyer(fr.commun.ajouter);
    await enregistrer(2);
    await bouton(bat.ajout.creer_planche);
    expect(screen.getByRole('header').props.accessibilityLabel).toBe('2 batteries ajoutées');
    expect(visible(bat.ajout.serie_suite)).toBe(true);
    expect(visible(bat.ajout.une_suite)).toBe(false);
    const [principal, secondaire] = screen.getAllByRole('button');
    expect(styleDe(secondaire).minHeight).toBe(56);
    expect(styleDe(secondaire).backgroundColor).not.toBe(styleDe(principal).backgroundColor);
  });
});

describe('« Imprimer son QR code »', () => {
  const menu = async (id: string) => {
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(bat.fiche['menu.a11y']);
    await bouton(bat.modifier);
    return [bat.fiche.imprimer_qr, bat.modifier, bat.supprimer].filter((nom) => screen.queryAllByRole('button', { name: nom }).length > 0);
  };

  it.each([
    ['bonne', true], ['a_surveiller', true], ['gonflee', false], ['retiree', false],
  ] as const)('%s : proposé, %s', async (etat, propose) => {
    expect(await menu(await creer('B-07', etat))).toEqual([...(propose ? [bat.fiche.imprimer_qr] : []), bat.modifier, bat.supprimer]);
  });

  it.each([
    ['bouton', () => appuyer(cal.nav.retour)],
    ['téléphone', retourTelephone],
  ])('elle seule est cochée ; retour par le %s : la fiche', async (_, revenir) => {
    await creer('B-06');
    const id = await creer('B-07');
    await menu(id);
    await appuyer(bat.fiche.imprimer_qr);
    await waitFor(() => expect(cases()).toEqual([['B-06', false], ['B-07', true]]));
    await revenir();
    await bouton(bat.fiche['menu.a11y']);
    expect(chemin()).toBe(`/batteries/${id}`);
  });

  it('durée de vol en cours de saisie : enregistrée avant de partir', async () => {
    const id = await creer('B-07');
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(/^\+1 cycle/);
    await appuyer(new RegExp(`^${bat.fiche.duree}`));
    await fireEvent.changeText(await screen.findByLabelText(new RegExp(bat.fiche['duree.minutes'])), '4');
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.fiche.imprimer_qr);
    await screen.findByRole('header', { name: bat.planche.titre });
    expect(await donnees.base.lire('SELECT duree_vol_s FROM cycle')).toEqual([{ duree_vol_s: 240 }]);
  });
});
