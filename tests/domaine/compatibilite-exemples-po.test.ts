/**
 * Les 26 exemples du PO pour les contrôles 2, 3, 5 et 8, dans l'ordre de la fiche
 * `docs/tickets/004-controles-compatibilite.md`. Attendu : niveau, puis fin de la clé du message,
 * clés des compléments et rôles dont une donnée manque.
 */
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Controle } from '@/domaine/compatibilite/resultat';

import { buildCompatible } from '../jeux/compatibilite';

type Modifs = Parameters<typeof buildCompatible>[0];
type Attendu = [niveau: string, message: string, complements?: string[], manquants?: string[]];

const carre = (cote_mm: number) => [cote_mm, cote_mm];

/** Entraxes du FC, de l'ESC et du châssis ; VTX sans entraxe, sauf mention. */
const pile = (fc: number, esc: number, chassis: number[], vtx?: number): Modifs => ({
  fc: { entraxe_mm: carre(fc) },
  esc: { entraxe_mm: carre(esc) },
  chassis: { entraxes_pile_mm: chassis.length > 0 ? chassis.map(carre) : undefined },
  vtx: { entraxe_mm: vtx === undefined ? undefined : carre(vtx) },
});
const moteur = (entraxe_mm: number[], ...chassis: number[]): Modifs => ({
  moteur: { entraxe_mm },
  chassis: { entraxe_moteur_mm: carre(chassis[0]), autres_entraxes_moteur_mm: chassis.slice(1).map(carre) },
});
const volts = (tension_min_v: number, tension_max_v: number) => ({ s_min: undefined, s_max: undefined, tension_min_v, tension_max_v });

const EXEMPLES: [string, Controle, Modifs, Attendu][] = [
  ['FC et ESC 30, châssis 30,5', 'entraxe_pile', pile(30, 30, [30.5]), ['ok', 'ok']],
  ['FC et ESC 25,5, châssis 26 (limite)', 'entraxe_pile', pile(25.5, 25.5, [26]), ['ok', 'ok']],
  ['FC et ESC 25,5, châssis 26,1', 'entraxe_pile', pile(25.5, 25.5, [26.1]), ['rouge', 'different', ['different']]],
  ['FC et ESC 20, châssis 30,5', 'entraxe_pile', pile(20, 20, [30.5]), ['rouge', 'different', ['different']]],
  ['FC 20, ESC 30,5, châssis acceptant les deux', 'entraxe_pile', pile(20, 30.5, [20, 30.5]), ['orange', 'cartes_differentes']],
  ['FC 20, ESC 30,5, châssis 30,5 seulement', 'entraxe_pile', pile(20, 30.5, [30.5]), ['rouge', 'different']],
  ['FC 20, ESC 30,5, châssis sans entraxe', 'entraxe_pile', pile(20, 30.5, []), ['orange', 'cartes_differentes', [], ['chassis']]],
  ['FC et ESC 30,5, VTX sans entraxe', 'entraxe_pile', pile(30.5, 30.5, [30.5]), ['ok', 'ok']],
  ['FC et ESC 30,5, VTX 25,5, châssis 30,5', 'entraxe_pile', pile(30.5, 30.5, [30.5], 25.5), ['ok', 'ok', ['vtx_different']]],
  ['moteur 16 × 16, châssis 16 × 16', 'entraxe_moteur', moteur([16, 16], 16), ['ok', 'ok']],
  ['moteur 16 × 16, châssis 16,5 × 16,5', 'entraxe_moteur', moteur([16, 16], 16.5), ['orange', 'proche']],
  ['moteur 16 × 16, châssis 16,6 × 16,6', 'entraxe_moteur', moteur([16, 16], 16.6), ['rouge', 'different']],
  ['moteur 16 × 19, châssis 16 × 16 et 19 × 19', 'entraxe_moteur', moteur([16, 19], 16, 19), ['orange', 'proche']],
  ['moteur 16 × 19, châssis 16 × 16 seulement', 'entraxe_moteur', moteur([16, 19], 16), ['rouge', 'different']],
  ['6S, ESC 6 à 25,2 V', 'elements', { esc: volts(6, 25.2) }, ['ok', 'ok', ['lihv']]],
  ['6S, ESC 6 à 26,1 V', 'elements', { esc: volts(6, 26.1) }, ['ok', 'ok']],
  ['6S, ESC 6 à 24 V', 'elements', { esc: volts(6, 24) }, ['orange', 'limite']],
  ['6S, ESC 6 à 22 V', 'elements', { esc: volts(6, 22) }, ['rouge', 'trop']],
  ['6S, VTX 7 à 13 V', 'elements', { vtx: volts(7, 13) }, ['orange', 'vtx_trop']],
  ['6S, VTX 2S à 4S', 'elements', { vtx: { s_min: 2, s_max: 4 } }, ['orange', 'vtx_trop']],
  [
    '1S, VTX 7 à 26 V', 'elements',
    { batterie: { s: 1 }, vtx: volts(7, 26), esc: { s_min: 1 }, fc: { s_min: 1 }, moteur: { s_min: 1 } },
    ['orange', 'vtx_pas_assez'],
  ],
  ['4S, moteur « max 6S » sans minimum', 'elements', { batterie: { s: 4 }, moteur: { s_min: undefined, s_max: 6 } }, ['ok', 'ok']],
  ['4S, moteur 6S seulement', 'elements', { batterie: { s: 4 }, moteur: { s_min: 6, s_max: 6 } }, ['orange', 'moteur_pas_assez']],
  ['6S, moteur 3S à 4S', 'elements', { moteur: { s_min: 3, s_max: 4 } }, ['rouge', 'trop']],
  ['4S, ESC « max 6S » sans minimum', 'elements', { batterie: { s: 4 }, esc: { s_min: undefined } }, ['non_verifie', 'non_verifie', [], ['esc']]],
  [
    '3000 mAh × 10C, 4 × 35 A', 'decharge',
    { batterie: { capacite_mah: 3000, c: 10 }, moteur: { poussee: undefined, courant_max_a: 35 } },
    ['orange', 'insuffisante', ['source_fiche']],
  ],
];

const fin = (cle: string) => cle.split('.')[2];

it('reprend les 26 exemples', () => expect(EXEMPLES).toHaveLength(26));

it.each(EXEMPLES)('%s', (_cas, controle, modifs, [niveau, message, complements = [], manquants = []]) => {
  const resultat = controlerCompatibilite(buildCompatible(modifs)).find((r) => r.controle === controle);
  expect([resultat?.niveau, fin(resultat?.message.cle ?? '')]).toEqual([niveau, message]);
  expect(resultat?.complements.map((c) => fin(c.cle))).toEqual(complements);
  expect(resultat?.manquants.map((m) => m.role)).toEqual(manquants);
});
