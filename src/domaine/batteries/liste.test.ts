import type { EtatBatterie } from '../modele/batterie';
import { fuseauDuTelephone } from './fuseau';
import { dureeDeCharge, trierBatteries } from './liste';

const batterie = (id: string, etat: EtatBatterie, nombre_cycles: number, date_achat: string | null = null) => ({
  id, etat, nombre_cycles, date_achat,
});
const ids = (batteries: { id: string }[]) => batteries.map(({ id }) => id).join(' ');

describe('trierBatteries', () => {
  const batteries = [
    batterie('retiree', 'retiree', 203, '2024-01-10'),
    batterie('bonne-31', 'bonne', 31),
    batterie('bonne-42', 'bonne', 42, '2026-12-20'),
    batterie('surveiller', 'a_surveiller', 86, '2025-05-02'),
    batterie('gonflee', 'gonflee', 1, '2026-01-01'),
    batterie('bonne-31-bis', 'bonne', 31),
  ];

  it.each([
    ['etat', 'gonflee surveiller bonne-42 bonne-31 bonne-31-bis retiree'],
    ['cycles', 'retiree surveiller bonne-42 bonne-31 bonne-31-bis gonflee'],
    ['achat', 'retiree surveiller gonflee bonne-42 bonne-31 bonne-31-bis'],
  ] as const)('%s', (tri, ordre) => {
    expect(ids(trierBatteries(batteries, tri))).toBe(ordre);
    expect(batteries[0].id).toBe('retiree'); // la liste reçue n'est pas modifiée
  });
});

describe('dureeDeCharge, en jours du calendrier du téléphone', () => {
  const maintenant = new Date(2026, 11, 25, 0, 30);
  const le = (jour: number, heure = 12) => new Date(2026, 11, jour, heure).toISOString();

  it.each([
    ['pas chargée', null, null],
    ['cette nuit', new Date(2026, 11, 25, 0, 5).toISOString(), { jours: 0 }],
    ['plus tard le même jour (horloge retouchée)', le(25, 23), { jours: 0 }],
    ['hier à 23 h, il y a moins de 2 h', le(24, 23), { jours: 1 }],
    ['60 jours, changement d’heure compris', le(25 - 60), { jours: 60 }],
    ['61 jours', le(25 - 61), { jours: null }],
    ['demain', le(26, 0), { jours: null }],
    ['illisible', 'hier', { jours: null }],
    ['vide', '', { jours: null }],
  ])('%s', (_, chargee_depuis, attendu) => {
    expect(dureeDeCharge(chargee_depuis, maintenant, fuseauDuTelephone)).toEqual(attendu);
  });
});
