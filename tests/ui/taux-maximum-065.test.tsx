/** Taux maximal d'une batterie (065), dans la vraie appli : alerte et sa remarque, fiche sans chiffre, recherche « 150C ». */
import { fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const BATTERIE = 'batterie-tattu-r-line-v5-6s-850-150c';
const NOM = 'R-Line V5 6S 850 mAh';
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-axisflying-c227-2207-1960kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'], ['batterie', BATTERIE],
];
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lu = () => enEspacesSimples(screen.queryAllByText(/./).map((e) => texteDe(e.children)).join('\n'));

async function creerBuild() {
  const { depots } = await nouvelleBase();
  const { id } = await depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of PIECES) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}

prechargerAppli('/builds', `/catalogue/piece/${BATTERIE}`);
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it('résultats : alerte orange avec le chiffre annoncé, et la remarque visible sans appui', async () => {
  const id = await creerBuild();
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(fr.cal.alertes.titre);
  const alertes = screen.getAllByRole('button').map((e) => enEspacesSimples(String(e.props.accessibilityLabel))).filter((l) => l.includes(fr.cal.sujet.decharge));
  expect(alertes).toEqual([expect.stringMatching(new RegExp(`^${fr.cal.niveau.orange}, `))]);
  expect(lu()).toContain('Ta batterie annonce environ 127,5 A (850 mAh × 150C), moins que');
  expect(lu()).toContain(fr.cal.decharge.taux_max);
});

it('fiche : taux continu manquant, réserve qui l’explique, aucun chiffre à recopier', async () => {
  await nouvelleBase();
  await ouvrirEcran(`/catalogue/piece/${BATTERIE}`);
  expect(await screen.findByLabelText(`${fr.cat.champ.c}, ${fr.commun.donnee_manquante}`)).toBeTruthy();
  expect(lu()).toContain(fr.cat.reserve.decharge_non_confirmee);
  expect(lu()).not.toMatch(/150|c_max/);
});

it('« r-line v5 150c » trouve la batterie, dans le catalogue et dans le choix d’une pièce, sans afficher le taux', async () => {
  const id = await creerBuild();
  for (const adresse of ['/catalogue/batterie', `/build/${id}/choisir/batterie`]) {
    const ecran = await ouvrirEcran(adresse);
    await fireEvent.changeText(await screen.findByLabelText(fr.cat.recherche), 'r-line v5 150c');
    expect(await screen.findByText(NOM)).toBeTruthy();
    expect(lu()).not.toMatch(/150 ?C/);
    await ecran.unmount();
  }
});
