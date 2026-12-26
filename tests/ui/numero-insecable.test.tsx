/** BUG-035 : « B-07 » ne se coupe pas à l'écran ; ce qui est lu, tapé, enregistré, partagé et imprimé garde le trait d'union ordinaire. */
import { fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import fr from '@/i18n/fr.json';
import { creerPlanche } from '@/qr/planche';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { TYPOGRAPHIE } from '@/ui/theme';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('expo-crypto', () => ({ getRandomBytes: (nombre: number) => new Uint8Array(nombre).fill(3) }));

const LIANT = '\u2060';
const LIE = `B${LIANT}-${LIANT}07`;
const { ajout } = fr.bat;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const ecran = (width: number, fontScale: number) => Dimensions.set({ window: { width, height: 640, scale: 2, fontScale } });
const affiches = () => screen.getAllByText(/./).map(({ children }) => children.join(''));
/** Tout ce que le lecteur d'écran peut dire. */
const lus = () => screen.root!.queryAll(({ props }) => props.accessibilityLabel !== undefined).map(({ props }) => String(props.accessibilityLabel));

prechargerAppli('/batteries', '/batteries/ajouter');
beforeEach(async () => {
  ecran(320, 2);
  donnees = await nouvelleBase();
});

const creer = (numero: string) => donnees.depots.batteries.creer({ numero, code: 'K7M2Q9XR', s: 6, capacite_mah: 1300 });

it('fiche, liste et état : numéro insécable affiché, trait d’union ordinaire lu', async () => {
  const { id } = await creer('B-07');
  for (const adresse of ['/batteries', `/batteries/${id}`, `/batteries/${id}/etat?origine=fiche`]) {
    await ouvrirEcran(adresse);
    await screen.findAllByText(/B-07/);
    const numeros = affiches().filter((texte) => /B.*07/.test(texte));
    expect(numeros.length).toBeGreaterThan(0);
    for (const texte of numeros) expect(texte).toContain(LIE);
    expect(lus().filter((texte) => texte.includes('B-07')).length).toBeGreaterThan(0);
    expect(lus().filter((texte) => texte.includes(LIANT))).toEqual([]);
    // Écrit hors d'une ligne tactile : c'est le texte lui-même qui porte ce qui est lu.
    if (adresse.includes('etat')) {
      expect(screen.getByRole('header', { name: 'État de B-07' }).props.accessibilityLabel).toBe('État de B-07');
    }
    await screen.unmount();
  }
});

it('saisi, enregistré, exporté et imprimé : trait d’union ordinaire', async () => {
  await creer('B-06');
  await ouvrirEcran('/batteries/ajouter');
  // Le numéro proposé vient des batteries déjà affichées.
  expect((await screen.findByLabelText(ajout.numero)).props.value).toBe('B-07');
  await fireEvent.changeText(screen.getByLabelText(`${fr.cat.champ.s}, S`), '6');
  await fireEvent.changeText(screen.getByLabelText(`${fr.cat.champ.capacite_mah}, mAh`), '1300');
  await fireEvent.press(screen.getByRole('button', { name: ajout.enregistrer_one }));
  await screen.findByText('Batterie B-07 ajoutée');

  const { lignes } = await donnees.depots.batteries.lister();
  expect(lignes.map(({ numero }) => numero)).toEqual(['B-06', 'B-07']);
  const { contenu } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-26T08:00:00.000Z',
    momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
  });
  const planche = creerPlanche(lignes, { titre: 'Planche', decoupe: 'Découpe', trait: 'Trait' });
  for (const sortie of [contenu, planche]) {
    expect(sortie).toContain('B-07');
    expect(sortie).not.toContain(LIANT);
  }
});

it('320, police × 2 : un numéro de 10 signes tient en tête de la fiche, sans « … »', async () => {
  const { id } = await creer('B-12345678');
  await ouvrirEcran(`/batteries/${id}`);
  const titre = await screen.findByRole('header', { name: 'B-12345678' });
  expect(titre.children.join('')).not.toContain('…');
  expect(titre.props.maxFontSizeMultiplier).toBeCloseTo(1.3);
  expect(styleDe(titre).fontSize).toBe(TYPOGRAPHIE.titre.fontSize);
});

describe('champ de recherche', () => {
  const loupe = async () => {
    await ouvrirEcran('/plus/catalogue');
    const champ = await screen.findByLabelText(fr.cat.recherche);
    await fireEvent.changeText(champ, 'x');
    return champ.parent!.children.length;
  };

  it.each<[number, number, number]>([
    // Largeur, police, éléments de la boîte pendant la saisie : loupe, champ, croix.
    [320, 2, 2],
    [320, 1.3, 2],
    [320, 1.29, 3],
    [346, 2, 3],
    [412, 2, 3],
  ])('largeur %s, police × %s : %s éléments, loupe comprise', async (largeur, police, elements) => {
    ecran(largeur, police);
    expect(await loupe()).toBe(elements);
  });
});
