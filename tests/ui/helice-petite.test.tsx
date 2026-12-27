/** Remarque « hélice petite pour ce moteur » (055), dans la vraie appli. */
import { screen } from 'expo-router/testing-library';

import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { validerBuild } from '@/quads/validation';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const { cal } = fr;
const REMARQUE = enEspacesSimples(cal.kv.helice_petite);
const MOTEUR = 'moteur-iflight-xing2-2207-1855kv';
const [PETITE, NORMALE] = ['helice-gemfan-1636-4', 'helice-hqprop-ethix-s5-5x4x3'];

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const ecrites = () => screen.queryAllByText(cal.kv.helice_petite).length;

async function creer(pieces: Partial<Record<Role, string>>) {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries({ moteur: MOTEUR, ...pieces })) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  return id;
}
async function montrer(pieces: Partial<Record<Role, string>>) {
  const id = await creer(pieces);
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(cal.alertes.titre);
  return id;
}

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
});

const BATTERIE = 'batterie-tattu-r-line-v6-6s-1300-160c-st';

it('KV non vérifié en 6S : remarque écrite et lue sans appui, et le build devient un quad', async () => {
  const id = await montrer({ helice: PETITE, batterie: BATTERIE });
  expect(ecrites()).toBe(1);
  expect(lectures().filter((l) => l.startsWith('Non vérifié, KV des moteurs') && l.includes(REMARQUE))).toHaveLength(1);
  expect(await validerBuild(donnees.depots, id, { nom: 'Essai', date_construction: null })).not.toBeNull();
});

it('batterie pas encore choisie : la remarque se lit quand même, sous la ligne grise', async () => {
  await montrer({ helice: PETITE });
  expect(ecrites()).toBe(1);
  expect(lectures().filter((l) => l.includes(REMARQUE))).toEqual([`Remarque : KV des moteurs (1 855 KV). ${REMARQUE}`]);
});

it('hélice de 5 pouces : aucune remarque', async () => {
  await montrer({ helice: NORMALE, batterie: BATTERIE });
  expect(ecrites()).toBe(0);
});
