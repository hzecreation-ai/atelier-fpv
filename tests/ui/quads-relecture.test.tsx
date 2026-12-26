/** Écran d'un quad déjà affiché quand une relecture échoue (BUG-030), ou quand « Annuler » défait un lot de batteries. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import fr from '@/i18n/fr.json';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, passerDelaiAnnuler, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, bat, build, commun } = fr;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
let ecoutes: jest.SpyInstance;

const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
/** La lecture puis l'affichage passent par plusieurs promesses. */
const calmer = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const appuyer = async (name: string | RegExp) => fireEvent.press((await screen.findAllByRole('button', { name })).at(-1)!);
const revenir = async () => {
  await act(async () => ecoutes.mock.calls.slice().forEach(([, ecouter]) => (ecouter as (e: AppStateStatus) => void)('active')));
  await calmer();
};
const creerBatterie = async (numero: string, code: string) => {
  const batterie = (await donnees.depots.batteries.creer({ numero, code, s: 6, capacite_mah: 1300, chimie: 'lipo' })).id;
  await donnees.depots.batteriesQuads.associer(batterie, id);
  return batterie;
};

prechargerAppli('/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  ecoutes = jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  id = (await donnees.depots.quads.creer({ nom: 'Hibou' })).id;
});
afterEach(() => jest.restoreAllMocks());

describe('relecture en échec', () => {
  it.each<[string, () => string, string]>([
    ['fiche', () => `/quad/${id}`, textes.pieces.titre],
    ['liste', () => '/atelier', 'Hibou'],
    ['historique', () => `/quad/${id}/historique`, textes.historique.titre],
    ['toutes les batteries', () => `/quad/${id}/batteries`, textes.batteries.titre],
    ['choix des batteries', () => `/quad/${id}/batteries/choisir`, 'B-01'],
  ])('%s : rien ne disparaît, c’est dit ; « Réessayer » relit', async (_nom, adresse, repere) => {
    await creerBatterie('B-01', 'BATTAAAA');
    await ouvrirEcran(adresse());
    expect((await screen.findAllByText(repere)).length).toBeGreaterThan(0);
    expect(visible(textes.pas_a_jour)).toBe(false);
    mettreEnPanne();
    await revenir();
    expect(visible(repere)).toBe(true);
    expect(visible(textes.pas_a_jour)).toBe(true);
    expect(visible(textes.erreur)).toBe(false);
    await appuyer(commun.reessayer);
    await calmer();
    expect(visible(textes.pas_a_jour)).toBe(true);
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await calmer();
    expect(visible(repere)).toBe(true);
    expect(visible(textes.pas_a_jour)).toBe(false);
  });

  it('nom en cours de saisie, puis base revenue : le nouveau nom est enregistré', async () => {
    await ouvrirEcran(`/quad/${id}`);
    await appuyer(textes.menu.a11y);
    await appuyer(build.menu.renommer);
    const champ = () => screen.getByLabelText(new RegExp(`^${textes.champ.nom}(, .*)?$`));
    await fireEvent.changeText(champ(), 'Hibou grand');
    mettreEnPanne();
    await revenir();
    mettreEnPanne(false);
    await fireEvent(champ(), 'blur');
    await calmer();
    expect((await donnees.depots.quads.lire(id))?.nom).toBe('Hibou grand');
    expect(await screen.findByRole('header', { name: 'Hibou grand' })).toBeTruthy();
    expect(visible(textes.pas_a_jour)).toBe(false);
  });

  it('même écran, autre quad, lecture en échec : l’erreur, jamais le quad d’avant', async () => {
    const autre = await donnees.depots.quads.creer({ nom: 'Chouette' });
    await ouvrirEcran(`/quad/${id}`);
    await screen.findByRole('header', { name: 'Hibou' });
    mettreEnPanne();
    await act(async () => router.setParams({ id: autre.id }));
    await calmer();
    expect(visible(textes.erreur)).toBe(true);
    expect(visible('Hibou')).toBe(false);
  });
});

it('lot marqué depuis un rappel ouvert par-dessus la fiche : « Annuler » met la fiche à jour', async () => {
  await creerBatterie('B-01', 'BATTAAAA');
  await ouvrirEcran(`/quad/${id}`);
  await screen.findByRole('button', { name: /^Batterie B-01,/ });
  await act(async () => router.push('/batteries/marquer/charger'));
  await appuyer(bat.lot.tout);
  await appuyer('Marquer 1 batterie chargée');
  await calmer();
  expect(await screen.findByRole('header', { name: 'Hibou' })).toBeTruthy();
  // L'horloge de la base de test n'est pas celle de l'écran : la durée affichée ne compte pas.
  expect(visible(/^Chargée/)).toBe(true);
  passerDelaiAnnuler();
  await appuyer(commun.annuler);
  await calmer();
  expect(await screen.findByRole('header', { name: 'Hibou' })).toBeTruthy();
  expect(visible(/^Chargée/)).toBe(false);
});
