/** Courant annoncé d'un ESC (066), dans la vraie appli : alertes rouge et orange, fiche sans le chiffre. */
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

const CARTE = 'fc-geprc-taker-f722-aio-35a-32bit';
/** « Vapor-D5 » des maquettes 016 à 018, avec son ESC d'origine. */
const VAPOR: [Role, string][] = [
  ['chassis', 'chassis-geprc-vapor-d5'], ['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'],
  ['fc', 'fc-speedybee-f405-v4-30x30'], ['esc', 'esc-speedybee-bls-35a-mini-v2-4-en-1'], ['batterie', 'batterie-tattu-r-line-v6-6s-1300-160c-st'],
  ['camera', 'camera-foxeer-mini-toothless-3'], ['vtx', 'vtx-speedybee-tx-ultra'], ['recepteur', 'recepteur-geprc-elrs-nano'],
];
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lu = () => enEspacesSimples(screen.queryAllByText(/./).map((e) => texteDe(e.children)).join('\n'));
const texte = (cle: 'rouge_annonce' | 'orange_annonce', esc: string, moteur: string) =>
  fr.cal.esc[cle].replace('{{esc, number}}', esc).replace('{{moteur, number}}', moteur);

async function ouvrirResultats(pieces: [Role, string][]) {
  const { depots } = await nouvelleBase();
  const { id } = await depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of pieces) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(fr.cal.alertes.titre);
}
const ligneEsc = (niveau: string) =>
  screen.getAllByRole('button').find((e) => enEspacesSimples(String(e.props.accessibilityLabel)).startsWith(`${niveau}, ${fr.cal.sujet.esc}`));

prechargerAppli('/builds', `/catalogue/piece/${CARTE}`);
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it('Vapor-D5 des maquettes : l’alerte rouge est là, risque visible même repliée, conseil au dépliage', async () => {
  await ouvrirResultats(VAPOR);
  expect(lu()).toContain('1 bloquant probable');
  const [court, conseil] = texte('rouge_annonce', '35', '35,08').split(/ (?=Choisis un ESC)/);
  expect(court).toMatch(/casse de l'ESC\.$/);
  expect(lu()).toContain(`${court}\n${conseil}`);
  const rouge = ligneEsc(fr.cal.niveau.rouge)!;
  expect(enEspacesSimples(rouge.props.accessibilityLabel)).toContain(court);
  await fireEvent.press(rouge);
  expect(lu()).toContain(court);
  expect(lu()).not.toContain(conseil);
});

it('alerte orange : texte entier, visible sans appui', async () => {
  await ouvrirResultats(VAPOR.flatMap(([role, id]): [Role, string][] => (role === 'esc' ? [] : [[role, role === 'fc' ? 'fc-speedybee-f405-aio-40a' : id]])));
  expect(lu()).toContain(texte('orange_annonce', '40', '35,08'));
});

it.each([[CARTE, 35], ['esc-speedybee-bls-35a-mini-v2-4-en-1', 35]])('fiche %s : courant continu manquant, réserve, aucun chiffre à recopier', async (id, annonce) => {
  await nouvelleBase();
  await ouvrirEcran(`/catalogue/piece/${id}`);
  expect(await screen.findByLabelText(`${fr.cat.champ.courant_continu_a}, ${fr.commun.donnee_manquante}`)).toBeTruthy();
  expect(lu()).toContain(fr.cat.reserve.courant_esc_ambigu);
  expect(lu()).not.toContain(`${annonce} A`);
  expect(lu()).not.toMatch(/annonc[ée]e? \d|courant_annonce/);
});
