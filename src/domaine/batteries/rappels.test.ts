import type { EtatBatterie } from '../modele/batterie';
import {
  HEURE_RAPPEL_STOCKAGE,
  JOURS_AVANT_RAPPEL_STOCKAGE,
  JOURS_RAPPELS_PLANIFIES,
} from '../parametres';
import { fuseauDuTelephone, MS_PAR_JOUR, type Fuseau } from './fuseau';
import { joursAvantRappelValides, planifierRappelsStockage, type BatterieARappeler } from './rappels';

/** Fuseau nommé, pour tester les changements d'heure quel que soit le réglage de la machine. */
function fuseauNomme(timeZone: string): Fuseau {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const horloge = (instant_ms: number) => {
    const p = Object.fromEntries(
      format.formatToParts(instant_ms).map(({ type, value }) => [type, Number(value)]),
    ) as Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>;
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  };
  return {
    versLocal(instant_ms) {
      const h = horloge(instant_ms);
      const jour = Math.floor(h / MS_PAR_JOUR);
      return { jour, heure_ms: h - jour * MS_PAR_JOUR };
    },
    versInstant({ jour, heure_ms }) {
      const h = jour * MS_PAR_JOUR + heure_ms;
      const avec = (repere: number) => h - (horloge(repere) - repere);
      const avant = avec(h - MS_PAR_JOUR);
      const apres = avec(h + MS_PAR_JOUR);
      return horloge(avant) !== h && horloge(apres) === h ? apres : avant;
    },
  };
}

const PARIS = fuseauNomme('Europe/Paris');

function batterie(
  id: string,
  chargee_depuis: string | null,
  etat: EtatBatterie = 'bonne',
): BatterieARappeler {
  return { id, etat, chargee_depuis };
}

function planifier(
  batteries: BatterieARappeler[],
  maintenant: string,
  joursAvantRappel: number | null = null,
  fuseau = PARIS,
) {
  return planifierRappelsStockage({
    batteries,
    maintenant: new Date(maintenant),
    joursAvantRappel,
    fuseau,
  });
}

describe('paramètres des rappels', () => {
  it('2 jours par défaut (D12), 7 jours planifiés au plus, créneau de 18 h', () => {
    expect(JOURS_AVANT_RAPPEL_STOCKAGE).toBe(2);
    expect(JOURS_RAPPELS_PLANIFIES).toBe(7);
    expect(HEURE_RAPPEL_STOCKAGE).toBe(18);
  });

  it.each([
    [null, 2],
    [1, 1],
    [30, 30],
    [0, 2],
    [31, 2],
    [-1, 2],
    [1.5, 2],
    [NaN, 2],
  ])('réglage %s → %s jours', (reglage, attendu) => {
    expect(joursAvantRappelValides(reglage)).toBe(attendu);
  });
});

describe('planifierRappelsStockage : cas nominal', () => {
  it('prévoit 7 rappels quotidiens à 18 h à partir de X jours', () => {
    const rappels = planifier([batterie('a', '2026-12-21T09:00:00Z')], '2026-12-21T09:00:00Z');
    expect(rappels.map((r) => [r.moment, r.valeurs.jours])).toEqual([
      ['2026-12-23T17:00:00.000Z', 2],
      ['2026-12-24T17:00:00.000Z', 3],
      ['2026-12-25T17:00:00.000Z', 4],
      ['2026-12-26T17:00:00.000Z', 5],
      ['2026-12-27T17:00:00.000Z', 6],
      ['2026-12-28T17:00:00.000Z', 7],
      ['2026-12-29T17:00:00.000Z', 8],
    ]);
    expect(rappels[0]).toMatchObject({
      cleTitre: 'bat.stockage.notif.titre',
      cleCorps: 'bat.stockage.notif.une',
      valeurs: { n: 1, jours: 2 },
      batterieIds: ['a'],
    });
  });

  it('groupe les batteries par jour et ajoute les nouvelles échéances aux relances', () => {
    const rappels = planifier(
      [
        batterie('a', '2026-12-21T09:00:00Z'),
        batterie('b', '2026-12-21T11:00:00Z'),
        batterie('c', '2026-12-22T09:00:00Z'),
      ],
      '2026-12-22T10:00:00Z',
    );
    expect(rappels[0]).toMatchObject({
      cleCorps: 'bat.stockage.notif.plusieurs',
      valeurs: { n: 2, jours: 2 },
      batterieIds: ['a', 'b'],
    });
    // a et b : 3 jours, c : 2 jours ; « depuis 2 jours » est vrai pour les trois.
    expect(rappels[1]).toMatchObject({ valeurs: { n: 3, jours: 2 }, batterieIds: ['a', 'b', 'c'] });
    expect(rappels).toHaveLength(7);
  });

  it.each([
    [1, '2026-12-22T17:00:00.000Z', 1],
    [3, '2026-12-24T17:00:00.000Z', 3],
    [30, '2027-01-20T17:00:00.000Z', 30],
  ])('délai réglé à %s jour(s) : premier rappel le %s', (delai, moment, jours) => {
    const rappels = planifier([batterie('a', '2026-12-21T09:00:00Z')], '2026-12-21T09:00:00Z', delai);
    expect(rappels[0]).toMatchObject({ moment, valeurs: { jours } });
    expect(rappels).toHaveLength(7);
  });
});

