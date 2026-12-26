import type { ChimieBatterie, EtatBatterie } from '../modele/batterie';
import type { BuildResolu, LigneBuild } from '../modele/build';
import { controlerElements } from '../compatibilite/electrique';

import { abregerBatteries, batteriesAEnlever, controlerBatterie, elementsPrevus, rangerBatteries } from './quad';

const ligne = (role: 'esc' | 'fc' | 'vtx' | 'moteur' | 'batterie', caracteristiques: object): LigneBuild =>
  ({ role, quantite: 1, piece: { id: role, categorie: role, nom: role, caracteristiques } }) as unknown as LigneBuild;
const PLAGE = { s_min: 3, s_max: 6 };
const quad = (plages: Partial<Record<'esc' | 'fc' | 'vtx' | 'moteur', object | null>> = {}, prevu: number | null = 6): BuildResolu => ({
  id: 'q',
  nom: 'Hibou',
  lignes: [
    ...(['esc', 'fc', 'vtx', 'moteur'] as const).flatMap((role) => (plages[role] === null ? [] : [ligne(role, plages[role] ?? PLAGE)])),
    ...(prevu === null ? [] : [ligne('batterie', { s: prevu, chimie: 'lipo' })]),
  ],
});
const batterie = (numero: string, s = 6, etat: EtatBatterie = 'bonne', chimie: ChimieBatterie | null = 'lipo') => ({ numero, s, etat, chimie, capacite_mah: 1300 });
const numeros = (lignes: ReturnType<typeof rangerBatteries<ReturnType<typeof batterie>, { numero: string }>> | readonly ReturnType<typeof rangerBatteries<ReturnType<typeof batterie>, { numero: string }>>[number][]) =>
  lignes.map((l) => ('illisible' in l ? l.illisible : l.batterie).numero);
const ranger = (q: BuildResolu, lignes: ReturnType<typeof batterie>[], illisibles: { numero: string }[] = []) => rangerBatteries(q, { lignes, illisibles });

describe('contrôle 5 avec une vraie batterie', () => {
  it('même niveau et même texte que dans un build avec la même batterie', () => {
    for (const s of [1, 2, 3, 4, 6, 7, 8]) {
      const pieces = quad({ moteur: { s_max: 4 }, vtx: { tension_min_v: 7, tension_max_v: 26 } });
      const build = { ...pieces, lignes: [...pieces.lignes.slice(0, -1), ligne('batterie', { s, chimie: 'lipo' })] };
      expect(controlerBatterie(pieces, batterie('B-01', s))).toEqual(controlerElements(build));
    }
  });

  it('la batterie prévue ne compte pas, même en double ou illisible ; une ligne illisible ne gêne pas', () => {
    const base = quad({ moteur: { s_max: 4 } });
    const abimees = [ligne('batterie', { s: 2 }), { role: 'batterie', quantite: 2, piece: undefined }, null] as unknown as LigneBuild[];
    expect(controlerBatterie({ ...base, lignes: [...base.lignes, ...abimees] }, batterie('B-01', 4)).niveau).toBe('ok');
    expect(controlerBatterie(base, batterie('B-01', 6)).niveau).toBe('rouge');
  });

  it.each([
    ['ESC absent', { esc: null }],
    ['plage de l’ESC inconnue', { esc: {} }],
  ])('%s : non vérifié', (_, plages) => expect(controlerBatterie(quad(plages), batterie('B-01')).niveau).toBe('non_verifie'));

  it('remarque LiHV : type LiHV ou inconnu, jamais lipo ni Li-ion', () => {
    const q = quad({ vtx: { s_min: 3, tension_max_v: 25.5 } });
    const remarques = (chimie: ChimieBatterie | null) => (controlerBatterie(q, batterie('B-01', 6, 'bonne', chimie)).complements ?? []).map(({ cle }) => cle);
    expect(remarques(null)).toEqual(['cal.elements.lihv']);
    expect(remarques('lipo')).toEqual([]);
    expect(remarques('li_ion')).toEqual([]);
  });
});

