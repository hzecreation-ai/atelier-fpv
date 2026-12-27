/** Build déjà enregistré avec une batterie dont le taux a été retiré (064), dans la vraie appli, avec le catalogue livré. */
import { screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { corrigerPiece, lireBuildPret } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const BATTERIE = 'batterie-tattu-r-line-v5-6s-1400-150c';
const PIECES: [Role, string][] = [
  ['moteur', 'moteur-iflight-xing2-2207-1855kv'], ['helice', 'helice-gemfan-hurricane-mck-51466-3'],
  ['esc', 'esc-speedybee-bls-55a-30x30'], ['batterie', BATTERIE],
];

async function preparer() {
  const { depots } = await nouvelleBase();
  const { id } = await depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of PIECES) await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  const decharge = async () => controlerCompatibilite((await lireBuildPret(depots, id))!.build).find((r) => r.controle === 'decharge')!;
  return { depots, id, decharge };
}

prechargerAppli('/builds', `/catalogue/piece/${BATTERIE}`);
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it('le build garde sa batterie et affiche « Non vérifié » pour son courant', async () => {
  const { id } = await preparer();
  const { nom } = chargerCatalogue().pieceParId(BATTERIE)!;
  expect(nom).toBe('R-Line V5 6S 1400 mAh');
  const premier = await ouvrirEcran(`/build/${id}`);
  expect(await screen.findByText(nom)).toBeTruthy();
  await premier.unmount();
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(fr.cal.alertes.titre);
  const lus = screen.getAllByRole('button').map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
  expect(lus.filter((l) => l.includes(fr.cal.sujet.decharge))).toEqual([expect.stringMatching(new RegExp(`^${fr.cal.niveau.non_verifie}, `))]);
});

it('taux entré par le pilote avant le retrait : gardé, le contrôle s’en sert', async () => {
  const { depots, decharge } = await preparer();
  expect((await decharge()).niveau).toBe('non_verifie');
  await corrigerPiece(depots, BATTERIE, { caracteristiques: { c: 150 } });
  expect((await decharge()).niveau).toBe('ok');
});
