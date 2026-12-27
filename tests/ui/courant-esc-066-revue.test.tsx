/**
 * Revue du 066 : « Il manque : » annonce les données absentes sous une alerte (ESC, décharge du 065, batterie d'un quad),
 * jamais sous un « non vérifié » ; la comparaison compte l'alerte donnée par le courant annoncé.
 */
import { fireEvent, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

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

type Pieces = Partial<Record<Role, string>>;
const VAPOR: Pieces = {
  chassis: 'chassis-geprc-vapor-d5', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-mini-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const TITRE = fr.cal.manquant.titre;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lu = () => enEspacesSimples(screen.queryAllByText(/./).map((e) => texteDe(e.children)).join('\n'));
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const ligne = (niveau: string, sujet: string) =>
  screen.getAllByRole('button').find((e) => enEspacesSimples(String(e.props.accessibilityLabel)).startsWith(`${niveau}, ${sujet}`))!;

let depots: Awaited<ReturnType<typeof nouvelleBase>>['depots'];
async function creer(pieces: Pieces, nom = 'Essai') {
  const { id } = await depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(pieces)) await depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  return id;
}
async function ouvrirResultats(pieces: Pieces) {
  await ouvrirEcran(`/build/${await creer(pieces)}/resultats`);
  await screen.findByText(fr.cal.alertes.titre);
}

prechargerAppli('/builds', '/atelier');
beforeEach(async () => {
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  ({ depots } = await nouvelleBase());
});

it('alerte rouge de l’ESC : conseil, « Il manque : », puis la donnée ; rien n’est annoncé une fois la ligne repliée', async () => {
  await ouvrirResultats(VAPOR);
  const suite = `vérifie les chiffres des fabricants.\n${TITRE}\nESC « BLS 35A Mini V2 4-en-1 (pile F405 Mini) » : courant continu de l'ESC`;
  expect(lu()).toContain(suite);
  await fireEvent.press(ligne(fr.cal.niveau.rouge, fr.cal.sujet.esc));
  expect(lu()).not.toContain(TITRE);
});

it('alerte orange de l’ESC : « Il manque : » au dépliage', async () => {
  const { esc: _esc, ...sansEsc } = VAPOR;
  await ouvrirResultats({ ...sansEsc, fc: 'fc-speedybee-f405-aio-40a' });
  expect(lu()).not.toContain(TITRE);
  await fireEvent.press(ligne(fr.cal.niveau.orange, fr.cal.sujet.esc));
  expect(lu()).toContain(`${TITRE}\nESC « F405 AIO 40A » : courant continu de l'ESC`);
});

it('alerte de décharge donnée par le taux maximal (065) : « Il manque : », puis le taux de décharge', async () => {
  await ouvrirResultats({ moteur: 'moteur-axisflying-c227-2207-1960kv', helice: VAPOR.helice, batterie: 'batterie-tattu-r-line-v5-6s-850-150c' });
  await fireEvent.press(ligne(fr.cal.niveau.orange, fr.cal.sujet.decharge));
  expect(lu()).toContain(`${TITRE}\nbatterie « R-Line V5 6S 850 mAh » : ${fr.cal.donnee.c}`);
});

it('« non vérifié » : la donnée au dépliage, sans « Il manque : »', async () => {
  await ouvrirResultats({ ...VAPOR, esc: 'esc-hglrc-65a-6s-8bit-4-en-1' });
  await fireEvent.press(ligne(fr.cal.niveau.non_verifie, fr.cal.sujet.esc));
  expect(lu()).toContain("ESC « 65A 6S 8bit 4-en-1 » : courant continu de l'ESC");
  expect(lu()).not.toContain(TITRE);
});

it('batterie d’un quad : alerte et donnée absente lues d’un trait ; « non vérifié » inchangé', async () => {
  const { esc: _esc, ...sansEsc } = VAPOR;
  const ouvrirQuad = async (pieces: Pieces, nom: string) => {
    const quad = (await validerBuild(depots, await creer(pieces, nom), { nom, date_construction: '2026-01-01' }))!;
    const { id } = await depots.batteries.creer({ numero: 'B-01', code: nom === 'Quatre' ? 'BATTAAAB' : 'BATTAAAC', s: 6, capacite_mah: 1300, c: 100, chimie: 'lipo' });
    await depots.batteriesQuads.associer(id, quad);
    const ecran = await ouvrirEcran(`/quad/${quad}`);
    await screen.findByText(fr.quad.batteries.controle);
    return ecran;
  };
  const ecran = await ouvrirQuad({ ...sansEsc, moteur: 'moteur-iflight-xing2-2207-2755kv' }, 'Quatre');
  expect(lectures().find((l) => l.startsWith(`B-01, ${fr.cal.niveau.rouge}. `))).toMatch(/\. Il manque : ESC : pièce non choisie$/);
  await ecran.unmount();
  ({ depots } = await nouvelleBase());
  await ouvrirQuad(sansEsc, 'Six');
  expect(lectures().find((l) => l.startsWith(`B-01, ${fr.cal.niveau.non_verifie}. `))).toMatch(/Contrôle non vérifié\. ESC : pièce non choisie$/);
  expect(lu()).not.toContain(TITRE);
});

it('comparaison : l’alerte du courant annoncé compte comme « bloquant probable »', async () => {
  const [a, b] = [await creer(VAPOR, 'Alpha'), await creer({ ...VAPOR, esc: 'esc-hglrc-65a-6s-8bit-4-en-1' }, 'Bravo')];
  await ouvrirEcran(`/build/${a}/comparer/${b}`);
  expect(await screen.findByLabelText(/^Compatibilité, Alpha, 1 bloquant probable/)).toBeTruthy();
  expect(screen.queryByLabelText(/^Compatibilité, Bravo, .*bloquant/)).toBeNull();
});