describe('planifierRappelsStockage : batteries concernées', () => {
  it.each<[string, BatterieARappeler[], string[]]>([
    ['aucune batterie', [], []],
    ['non chargée', [batterie('a', null)], []],
    ['retirée', [batterie('a', '2026-12-21T09:00:00Z', 'retiree')], []],
    ['date illisible', [batterie('a', 'hier')], []],
    ['à surveiller', [batterie('a', '2026-12-21T09:00:00Z', 'a_surveiller')], ['a']],
    ['gonflée : rappel gardé', [batterie('a', '2026-12-21T09:00:00Z', 'gonflee')], ['a']],
    [
      'mélange',
      [
        batterie('a', '2026-12-21T09:00:00Z'),
        batterie('b', null),
        batterie('c', '2026-12-21T09:00:00Z', 'retiree'),
      ],
      ['a'],
    ],
  ])('%s', (_cas, batteries, ids) => {
    const rappels = planifier(batteries, '2026-12-21T10:00:00Z');
    expect(rappels).toHaveLength(ids.length === 0 ? 0 : 7);
    expect(rappels[0]?.batterieIds ?? []).toEqual(ids);
  });
});

describe('planifierRappelsStockage : heure du rappel et échéance passée', () => {
  // Heure de Paris en hiver = UTC + 1 ; le créneau de 18 h est à 17:00 UTC.
  it.each([
    ['chargée à 18 h pile : 18 h', '2026-12-21T17:00:00Z', '2026-12-21T18:00:00Z', '2026-12-23T17:00:00.000Z', 2],
    ['chargée à 20 h 30 : pas avant 20 h 30', '2026-12-21T19:30:00Z', '2026-12-21T20:00:00Z', '2026-12-23T19:30:00.000Z', 2],
    ['chargée à 0 h 30, jour local et non UTC', '2026-12-20T23:30:00Z', '2026-12-21T08:00:00Z', '2026-12-23T17:00:00.000Z', 2],
    ['échue, juste avant 18 h : aujourd’hui', '2026-12-10T09:00:00Z', '2026-12-21T16:59:59.999Z', '2026-12-21T17:00:00.000Z', 11],
    ['échue, 18 h pile : demain', '2026-12-10T09:00:00Z', '2026-12-21T17:00:00Z', '2026-12-22T17:00:00.000Z', 12],
    ['échue, après 18 h : demain', '2026-12-10T09:00:00Z', '2026-12-21T21:00:00Z', '2026-12-22T17:00:00.000Z', 12],
    ['chargée « dans le futur » (horloge corrigée)', '2026-12-25T09:00:00Z', '2026-12-21T09:00:00Z', '2026-12-27T17:00:00.000Z', 2],
  ])('%s', (_cas, chargee, maintenant, moment, jours) => {
    const rappels = planifier([batterie('a', chargee)], maintenant);
    expect(rappels[0]).toMatchObject({ moment, valeurs: { jours } });
    expect(rappels).toHaveLength(7);
    expect(rappels.every((r) => Date.parse(r.moment) > Date.parse(maintenant))).toBe(true);
  });

  it('un seul rappel le jour où une échéance du soir rejoint une relance', () => {
    const rappels = planifier(
      [batterie('a', '2026-12-20T09:00:00Z'), batterie('b', '2026-12-21T19:30:00Z')],
      '2026-12-23T08:00:00Z',
    );
    expect(rappels[0]).toMatchObject({ moment: '2026-12-23T19:30:00.000Z', batterieIds: ['a', 'b'] });
    expect(rappels[1]?.moment).toBe('2026-12-24T17:00:00.000Z');
  });
});

