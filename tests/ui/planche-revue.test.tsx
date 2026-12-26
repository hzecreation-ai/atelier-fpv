/** Revue du 025 : bords de la planche de QR codes, dans la vraie appli et sur une vraie base. */
import { getRandomBytes } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import { printAsync, printToFileAsync } from 'expo-print';
import { router } from 'expo-router';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { shareAsync } from 'expo-sharing';
import { AppState, Dimensions } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { lireContenuQr } from '@/qr/contenu';

import { enEspacesSimples } from '../jeux/textes';
import { lirePlanche } from '../qr/lirePlanche';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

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

const { bat, cat } = fr;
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
const cocher = async (numero: string) => fireEvent.press(await screen.findByRole('checkbox', { name: new RegExp(`^Batterie ${numero},`) }));
/** Dernière page HTML envoyée à l'impression. */
const html = () => enEspacesSimples(jest.mocked(printToFileAsync).mock.lastCall![0]!.html!);
const imprimees = () => lirePlanche(html()).flat().map(({ contenu, numero }) => [lireContenuQr(contenu!), numero]);

prechargerAppli(LISTE, PLANCHE, `${PLANCHE}/apercu`, '/batteries/ajouter');
beforeEach(async () => {
  jest.spyOn(AppState, 'addEventListener').mockReset().mockImplementation(() => ({ remove: () => {} }) as never);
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

const ouvrirApercu = async (...numeros: string[]) => {
  await ouvrirEcran(PLANCHE);
  for (const numero of numeros) await cocher(numero);
  await appuyer(bat.planche.continuer);
  await screen.findByRole('header', { name: /QR codes? · / });
};

it('bouton retour du téléphone après une série : la liste, sans question ni brouillon ; rien n’est ajouté deux fois', async () => {
  await creer('B-01');
  await ouvrirEcran(LISTE);
  await appuyer(bat.ajout.titre);
  await ajouterSerie(2);
  await act(async () => router.back());
  await screen.findByText(bat.avertissement.general);
  expect((await donnees.depots.batteries.lister()).lignes).toHaveLength(3);
  await appuyer(bat.ajout.titre);
  expect(await screen.findByLabelText(`${cat.champ.s}, S`)).toHaveProp('value', '');
});

it('batterie supprimée, gonflée ou illisible entre le choix et l’aperçu : absente du titre et du PDF', async () => {
  const lot = [];
  for (const n of [1, 2, 3, 4]) lot.push(await creer(`B-0${n}`));
  await ouvrirEcran(PLANCHE);
  await appuyer(bat.lot.tout);
  await donnees.depots.batteries.supprimer(lot[0].id);
  await donnees.depots.batteries.changerEtat(lot[1].id, 'gonflee');
  await rendreIllisible(lot[2].id);
  await appuyer(bat.planche.continuer);
  expect(await screen.findByRole('header', { name: '1 QR code · 1 page' })).toBeTruthy();
  await appuyer(bat.planche.partager);
  await waitFor(() => expect(shareAsync).toHaveBeenCalled());
  expect(imprimees()).toEqual([[lot[3].code, 'B-04']]);
});

it('devenue gonflée pendant que l’aperçu est ouvert : relue au retour au premier plan, plus imprimée', async () => {
  const { id } = await creer('B-01');
  await creer('B-02');
  await ouvrirApercu('B-01', 'B-02');
  await donnees.depots.batteries.changerEtat(id, 'gonflee');
  await act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecoute]) => ecoute('active')));
  expect(await screen.findByRole('header', { name: '1 QR code · 1 page' })).toBeTruthy();
});

it('toutes disparues : l’aperçu le dit, sans bouton', async () => {
  const { id } = await creer('B-01');
  await ouvrirEcran(PLANCHE);
  await cocher('B-01');
  await donnees.depots.batteries.supprimer(id);
  await appuyer(bat.planche.continuer);
  expect(await screen.findByText(bat.planche.vide)).toBeTruthy();
  expect(screen.queryByRole('button', { name: bat.planche.partager })).toBeNull();
});

it('seulement une illisible : le menu est là, et l’écran dit pourquoi rien n’est proposé', async () => {
  await rendreIllisible((await creer('B-01')).id);
  await ouvrirEcran(LISTE);
  await appuyer(bat.liste['menu.a11y']);
  await appuyer(bat.planche.titre);
  expect(await screen.findByText(bat.planche.vide)).toBeTruthy();
  expect(screen.getByText(/état illisible n'est pas proposée/)).toBeTruthy();
});

it('aucune batterie : pas de menu', async () => {
  await ouvrirEcran(LISTE);
  await screen.findByText(bat.liste.vide);
  expect(screen.queryByRole('button', { name: bat.liste['menu.a11y'] })).toBeNull();
});

it.each([[412, 1], [320, 2]])('écran de %d, police × %d : chaque commande fait 48 au moins, de la liste à l’aperçu', async (width, fontScale) => {
  Dimensions.set({ window: { width, height: 2000, scale: 2, fontScale } });
  await creer('B-01');
  const verifier = () => {
    for (const e of [...screen.getAllByRole('button'), ...screen.queryAllByRole('checkbox')]) {
      expect([e.props.accessibilityLabel, (styleDe(e).minHeight ?? styleDe(e).height) as number]).toEqual([expect.any(String), expect.any(Number)]);
      expect((styleDe(e).minHeight ?? styleDe(e).height) as number).toBeGreaterThanOrEqual(48);
    }
  };
  await ouvrirEcran(PLANCHE);
  await cocher('B-01');
  verifier();
  await appuyer(bat.planche.continuer);
  await bouton(bat.planche.partager);
  verifier();
});
