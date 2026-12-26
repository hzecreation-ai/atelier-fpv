import { i18n } from '@/i18n';

import { texteDernierCycle } from './dernierCycle';

const maintenant = new Date(2026, 11, 26, 9, 0);
const le = (...date: [number, number, number, number, number]) =>
  texteDernierCycle(new Date(...date).toISOString(), maintenant, i18n.t)?.replace(/\s/g, ' ');

it.each([
  [[2026, 11, 26, 0, 5], "Dernier cycle : aujourd'hui, 00:05"],
  [[2026, 11, 25, 16, 20], 'Dernier cycle : hier, 16:20'],
  [[2026, 11, 24, 23, 59], 'Dernier cycle : 24 déc., 23:59'],
] as const)('%j : « %s »', (date, attendu) => {
  expect(le(...(date as unknown as [number, number, number, number, number]))).toBe(attendu);
});

it('aucun cycle ou date illisible : rien', () => {
  expect(texteDernierCycle(null, maintenant, i18n.t)).toBeUndefined();
  expect(texteDernierCycle('hier', maintenant, i18n.t)).toBeUndefined();
});
