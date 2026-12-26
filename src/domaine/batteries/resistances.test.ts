import { type Fuseau, MS_PAR_HEURE, MS_PAR_JOUR } from './fuseau';
import { dateDeMesure, pointsDeCourbe, sommeElements } from './resistances';

/** UTC + 2 h, toute l'année. */
const FUSEAU: Fuseau = {
  versLocal: (instant) => {
    const local = instant + 2 * MS_PAR_HEURE;
    return { jour: Math.floor(local / MS_PAR_JOUR), heure_ms: ((local % MS_PAR_JOUR) + MS_PAR_JOUR) % MS_PAR_JOUR };
  },
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms - 2 * MS_PAR_HEURE,
};
const jourDe = (date: string) => Date.parse(date) / MS_PAR_JOUR;
const MAINTENANT = Date.parse('2026-12-20T16:30:00.000Z');

describe('somme des éléments', () => {
  it.each([
    [[3.8, 3.7, 3.9, 3.8, 4.1, 3.8], 23.1],
    [[2.1, 2, 2.2, 2.1, 2.1, 2.1], 12.6],
    [[0.1, 0.2], 0.3],
    [[3.84, 3.81], 7.7],
    [[1.05, 1.1], 2.2],
    [[0.01, 0.02], 0],
  ])('%j : %d', (valeurs, total) => expect(sommeElements(valeurs)).toBe(total));
});

describe('date d’une mesure', () => {
  const dater = (jour: string, dates: string[] = []) => dateDeMesure(jourDe(jour), dates, MAINTENANT, FUSEAU);

  it('aujourd’hui : maintenant ; un autre jour : midi, heure du téléphone', () => {
    expect(dater('2026-12-20')).toBe('2026-12-20T16:30:00.000Z');
    expect(dater('2026-12-19')).toBe('2026-12-19T10:00:00.000Z');
  });

  it('la dernière saisie du jour passe devant les autres', () => {
    expect(dater('2026-12-19', ['2026-12-19T18:00:00.000Z', '2026-12-20T09:00:00.000Z'])).toBe('2026-12-19T18:00:00.001Z');
    expect(dater('2026-12-19', ['2026-12-19T08:00:00.000Z'])).toBe('2026-12-19T10:00:00.000Z');
    expect(dater('2026-12-19', ['2026-12-19T10:00:00.000Z'])).toBe('2026-12-19T10:00:00.001Z');
  });

  it('ne déborde jamais sur le lendemain', () => {
    expect(dater('2026-12-19', ['2026-12-19T21:59:59.999Z'])).toBe('2026-12-19T21:59:59.999Z');
  });
});

describe('courbe', () => {
  const tracer = (...mesures: [string, number][]) =>
    pointsDeCourbe(mesures.map(([jour, valeur_totale_mohm]) => ({ date: `${jour}T10:00:00.000Z`, valeur_totale_mohm })), FUSEAU);

  it('part de zéro, et place les mesures selon leurs dates', () => {
    expect(tracer(['2026-01-11', 20], ['2026-01-03', 15], ['2026-01-01', 10])).toEqual([
      { x: 0, y: 0.5 },
      { x: 0.2, y: 0.75 },
      { x: 1, y: 1 },
    ]);
  });

  it('un petit écart reste petit', () => {
    const [ancienne, , recente] = tracer(['2026-03-01', 20.2], ['2026-02-01', 20.1], ['2026-01-01', 20]);
    expect(recente.y - ancienne.y).toBeLessThan(0.02);
  });

  it.each([
    ['2 mesures', ['2026-01-02', '2026-01-01'], 0],
    ['3 le même jour', ['2026-01-01', '2026-01-01', '2026-01-01'], 0],
    ['3 dont 2 le même jour', ['2026-01-02', '2026-01-01', '2026-01-01'], 3],
    ['une quatrième un autre jour', ['2026-01-02', '2026-01-01', '2026-01-01', '2026-01-01'], 4],
  ])('%s', (_, jours, points) => {
    const trace = tracer(...jours.map((jour): [string, number] => [jour, 10]));
    expect(trace).toHaveLength(points);
    expect(trace.every(({ x }) => x >= 0 && x <= 1)).toBe(true);
  });
});
