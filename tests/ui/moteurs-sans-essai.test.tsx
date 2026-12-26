/** Build déjà enregistré avec un moteur dont les essais ont été retirés (BUG-021), dans la vraie appli, avec le catalogue livré. */
import { screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import * as chargeur from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import type { LigneBuild } from '@/domaine/modele/build';
import fr from '@/i18n/fr.json';
import { chargerPieces, corrigerPiece } from '@/pieces';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const HELICE = 'helice-gemfan-1635-3';
const AUTRES: [Role, string][] = [['helice', HELICE], ['fc', 'fc-betafpv-matrix-1s-g4-5in1-ii-a-souder'], ['batterie', 'batterie-dogcom-1s-300-75c']];
const MOTEURS = ['0802-22000kv', '0802-25000kv', '0802-27000kv', '1002-14000kv', '1002-19000kv', '1002-22000kv', '1003-18000kv', '1003-22000kv'];

prechargerAppli('/builds', `/catalogue/piece/${HELICE}`);
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it.each(MOTEURS)('GTS V3 %s : le build enregistré s’ouvre, la fiche dit « donnée manquante » pour la poussée', async (nom) => {
  const moteur = `moteur-rcinpower-gts-v3-${nom}`;
  const { depots } = await nouvelleBase();
  const { id } = await depots.builds.creer({ nom: 'Whoop' });
  for (const [role, ref_id] of [['moteur', moteur] as [Role, string], ...AUTRES]) {
    await depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  const { nom: affiche } = chargeur.chargerCatalogue().pieceParId(moteur)!;
  const premier = await ouvrirEcran(`/build/${id}`);
  await screen.findByRole('button', { name: fr.build.menu.a11y });
  expect(screen.getByText(affiche)).toBeTruthy();
  await premier.unmount();
  await ouvrirEcran(`/catalogue/piece/${moteur}`);
  expect(await screen.findByText(fr.cat.fiche.poussee_manquante)).toBeTruthy();
  expect(screen.queryByText(fr.cat.fiche.poussee_connue)).toBeNull();
});

it.each(MOTEURS)('GTS V3 %s, courant corrigé par le pilote avant le retrait : gardé, et le rapport reste manquant', async (nom) => {
  const moteur = `moteur-rcinpower-gts-v3-${nom}`;
  const { depots } = await nouvelleBase();
  await corrigerPiece(depots, moteur, { caracteristiques: { courant_max_a: 7.5 } });
  const pieces = await chargerPieces(depots, chargeur.chargerCatalogue());
  const prete = pieces.lire('catalogue', moteur)!;
  expect(prete.piece.caracteristiques).toMatchObject({ kv: Number(nom.slice(5, 10)), courant_max_a: 7.5 });
  const lignes = [prete.piece, ...AUTRES.map(([, ref]) => pieces.lire('catalogue', ref)!.piece)].map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild);
  expect(rapportPousseePoids({ id: 'b', nom: 'b', lignes })).toMatchObject({ qualite: 'manquante' });
});