describe('planifierRappelsStockage : fuseau et changement d’heure', () => {
  it.each([
    // Passage à l'heure d'été le 28 mars 2027, à l'heure d'hiver le 31 octobre 2027 (Paris).
    ['heure d’été, créneau de 18 h', '2027-03-26T09:00:00Z', ['2027-03-28T16:00:00.000Z', '2027-03-29T16:00:00.000Z']],
    ['heure d’été, échéance à 20 h 30', '2027-03-26T19:30:00Z', ['2027-03-28T18:30:00.000Z', '2027-03-29T16:00:00.000Z']],
    ['heure d’hiver, créneau de 18 h', '2027-10-29T09:00:00Z', ['2027-10-31T17:00:00.000Z', '2027-11-01T17:00:00.000Z']],
    ['heure d’hiver, échéance à 20 h 30', '2027-10-29T18:30:00Z', ['2027-10-31T19:30:00.000Z', '2027-11-01T17:00:00.000Z']],
    ['heure sautée (2 h 30)', '2027-03-26T01:30:00Z', ['2027-03-28T16:00:00.000Z', '2027-03-29T16:00:00.000Z']],
  ])('%s', (_cas, chargee, moments) => {
    const rappels = planifier([batterie('a', chargee)], chargee);
    expect(rappels.slice(0, 2).map((r) => r.moment)).toEqual(moments);
    expect(rappels.map((r) => r.valeurs.jours)).toEqual([2, 3, 4, 5, 6, 7, 8]);
  });

  it.each([
    ['Europe/Paris', '2026-12-23T17:00:00.000Z'],
    ['America/Los_Angeles', '2026-12-23T02:00:00.000Z'],
    ['Pacific/Auckland', '2026-12-23T05:00:00.000Z'],
    ['Asia/Kolkata', '2026-12-23T12:30:00.000Z'],
  ])('créneau de 18 h à l’heure locale : %s', (zone, moment) => {
    // 21 décembre 2 h UTC = encore le 20 au soir (18 h) à Los Angeles.
    const rappels = planifier(
      [batterie('a', '2026-12-21T02:00:00Z')],
      '2026-12-21T02:00:00Z',
      null,
      fuseauNomme(zone),
    );
    expect(rappels[0]).toMatchObject({ moment, valeurs: { jours: 2 } });
  });
});

describe('fuseauDuTelephone', () => {
  it('décompose et recompose un instant à l’heure locale de la machine', () => {
    const date = new Date(2026, 11, 25, 20, 30, 15, 250);
    const local = fuseauDuTelephone.versLocal(date.getTime());
    expect(local).toEqual({
      jour: Date.UTC(2026, 11, 25) / MS_PAR_JOUR,
      heure_ms: ((20 * 60 + 30) * 60 + 15) * 1000 + 250,
    });
    expect(fuseauDuTelephone.versInstant(local)).toBe(date.getTime());
  });

  it('garde l’heure affichée chaque jour de l’année, changements d’heure compris', () => {
    const premier = Date.UTC(2027, 0, 1) / MS_PAR_JOUR;
    for (let i = 0; i < 365; i += 1) {
      const instant = fuseauDuTelephone.versInstant({ jour: premier + i, heure_ms: 18 * 3_600_000 });
      expect(instant).toBe(new Date(2027, 0, 1 + i, 18).getTime());
    }
  });
});
