/** Hélices de 2 à 3 pouces (041-12, revue) : catalogue livré, build de 3 pouces complet et ses résultats, dans la vraie appli. */
import { screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { poidsTotal } from '@/domaine/calcul/poids';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { LigneBuild } from '@/domaine/modele/build';
import fr from '@/i18n/fr.json';

import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const PIECES = chargerCatalogue().pieces;
const TROIS_POUCES = [
  'chassis-rvs-smolyeet35-v2', 'moteur-iflight-xing2-1404-3000kv', 'helice-gemfan-hurricane-3020-3', 'esc-speedybee-bls-35a-mini-v2-4-en-1',
  'fc-speedybee-f405-mini', 'batterie-geprc-4s-lihv-660-90c', 'vtx-dji-o4-air-unit-pro', 'recepteur-betafpv-superx-mono',
].map((id) => PIECES.find((p) => p.id === id)!);
const build = (pieces: typeof TROIS_POUCES) =>
  ({ id: 'b', nom: 'b', lignes: pieces.map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild) });

prechargerAppli('/builds');
beforeEach(() => Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } }));

it('build de 3 pouces complet : poids calculé à la main, contrôles, et l’écran l’affiche', async () => {
  // 51 + 4 × 9,1 + 4 × 1,3 + 7,2 + 9,6 + 64,1 + 32 + 0,82
  expect(poidsTotal(build(TROIS_POUCES)).avecBatterie).toMatchObject({ manquants: [] });
  expect(poidsTotal(build(TROIS_POUCES)).avecBatterie.valeur).toBeCloseTo(206.32, 6);
  const niveaux = Object.fromEntries(controlerCompatibilite(build(TROIS_POUCES)).map((c) => [c.controle, c.niveau]));
  // 13,8 A × 1,2 sous 35 A ; 4 × 13,8 A sous 0,66 Ah × 90 C.
  expect(niveaux).toMatchObject({ helice: 'ok', entraxe_moteur: 'ok', entraxe_pile: 'ok', elements: 'ok', kv: 'ok', esc: 'ok', decharge: 'ok' });

  const { depots } = await nouvelleBase();
  const { id } = await depots.builds.creer({ nom: 'Trois pouces' });
  for (const { categorie, id: ref_id } of TROIS_POUCES) {
    await depots.builds.poserPiece(id, { role: categorie, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  await ouvrirEcran(`/build/${id}`);
  await screen.findByRole('button', { name: fr.build.menu.a11y });
  expect(screen.getByText('Hurricane 3020-3')).toBeTruthy();
  expect(screen.getAllByText(/206/).length).toBeGreaterThan(0);
});

it('« ok » en ESC et décharge avec ces hélices : règle recalculée ici, 20 % par pale au-delà de trois (BUG-007)', () => {
  // Plus grande hélice permise par taille annoncée du moteur (BUG-023).
  const PERMIS: Record<string, number> = { '65mm': 1.4, '75mm': 1.8, '2po': 2.1, '2.5po': 2.6, '3po': 3.1, '3.5po': 3.7, '5po': 5.3, '7po': 7.4 };
  const TAILLES = ['2po', '2.5po', '3po'];
  const petites = <C extends 'helice' | 'moteur'>(categorie: C) =>
    PIECES.filter((p): p is PieceCatalogueDe<C> => p.categorie === categorie && p.classes.some((c) => TAILLES.includes(c)));
  const [esc, batterie] = [TROIS_POUCES[3], TROIS_POUCES[5]];
  const oks: Record<string, number> = {};
  const fautes: string[] = [];
  for (const helice of petites('helice')) {
    for (const moteur of petites('moteur')) {
      const { pales = NaN, diametre_po = NaN } = helice.caracteristiques;
      const { courant_max_a = NaN, poussee, s_max = NaN } = moteur.caracteristiques;
      if (poussee) continue; // avec des essais, la règle est une autre : `electrique.test.ts`
      const prudent_a = courant_max_a * 1.2 ** Math.max(0, pales - 3);
      // Batterie 4S : le courant publié ne vaut que jusqu'au nombre d'éléments de la fiche.
      const permis = s_max >= 4 && diametre_po <= Math.max(...moteur.classes.map((c) => PERMIS[c]));
      const attendus: Record<string, boolean> = { esc: permis && prudent_a * 1.2 <= 35, decharge: permis && 4 * prudent_a <= 0.66 * 90 };
      for (const { controle, niveau } of controlerCompatibilite(build([helice, moteur, esc, batterie]))) {
        if (!(controle in attendus)) continue;
        if ((niveau === 'ok') !== attendus[controle]) fautes.push(`${controle} ${niveau} : ${helice.id} + ${moteur.id}`);
        if (niveau === 'ok') oks[controle] = (oks[controle] ?? 0) + 1;
      }
    }
  }
  expect(fautes).toEqual([]);
  expect([oks.esc > 500, oks.decharge > 300]).toEqual([true, true]);
});
