/** BUG-033 : en police agrandie, la confirmation laisse libre « +1 cycle ». Avec un lecteur d'écran, elle se ferme. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import { ESPACES, HAUTEURS } from '@/ui/theme';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { fiche } = fr.bat;
const FERMER = fr.commun.confirmation.fermer.a11y;
/** Place d'un bouton d'une ligne et de ses marges, puis posée sur ce bouton. */
const AU_DESSUS = 84;
const SUR_LE_PIED = ESPACES.esp2;
let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];
let id: string;

const police = (fontScale: number) => Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } });
const phrase = (texte: string, n: number) => texte.replace('{{n}}', String(n));
/** Le bandeau, trouvé par ce qui est lu : toujours le texte entier. */
const bandeau = (texte: string) => screen.findByLabelText(texte);
const affiche = async (texte: string) => enEspacesSimples(String((await bandeau(texte)).props.children));
const bas = async (texte: string) => styleDe((await bandeau(texte)).parent!).bottom;
const appuyer = async (name: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name }));
const plusUn = () => appuyer(/cycle\. Batterie|cycles\. Batterie|^Ajouter un cycle/);

const nombreCycles = async () => (await depots.batteries.lister()).lignes[0].nombre_cycles;

prechargerAppli('/batteries');
beforeEach(async () => {
  police(2);
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  ({ depots } = await nouvelleBase());
  ({ id } = await depots.batteries.creer({ numero: 'B-07', code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 }));
});
afterEach(() => {
  mettreEnPanne(false);
  jest.restoreAllMocks();
});

async function ouvrirChargee() {
  await depots.batteries.marquerChargee(id);
  await ouvrirEcran(`/batteries/${id}`);
}

describe('batterie chargée, puis « +1 cycle »', () => {
  const entier = phrase(fiche.cycle_note_plus_chargee, 1);

  it.each([1.3, 1.5, 2])('police × %s : texte court, posé sur le bouton fixe, et le texte entier est lu', async (echelle) => {
    police(echelle);
    await ouvrirChargee();
    await plusUn();
    expect(await affiche(entier)).toBe(phrase(fiche.cycle_note, 1));
    expect(await bas(entier)).toBe(SUR_LE_PIED);
  });

  it('police × 1,29 : texte entier, au-dessus du bouton fixe', async () => {
    police(1.29);
    await ouvrirChargee();
    await plusUn();
    expect(await affiche(entier)).toBe(entier);
    expect(await bas(entier)).toBe(AU_DESSUS);
  });

  it('« Annuler » : seconde sans effet, zone de 48 × 96, bon cycle retiré', async () => {
    await ouvrirChargee();
    await plusUn();
    await bandeau(entier);
    const annuler = screen.getByRole('button', { name: fr.commun.annuler });
    const { minHeight, minWidth } = styleDe(annuler);
    expect([Number(minHeight) >= HAUTEURS.zoneTactile, Number(minWidth) >= 96]).toEqual([true, true]);
    await fireEvent.press(annuler);
    expect(await nombreCycles()).toBe(1);
    jest.setSystemTime(Date.now() + 1000);
    await fireEvent.press(annuler);
    expect(await affiche(fiche.cycle_retire_chargee)).toBe(fiche.cycle_retire);
    expect(await bas(fiche.cycle_retire_chargee)).toBe(SUR_LE_PIED);
    expect(await nombreCycles()).toBe(0);
  });

  it('fiche quittée pendant la confirmation : place habituelle sur l’écran suivant', async () => {
    await ouvrirChargee();
    await plusUn();
    expect(await bas(entier)).toBe(SUR_LE_PIED);
    await act(async () => router.push({ pathname: '/batteries/[id]/etat', params: { id } }));
    expect(await bas(entier)).toBe(AU_DESSUS);
  });
});

it('échec d’écriture : message entier, sur le bouton fixe', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  await screen.findByText('Cette batterie');
  mettreEnPanne();
  await plusUn();
  expect(await affiche(fiche.erreur_cycle)).toBe(fiche.erreur_cycle);
  expect(await bas(fiche.erreur_cycle)).toBe(SUR_LE_PIED);
});

it('valeur refusée au cycle d’avant : message entier', async () => {
  await ouvrirEcran(`/batteries/${id}`);
  await plusUn();
  await appuyer(/^Tension au repos/);
  await fireEvent.changeText(screen.getByLabelText(/^Tension au repos/), '99');
  jest.setSystemTime(Date.now() + 1000);
  await plusUn();
  const entier = phrase(fiche.cycle_note_refus, 2).replace('{{precedent}}', '1');
  expect(await affiche(entier)).toBe(entier);
});

describe('lecteur d’écran', () => {
  it('le texte ferme le bandeau, en police normale aussi, et le texte entier est annoncé', async () => {
    const annonce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
    await ouvrirChargee();
    await plusUn();
    const entier = phrase(fiche.cycle_note_plus_chargee, 1);
    const texte = await screen.findByRole('button', { name: entier });
    expect(texte.props.accessibilityHint).toBe(FERMER);
    expect(annonce.mock.calls.map(([dit]) => enEspacesSimples(dit))).toContain(entier);
    await fireEvent.press(texte);
    expect(screen.queryByLabelText(entier)).toBeNull();
    // Fermer n'est pas annuler.
    expect(await nombreCycles()).toBe(1);
  });

  it('sans lecteur : le texte n’est pas un bouton', async () => {
    await ouvrirChargee();
    await plusUn();
    const texte = await bandeau(phrase(fiche.cycle_note_plus_chargee, 1));
    expect([texte.props.accessibilityRole, texte.props.accessibilityHint]).toEqual([undefined, undefined]);
  });
});