it('batterie prévue : son nombre d’éléments, ou rien s’il manque', () => {
  expect(elementsPrevus(quad())).toBe(6);
  expect(elementsPrevus(quad({}, null))).toBeUndefined();
  expect(elementsPrevus(quad({}, NaN))).toBeUndefined();
});

it('ordre : gonflées, états illisibles, rouge, orange, les autres par numéro, retirées', () => {
  // À 2S : rouge pour la batterie de 7S, orange pour celle de 2S (minimum d'un moteur seulement).
  const q = quad({ esc: { s_min: 2, s_max: 6 }, fc: { s_min: 2, s_max: 6 }, vtx: { s_min: 2, s_max: 6 } });
  const lignes = [batterie('B-1', 6, 'retiree'), batterie('B-10'), batterie('B-9', 4, 'a_surveiller'), batterie('B-20', 2), batterie('B-30', 7), batterie('B-40', 6, 'gonflee')];
  expect(numeros(ranger(q, lignes, [{ numero: 'B-50' }]))).toEqual(['B-40', 'B-50', 'B-30', 'B-20', 'B-9', 'B-10', 'B-1']);
});

it('autre S que la batterie prévue : dit s’il n’y a pas d’alerte, jamais sans batterie prévue', () => {
  const autre = (q: BuildResolu, s: number) => {
    const [premiere] = ranger(q, [batterie('B-01', s)]);
    return 'batterie' in premiere ? premiere.autreS : 'illisible';
  };
  expect(autre(quad(), 4)).toEqual({ s: 4, prevu: 6 });
  expect(autre(quad({ esc: null }), 4)).toEqual({ s: 4, prevu: 6 });
  expect(autre(quad(), 6)).toBeUndefined();
  expect(autre(quad(), 8)).toBeUndefined();
  expect(autre(quad({}, null), 4)).toBeUndefined();
});

it('à enlever : gonflées, états illisibles, retirées, par numéro ; seulement celles de ce quad', () => {
  const b = (id: string, etat: EtatBatterie) => ({ ...batterie(id, 6, etat), id });
  const lignes = [b('R-1', 'retiree'), b('G-10', 'gonflee'), b('OK', 'bonne'), b('S', 'a_surveiller'), b('G-9', 'gonflee'), b('G-1', 'gonflee')];
  const illisibles = ['I-2', 'I-1'].map((id) => ({ id, numero: id }));
  const ids = (sauf: string) => batteriesAEnlever({ lignes, illisibles }, (id) => id !== sauf).map((l) => ('illisible' in l ? l.illisible : l.batterie).id);
  expect(ids('G-1')).toEqual(['G-9', 'G-10', 'I-1', 'I-2', 'R-1']);
  expect(batteriesAEnlever({ lignes, illisibles }, () => false)).toEqual([]);
});

describe('dans la fiche', () => {
  const serie = (nombre: number, premier = 10) => Array.from({ length: nombre }, (_, i) => batterie(`B-${premier + i}`));
  it('jusqu’à 6 : toutes ; 7 : 5', () => {
    expect(abregerBatteries(ranger(quad(), serie(6)))).toHaveLength(6);
    expect(abregerBatteries(ranger(quad(), serie(7)))).toHaveLength(5);
  });
  it('gonflées, états illisibles et mauvais S toujours montrés, même au-delà de 5, même retirés', () => {
    const urgentes = [...Array(6).keys()].flatMap((i) => [batterie(`G-${i}`, 6, 'gonflee'), batterie(`S-${i}`, 8)]);
    const lignes = ranger(quad(), [...serie(28), ...urgentes, batterie('R-1', 6, 'retiree'), batterie('R-2', 8, 'retiree')], [{ numero: 'I-1' }]);
    expect(numeros(abregerBatteries(lignes))).toEqual([...[0, 1, 2, 3, 4, 5].map((i) => `G-${i}`), 'I-1', ...[0, 1, 2, 3, 4, 5].map((i) => `S-${i}`), 'R-2']);
  });
});
