import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { i18n } from '@/i18n';

import { nomProvisoire, texteModifie } from './dates';
import { useMaintenant } from './useMaintenant';

const { t } = i18n;
/** Heure du téléphone. */
const le = (annee: number, mois: number, jour: number, heure = 12, minute = 0, seconde = 0) =>
  new Date(annee, mois - 1, jour, heure, minute, seconde);
const modifie = (date: Date, maintenant: Date) => texteModifie(date.toISOString(), maintenant, t);

describe('date de modification', () => {
  const maintenant = le(2026, 12, 25, 21, 30);
  it.each([
    ['le jour même', le(2026, 12, 25, 21, 4), "Modifié aujourd'hui à 21:04"],
    ['à minuit pile', le(2026, 12, 25, 0, 0), "Modifié aujourd'hui à 00:00"],
    ['une minute avant minuit', le(2026, 12, 24, 23, 59), 'Modifié hier'],
    ['hier, à la première minute', le(2026, 12, 24, 0, 0), 'Modifié hier'],
    ['avant-hier', le(2026, 12, 23, 23, 59), 'Modifié le 23\u00A0déc.'],
    ['une autre année', le(2025, 12, 20), 'Modifié le 20\u00A0déc. 2025'],
  ])('%s', (_, date, attendu) => expect(modifie(date, maintenant)).toBe(attendu));

  it('hier, au changement de mois et d’année', () => {
    expect(modifie(le(2026, 12, 31, 23), le(2027, 1, 1, 0, 5))).toBe('Modifié hier');
  });
});

it('nom provisoire : le premier numéro libre', () => {
  const jour = le(2026, 12, 25);
  expect(nomProvisoire([], jour, t)).toBe('Build du 25 déc.');
  expect(nomProvisoire(['Build du 25 déc.'], jour, t)).toBe('Build du 25 déc. (2)');
  expect(nomProvisoire(['Build du 25 déc. (2)', 'Build du 25 déc.'], jour, t)).toBe('Build du 25 déc. (3)');
  expect(nomProvisoire(['Build du 25 déc. (2)'], jour, t)).toBe('Build du 25 déc.');
});

describe('écran laissé ouvert', () => {
  beforeEach(() => jest.useFakeTimers({ now: le(2026, 12, 25, 23, 59, 58) }));
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('passe au jour suivant à minuit, puis encore le lendemain', async () => {
    const { result } = await renderHook(useMaintenant);
    expect(result.current.getDate()).toBe(25);
    await act(async () => jest.advanceTimersByTime(2000));
    expect(result.current).toEqual(le(2026, 12, 26, 0));
    await act(async () => jest.advanceTimersByTime(24 * 3600 * 1000));
    expect(result.current).toEqual(le(2026, 12, 27, 0));
  });

  it('se met à jour au retour dans l’appli', async () => {
    let changer: (etat: 'active' | 'background') => void = () => {};
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, ecoute) => {
      changer = ecoute as typeof changer;
      return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
    });
    const { result } = await renderHook(useMaintenant);
    jest.setSystemTime(le(2026, 12, 28, 8));
    await act(async () => changer('background'));
    expect(result.current.getDate()).toBe(25);
    await act(async () => changer('active'));
    expect(result.current.getDate()).toBe(28);
  });
});
