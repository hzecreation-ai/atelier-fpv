/**
 * Les 26 exemples du PO pour les contrôles 2, 3, 5 et 8, dans l'ordre de la fiche
 * `docs/tickets/004-controles-compatibilite.md`. Attendu : niveau, puis fin de la clé du message,
 * clés des compléments et rôles dont une donnée manque.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { Controle } from '@/domaine/compatibilite/resultat';
import type { LigneBuild } from '@/domaine/modele/build';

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

/** Réponses du PO à la revue : build 5 pouces du catalogue, 35,08 A sur la fiche du moteur, 1 855 KV. */
describe('réponses à la revue', () => {
  const IDS = [
    'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3', 'esc-speedybee-bls-55a-30x30',
    'fc-speedybee-f405-v4-30x30', 'batterie-tattu-r-line-v6-6s-1300-160c-st', 'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra',
  ];

  function resultats(quantite: unknown, modifs: Modifs = {}) {
    const lignes = IDS.map((id) => {
      const piece = chargerCatalogue().pieceParId(id);
      if (!piece) {
        throw new Error(`Pièce absente du catalogue : ${id}`);
      }
      const caracteristiques = { ...piece.caracteristiques, ...modifs[piece.categorie] };
      return { role: piece.categorie, quantite: piece.categorie === 'batterie' ? quantite : 1, piece: { ...piece, caracteristiques } } as LigneBuild;
    });
    return Object.fromEntries(controlerCompatibilite({ id: 'b', nom: 'b', lignes }).map((r) => [
      r.controle, [r.niveau, ...[r.message, ...r.complements].map((m) => m.cle.replace('cal.', ''))],
    ]));
  }

  it.each([2, 0, 1.5, Number.NaN])('quantité de batteries %s : 4, 5, 6 et 8 non vérifiés, les autres ok', (quantite) => {
    const bilan = resultats(quantite);
    for (const controle of ['esc', 'elements', 'kv', 'decharge']) {
      expect([controle, ...bilan[controle]]).toEqual([controle, 'non_verifie', 'batteries.non_verifie']);
    }
    for (const controle of ['helice', 'entraxe_moteur', 'entraxe_pile', 'camera']) {
      expect([controle, bilan[controle][0]]).toEqual([controle, 'ok']);
    }
  });

  it('une seule batterie : inchangé, 8 ok', () => {
    expect(Object.values(resultats(1)).map(([niveau]) => niveau)).toEqual(Array(8).fill('ok'));
  });

  const ALERTE = 'batteries.alerte';
  const NON_VERIFIE = ['non_verifie', 'batteries.non_verifie'];
  it.each<[string, Controle, Modifs, string[]]>([
    ['ESC 30 A', 'esc', { esc: { courant_continu_a: 30 } }, ['rouge', 'esc.rouge', 'esc.source_fiche', ALERTE]],
    ['ESC 40 A', 'esc', { esc: { courant_continu_a: 40 } }, ['orange', 'esc.orange', 'esc.source_fiche', ALERTE]],
    ['ESC 3S à 4S', 'elements', { esc: { s_min: 3, s_max: 4 } }, ['rouge', 'elements.trop', ALERTE]],
    ['ESC 6 à 24 V', 'elements', { esc: volts(6, 24) }, ['orange', 'elements.limite', ALERTE]],
    ['VTX 7 à 13 V', 'elements', { vtx: volts(7, 13) }, ['orange', 'elements.vtx_trop', ALERTE]],
    ['3S, ESC 4S à 6S', 'elements', { batterie: { s: 3 }, esc: { s_min: 4, s_max: 6 } }, NON_VERIFIE],
    ['4S, moteur 6S seulement', 'elements', { batterie: { s: 4 }, moteur: { s_min: 6, s_max: 6 } }, NON_VERIFIE],
    ['2 500 KV', 'kv', { moteur: { kv: 2500 } }, ['orange', 'kv.orange', ALERTE]],
    ['2 700 KV', 'kv', { moteur: { kv: 2700 } }, ['rouge', 'kv.rouge', ALERTE]],
    ['20C', 'decharge', { batterie: { c: 20 } }, NON_VERIFIE],
  ])('2 batteries, %s', (_cas, controle, modifs, attendu) => {
    expect(resultats(2, modifs)[controle]).toEqual(attendu);
  });

  const essai = (courant_max_a: number | undefined, ...points: [gaz_pct: number, courant_a: number][]) => ({
    courant_max_a,
    poussee: [{ helice: { diametre_po: 5.1, pas_po: 3.5, pales: 3 }, s: 6, points: points.map(([gaz_pct, courant_a]) => ({ gaz_pct, poussee_g: 1400, courant_a })) }],
  });
  const esc = (courant_continu_a: number) => ({ courant_continu_a });
  const batterie = (capacite_mah: number) => ({ capacite_mah, c: 100 });
  it.each<[string, Controle, Modifs, string[]]>([
    ['fiche 30 A, ESC 45 A', 'esc', { moteur: essai(30, [90, 50]), esc: esc(45) }, ['rouge', 'esc.rouge', 'esc.source_partielle']],
    ['fiche 30 A, ESC 55 A', 'esc', { moteur: essai(30, [90, 50]), esc: esc(55) }, ['orange', 'esc.orange', 'esc.source_partielle']],
    ['fiche 30 A, ESC 65 A', 'esc', { moteur: essai(30, [90, 50]), esc: esc(65) }, ['non_verifie', 'esc.non_verifie']],
    ['fiche 60 A, ESC 75 A', 'esc', { moteur: essai(60, [90, 50]), esc: esc(75) }, ['ok', 'esc.ok', 'esc.source_fiche']],
    ['sans fiche, ESC 45 A', 'esc', { moteur: essai(undefined, [90, 50]), esc: esc(45) }, ['rouge', 'esc.rouge', 'esc.source_partielle']],
    ['sans fiche, ESC 65 A', 'esc', { moteur: essai(undefined, [90, 50]), esc: esc(65) }, ['non_verifie', 'esc.non_verifie']],
    ['100 % illisible, fiche 30 A, ESC 45 A', 'esc', { moteur: essai(30, [90, 50], [100, Number.NaN]), esc: esc(45) }, ['rouge', 'esc.rouge', 'esc.source_partielle']],
    ['50 A à 100 %, fiche 60 A, ESC 60 A', 'esc', { moteur: essai(60, [100, 50]), esc: esc(60) }, ['ok', 'esc.ok']],
    ['fiche 30 A, batterie 150 A', 'decharge', { moteur: essai(30, [90, 50]), batterie: batterie(1500) }, ['orange', 'decharge.insuffisante', 'esc.source_partielle']],
    ['fiche 30 A, batterie 250 A', 'decharge', { moteur: essai(30, [90, 50]), batterie: batterie(2500) }, ['non_verifie', 'decharge.non_verifie']],
  ])('50 A à 90 %% de gaz, %s', (_cas, controle, modifs, attendu) => {
    expect(resultats(1, modifs)[controle]).toEqual(attendu);
  });

  it('courant minimum : le courant maximal du moteur est cité comme manquant', () => {
    const modifs = { moteur: { poussee: essai(30, [90, 7]).poussee, courant_max_a: undefined }, helice: { pas_po: 3.5 } };
    const cites = controlerCompatibilite(buildCompatible(modifs)).filter((r) => ['esc', 'decharge'].includes(r.controle));
    expect(cites.map((r) => [r.niveau, r.manquants.map((m) => m.donnee)])).toEqual([['non_verifie', ['courant_max_a']], ['non_verifie', ['courant_max_a']]]);
  });
});
