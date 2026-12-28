/** Rappel touché : le rappel répété chaque jour garde le même identifiant, il doit pourtant s'ouvrir chaque fois (BUG-040). */
import type { NotificationResponse } from 'expo-notifications';

import { suivreRappelsTouches } from '@/rappels/ouvertures';

const mockStockage = new Map<string, string>();
const mockTelephone = { derniere: null as unknown, toucher: (_: unknown) => {} };
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: (cle: string) => mockStockage.get(cle) ?? null,
    setItemSync: (cle: string, valeur: string) => void mockStockage.set(cle, valeur),
  },
}));
jest.mock('expo-notifications', () => ({
  addNotificationResponseReceivedListener: (ecoute: (reponse: unknown) => void) => {
    mockTelephone.toucher = ecoute;
    return { remove: () => {} };
  },
  getLastNotificationResponse: () => mockTelephone.derniere,
  // Le téléphone peut redonner le même rappel à l'ouverture suivante.
  clearLastNotificationResponse: () => {},
}));

const GONFLEE = 'rappel-batterie:gonflee:quotidien';
const STOCKAGE = 'rappel-batterie:stockage:2026-12-30T17:00:00.000Z';
const JOUR_1 = Date.parse('2026-12-29T17:00:03Z');
const JOUR_2 = Date.parse('2026-12-30T17:00:05Z');

const reponse = (identifier: string, date: number) => ({ notification: { date, request: { identifier } } }) as unknown as NotificationResponse;

/** Appli fermée, lancée par ce rappel ; rend ce qui s'ouvre. */
function lancerPar(identifier: string, date: number) {
  mockTelephone.derniere = reponse(identifier, date);
  const ouverts: string[] = [];
  suivreRappelsTouches((type) => void ouverts.push(type), () => true)();
  return ouverts;
}

beforeEach(() => mockStockage.clear());

it('rappel quotidien touché deux jours de suite : ouvert les deux fois, une seule fois par jour', () => {
  expect(lancerPar(GONFLEE, JOUR_1)).toEqual(['gonflee']);
  expect(lancerPar(GONFLEE, JOUR_1)).toEqual([]);
  expect(lancerPar(GONFLEE, JOUR_2)).toEqual(['gonflee']);
  expect(lancerPar(GONFLEE, JOUR_2)).toEqual([]);
});

it('rappel daté déjà ouvert avec la version précédente : pas rouvert', () => {
  mockStockage.set('rappels.ouvert', STOCKAGE);
  expect(lancerPar(STOCKAGE, JOUR_2)).toEqual([]);
});

it('rappel quotidien touché appli ouverte, deux jours de suite : ouvert chaque fois, et pas rouvert au lancement suivant (revue)', () => {
  mockTelephone.derniere = null;
  const ouverts: string[] = [];
  suivreRappelsTouches((type) => void ouverts.push(type), () => true);
  mockTelephone.toucher(reponse(GONFLEE, JOUR_1));
  mockTelephone.toucher(reponse(GONFLEE, JOUR_2));
  expect(ouverts).toEqual(['gonflee', 'gonflee']);
  expect(lancerPar(GONFLEE, JOUR_2)).toEqual([]);
});

it('ancien rappel daté d’une gonflée, resté affiché après la mise à jour : ouvert une seule fois (revue)', () => {
  const ancien = 'rappel-batterie:gonflee:2026-12-29T17:00:00.000Z';
  expect(lancerPar(ancien, JOUR_1)).toEqual(['gonflee']);
  expect(lancerPar(ancien, JOUR_1)).toEqual([]);
  expect(lancerPar(GONFLEE, JOUR_2)).toEqual(['gonflee']);
});
