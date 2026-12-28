import type { EtatBatterie } from '../modele/batterie';
import {
  HEURE_LIMITE_RAPPEL_STOCKAGE,
  HEURE_RAPPEL_STOCKAGE,
  JOURS_AVANT_RAPPEL_STOCKAGE,
  JOURS_RAPPELS_PLANIFIES,
} from '../parametres';
import { fuseauDuTelephone, MS_PAR_JOUR, type Fuseau } from './fuseau';
import { joursAvantRappelValides, lireDelaiRappel, planifierRappels, type BatterieARappeler } from './rappels';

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
  return planifierRappels({
    batteries,
    maintenant: new Date(maintenant),
    joursAvantRappel,
    fuseau,
  });
}

describe('paramètres des rappels', () => {
  it('2 jours par défaut (D12), 7 jours planifiés au plus, créneau de 18 h à 21 h', () => {
    expect(JOURS_AVANT_RAPPEL_STOCKAGE).toBe(2);
    expect(JOURS_RAPPELS_PLANIFIES).toBe(7);
    expect(HEURE_RAPPEL_STOCKAGE).toBe(18);
    expect(HEURE_LIMITE_RAPPEL_STOCKAGE).toBe(21);
  });

  it.each([
    [null, 2],
    [1, 1],
    [7, 7],
    [0, 2],
    [8, 2],
    [-1, 2],
    [1.5, 2],
    [NaN, 2],
  ])('réglage %s → %s jours', (reglage, attendu) => {
    expect(joursAvantRappelValides(reglage)).toBe(attendu);
  });
});

describe('planifierRappels : cas nominal', () => {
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
    [7, '2026-12-28T17:00:00.000Z', 7],
  ])('délai réglé à %s jour(s) : premier rappel le %s', (delai, moment, jours) => {
    const rappels = planifier([batterie('a', '2026-12-21T09:00:00Z')], '2026-12-21T09:00:00Z', delai);
    expect(rappels[0]).toMatchObject({ moment, valeurs: { jours } });
    expect(rappels).toHaveLength(7);
  });
});

describe('planifierRappels : batteries concernées', () => {
  it.each<[string, BatterieARappeler[], string[]]>([
    ['aucune batterie', [], []],
    ['non chargée', [batterie('a', null)], []],
    ['retirée', [batterie('a', '2026-12-21T09:00:00Z', 'retiree')], []],
    ['date illisible', [batterie('a', 'hier')], ['a']],
    ['date illisible, retirée', [batterie('a', 'hier', 'retiree')], []],
    ['date très future, retirée', [batterie('a', '2030-01-01T09:00:00Z', 'retiree')], []],
    ['à surveiller', [batterie('a', '2026-12-21T09:00:00Z', 'a_surveiller')], ['a']],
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

describe('planifierRappels : batterie gonflée', () => {
  const LUNDI = '2026-12-21T09:00:00Z';

  it('gonflée seule : un rappel dédié, répété chaque jour dès le soir même (BUG-040), aucun rappel de stockage', () => {
    const rappels = planifier([batterie('g', LUNDI, 'gonflee')], LUNDI);
    expect(rappels.map((r) => r.type)).toEqual(['gonflee']);
    expect(rappels[0]).toMatchObject({
      moment: '2026-12-21T17:00:00.000Z',
      heureQuotidienne: 18,
      cleTitre: 'bat.gonflee.notif.titre',
      cleCorps: 'bat.gonflee.notif.une',
      batterieIds: ['g'],
    });
  });

  it('une bonne et deux gonflées : deux notifications séparées, chacune avec son nombre', () => {
    const rappels = planifier(
      [batterie('a', LUNDI), batterie('g', LUNDI, 'gonflee'), batterie('h', LUNDI, 'gonflee')],
      LUNDI,
    );
    expect(rappels).toHaveLength(8);
    expect(rappels.slice(0, 2)).toMatchObject([
      { type: 'gonflee', cleCorps: 'bat.gonflee.notif.plusieurs', valeurs: { n: 2 }, batterieIds: ['g', 'h'] },
      { type: 'stockage', cleCorps: 'bat.stockage.notif.une', valeurs: { n: 1 }, batterieIds: ['a'] },
    ]);
    expect(rappels.slice(1).every((r) => r.type === 'stockage')).toBe(true);
  });

  it('rend les deux types mêlés dans l’ordre des moments', () => {
    const rappels = planifier(
      [batterie('a', '2026-12-23T09:00:00Z'), batterie('g', LUNDI, 'gonflee')],
      '2026-12-23T10:00:00Z',
    );
    const moments = rappels.map((r) => r.moment);
    expect(moments).toEqual([...moments].sort());
    expect(rappels[0]?.type).toBe('gonflee');
  });
});

describe('planifierRappels : textes au singulier', () => {
  it.each([
    [1, 'bat.stockage.notif.une_un_jour', 'bat.stockage.notif.une'],
    [2, 'bat.stockage.notif.plusieurs_un_jour', 'bat.stockage.notif.plusieurs'],
  ])('%s batterie(s), délai de 1 jour', (n, premier, relance) => {
    const batteries = Array.from({ length: n }, (_, i) => batterie(`${i}`, '2026-12-21T09:00:00Z'));
    const rappels = planifier(batteries, '2026-12-21T09:00:00Z', 1);
    expect(rappels.slice(0, 2).map((r) => [r.valeurs.jours, r.cleCorps])).toEqual([
      [1, premier],
      [2, relance],
    ]);
  });
});

describe('planifierRappels : heure du rappel et échéance passée', () => {
  // Heure de Paris en hiver = UTC + 1 ; le créneau de 18 h est à 17:00 UTC.
  it.each([
    ['chargée à 18 h pile : 18 h', '2026-12-21T17:00:00Z', '2026-12-21T18:00:00Z', '2026-12-23T17:00:00.000Z', 2],
    ['chargée à 20 h 30 : pas avant 20 h 30', '2026-12-21T19:30:00Z', '2026-12-21T20:00:00Z', '2026-12-23T19:30:00.000Z', 2],
    ['chargée à 21 h pile : 21 h', '2026-12-21T20:00:00Z', '2026-12-21T20:00:00Z', '2026-12-23T20:00:00.000Z', 2],
    ['chargée juste après 21 h : un jour de plus, à 18 h', '2026-12-21T20:00:01Z', '2026-12-21T21:00:00Z', '2026-12-24T17:00:00.000Z', 3],
    ['chargée lundi 23 h 50 : jeudi 18 h', '2026-12-21T22:50:00Z', '2026-12-21T23:00:00Z', '2026-12-24T17:00:00.000Z', 3],
    ['chargée à 0 h 30, jour local et non UTC', '2026-12-20T23:30:00Z', '2026-12-21T08:00:00Z', '2026-12-23T17:00:00.000Z', 2],
    ['échue, juste avant 18 h : aujourd’hui', '2026-12-10T09:00:00Z', '2026-12-21T16:59:59.999Z', '2026-12-21T17:00:00.000Z', 11],
    ['échue, 18 h pile : demain', '2026-12-10T09:00:00Z', '2026-12-21T17:00:00Z', '2026-12-22T17:00:00.000Z', 12],
    ['échue, après 18 h : demain', '2026-12-10T09:00:00Z', '2026-12-21T21:00:00Z', '2026-12-22T17:00:00.000Z', 12],
    ['chargée 10 min dans le futur : calcul normal, rien avant l’échéance', '2026-12-21T09:10:00Z', '2026-12-21T09:00:00Z', '2026-12-23T17:00:00.000Z', 2],
    ['chargée 24 h pile dans le futur : calcul normal', '2026-12-22T09:00:00Z', '2026-12-21T09:00:00Z', '2026-12-24T17:00:00.000Z', 2],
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

describe('planifierRappels : date de charge non fiable (ticket 037)', () => {
  const MAINTENANT = '2026-12-21T09:00:00Z';

  it.each([
    ['illisible', 'hier'],
    ['vide', ''],
    ['24 h et 1 ms dans le futur', '2026-12-22T09:00:00.001Z'],
    ['en 2030', '2030-01-01T09:00:00Z'],
  ])('%s : rappel le jour même à 18 h, puis chaque jour, sans durée', (_cas, chargee) => {
    const rappels = planifier([batterie('a', chargee)], MAINTENANT);
    expect(rappels.map((r) => r.moment)).toEqual(
      Array.from({ length: 7 }, (_, i) => `2026-12-${21 + i}T17:00:00.000Z`),
    );
    for (const rappel of rappels) {
      expect(rappel).toMatchObject({
        type: 'stockage',
        cleCorps: 'bat.stockage.notif.une_sans_date',
        valeurs: { n: 1, jours: null },
      });
    }
  });

  it.each([
    ['2026-12-21T16:59:59.999Z', '2026-12-21T17:00:00.000Z'],
    ['2026-12-21T17:00:00Z', '2026-12-22T17:00:00.000Z'],
    ['2026-12-21T22:00:00Z', '2026-12-22T17:00:00.000Z'],
  ])('ouverture à %s : premier rappel à %s', (maintenant, moment) => {
    expect(planifier([batterie('a', 'hier')], maintenant, 7)[0]?.moment).toBe(moment);
  });

  it('appli ouverte chaque jour jusqu’à ce que la date redevienne plausible : au plus 4 jours entre deux rappels', () => {
    const HEURE = 3_600_000;
    const debut = Date.parse(MAINTENANT);
    let ecartMax = 0;
    for (let avance_h = 0; avance_h <= 96; avance_h += 1) {
      const chargee = new Date(debut + avance_h * HEURE).toISOString();
      let dernier = 0;
      for (let jour = 0; jour < 12; jour += 1) {
        // Rappel émis seulement s'il tombe avant l'ouverture suivante, qui replanifie tout.
        const ouverture = debut + jour * MS_PAR_JOUR;
        const [premier] = planifier([batterie('a', chargee)], new Date(ouverture).toISOString());
        if (Date.parse(premier!.moment) < ouverture + MS_PAR_JOUR) {
          ecartMax = Math.max(ecartMax, jour - dernier);
          dernier = jour;
        }
      }
      expect(dernier).toBe(11);
    }
    expect(ecartMax).toBe(4);
  });

  it('mêlée à une batterie bien datée : texte sans durée dès le premier rappel commun', () => {
    const rappels = planifier([batterie('a', '2026-12-21T19:30:00Z'), batterie('x', 'hier')], '2026-12-21T19:45:00Z');
    expect(rappels.slice(0, 3)).toMatchObject([
      { moment: '2026-12-22T17:00:00.000Z', cleCorps: 'bat.stockage.notif.une_sans_date', batterieIds: ['x'] },
      {
        moment: '2026-12-23T19:30:00.000Z',
        cleCorps: 'bat.stockage.notif.plusieurs_sans_date',
        valeurs: { n: 2, jours: null },
        batterieIds: ['a', 'x'],
      },
      { moment: '2026-12-24T17:00:00.000Z', cleCorps: 'bat.stockage.notif.plusieurs_sans_date' },
    ]);
  });

  it('gonflée : même échéance, avec ses textes actuels et sans toucher au rappel de stockage', () => {
    const rappels = planifier([batterie('g', '2030-01-01T09:00:00Z', 'gonflee'), batterie('a', MAINTENANT)], MAINTENANT);
    expect(rappels[0]).toMatchObject({
      type: 'gonflee',
      moment: '2026-12-21T17:00:00.000Z',
      cleCorps: 'bat.gonflee.notif.une',
    });
    expect(rappels.find((r) => r.type === 'stockage')).toMatchObject({
      moment: '2026-12-23T17:00:00.000Z',
      cleCorps: 'bat.stockage.notif.une',
      valeurs: { n: 1, jours: 2 },
    });
  });
});

describe('planifierRappels : durée trop longue pour être crédible (BUG-005)', () => {
  const MAINTENANT = '2026-12-21T09:00:00Z';
  const RAPPEL = '2026-12-21T17:00:00.000Z';

  it.each([
    ['60 jours', '2026-10-22T09:00:00Z', 'bat.stockage.notif.une', 60],
    ['61 jours', '2026-10-21T09:00:00Z', 'bat.stockage.notif.une_sans_date', null],
    ['2 546 jours', '2020-01-01T09:00:00Z', 'bat.stockage.notif.une_sans_date', null],
  ])('%s : rappel le jour même, « %s » → %s', (_cas, chargee, cleCorps, jours) => {
    const rappels = planifier([batterie('a', chargee)], MAINTENANT);
    expect(rappels).toHaveLength(7);
    expect(rappels[0]).toMatchObject({ moment: RAPPEL, cleCorps, valeurs: { n: 1, jours } });
  });

  it('une batterie à 3 jours avec une à 2 546 jours : pluriel sans durée', () => {
    const rappels = planifier(
      [batterie('a', '2026-12-18T09:00:00Z'), batterie('b', '2020-01-01T09:00:00Z')],
      MAINTENANT,
    );
    expect(rappels[0]).toMatchObject({
      moment: RAPPEL,
      cleCorps: 'bat.stockage.notif.plusieurs_sans_date',
      valeurs: { n: 2, jours: null },
      batterieIds: ['a', 'b'],
    });
  });

  it('la durée disparaît dans la suite des relances dès le 61e jour, sans décaler les rappels', () => {
    const rappels = planifier([batterie('a', '2026-10-23T09:00:00Z')], MAINTENANT);
    expect(rappels.map((r) => r.valeurs.jours)).toEqual([59, 60, null, null, null, null, null]);
    expect(rappels.map((r) => r.moment)).toEqual(
      Array.from({ length: 7 }, (_, i) => `2026-12-${21 + i}T17:00:00.000Z`),
    );
  });

  // Jours du calendrier, et non tranches de 24 h : il manque ou il reste une heure entre les deux dates.
  it.each([
    ['heure d’été, 60 jours', '2027-01-28T17:00:00Z', '2027-03-29T09:00:00Z', '2027-03-29T16:00:00.000Z', 60],
    ['heure d’été, 61 jours', '2027-01-28T17:00:00Z', '2027-03-30T09:00:00Z', '2027-03-30T16:00:00.000Z', null],
    ['heure d’hiver, 60 jours', '2027-09-01T16:00:00Z', '2027-10-31T09:00:00Z', '2027-10-31T17:00:00.000Z', 60],
    ['heure d’hiver, 61 jours', '2027-09-01T16:00:00Z', '2027-11-01T09:00:00Z', '2027-11-01T17:00:00.000Z', null],
  ])('changement d’heure : %s', (_cas, chargee, maintenant, moment, jours) => {
    expect(planifier([batterie('a', chargee)], maintenant)[0]).toMatchObject({ moment, valeurs: { jours } });
  });

  it.each([
    [1, 'bat.gonflee.notif.une'],
    [2, 'bat.gonflee.notif.plusieurs'],
  ])('%s gonflée(s) : textes et échéance inchangés', (n, cleCorps) => {
    const gonflees = Array.from({ length: n }, (_, i) => batterie(`${i}`, '2020-01-01T09:00:00Z', 'gonflee'));
    expect(planifier(gonflees, MAINTENANT)[0]).toMatchObject({ type: 'gonflee', moment: RAPPEL, cleCorps });
  });
});

describe('planifierRappels : fuseau et changement d’heure', () => {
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

describe('planifierRappels : limites de date et de fuseau (revue + QA)', () => {
  it.each([
    [1, '2026-12-21T20:00:00Z', '2026-12-22T20:00:00.000Z', 1],
    [1, '2026-12-21T20:00:01Z', '2026-12-23T17:00:00.000Z', 2],
    [7, '2026-12-21T20:00:00Z', '2026-12-28T20:00:00.000Z', 7],
    [7, '2026-12-21T20:00:01Z', '2026-12-29T17:00:00.000Z', 8],
    // Minuit pile et la seconde d'avant : deux jours différents.
    [2, '2026-12-21T22:59:59Z', '2026-12-24T17:00:00.000Z', 3],
    [2, '2026-12-21T23:00:00Z', '2026-12-24T17:00:00.000Z', 2],
    // 21 h locale la veille du changement d'heure, puis juste après.
    [1, '2027-03-27T20:00:00Z', '2027-03-28T19:00:00.000Z', 1],
    [1, '2027-03-27T20:00:01Z', '2027-03-29T16:00:00.000Z', 2],
    [1, '2027-10-30T19:00:00Z', '2027-10-31T20:00:00.000Z', 1],
    [1, '2027-10-30T19:00:01Z', '2027-11-01T17:00:00.000Z', 2],
  ])('délai %s j, chargée à %s → %s, « %s jour(s) »', (delai, chargee, moment, jours) => {
    expect(planifier([batterie('a', chargee)], chargee, delai)[0]).toMatchObject({
      moment,
      valeurs: { jours },
    });
  });

  it.each([
    'Europe/Paris',
    'America/Los_Angeles',
    'Asia/Kathmandu',
    'Pacific/Kiritimati',
    'Pacific/Pago_Pago',
    'Pacific/Chatham',
    'Australia/Lord_Howe',
  ])('règles respectées pour des parcs tirés au hasard : %s', (zone) => {
    const fuseau = fuseauNomme(zone);
    const ETATS: EtatBatterie[] = ['bonne', 'a_surveiller', 'gonflee', 'retiree'];
    let graine = 12345;
    const hasard = (max: number) => {
      graine = (graine * 48271) % 2147483647;
      return graine % max;
    };

    for (let essai = 0; essai < 150; essai += 1) {
      const maintenant = Date.UTC(2027, hasard(12), 1 + hasard(28), hasard(24), hasard(60));
      const delai = 1 + hasard(7);
      const parc = Array.from({ length: 1 + hasard(5) }, (_, i) =>
        batterie(
          `${i}`,
          hasard(4) === 0 ? null : new Date(maintenant - hasard(12 * 24 * 60) * 60_000).toISOString(),
          ETATS[hasard(4)],
        ),
      );
      const rappels = planifier(parc, new Date(maintenant).toISOString(), delai, fuseau);

      for (const type of ['stockage', 'gonflee'] as const) {
        const concernees = parc.filter(
          (b) =>
            b.chargee_depuis !== null &&
            (type === 'gonflee' ? b.etat === 'gonflee' : ['bonne', 'a_surveiller'].includes(b.etat)),
        );
        const duType = rappels.filter((r) => r.type === type);
        if (type === 'gonflee') {
          // Une seule, répétée : au prochain 18 h, toutes les gonflées, sans délai (BUG-040).
          expect(duType).toHaveLength(concernees.length === 0 ? 0 : 1);
          for (const rappel of duType) {
            const attente_ms = Date.parse(rappel.moment) - maintenant;
            expect(attente_ms).toBeGreaterThan(0);
            // 25 h : jour du passage à l'heure d'hiver.
            expect(attente_ms).toBeLessThanOrEqual(25 * 3_600_000);
            expect(fuseau.versLocal(Date.parse(rappel.moment)).heure_ms).toBe(18 * 3_600_000);
            expect(rappel.heureQuotidienne).toBe(18);
            expect(rappel.batterieIds).toEqual(concernees.map((b) => b.id));
            expect(rappel.valeurs).toEqual({ n: concernees.length, jours: null });
          }
          continue;
        }
        expect(duType).toHaveLength(concernees.length === 0 ? 0 : 7);

        const jours = duType.map((r) => fuseau.versLocal(Date.parse(r.moment)).jour);
        jours.forEach((jour, i) => expect(jour).toBe((jours[0] ?? 0) + i));

        for (const rappel of duType) {
          const local = fuseau.versLocal(Date.parse(rappel.moment));
          expect(Date.parse(rappel.moment)).toBeGreaterThan(maintenant);
          expect(local.heure_ms).toBeGreaterThanOrEqual(18 * 3_600_000);
          expect(local.heure_ms).toBeLessThanOrEqual(21 * 3_600_000);

          // Échue = au moins `delai` jours du calendrier, un de plus si chargée après 21 h.
          const durees = concernees.flatMap((b) => {
            const charge = fuseau.versLocal(Date.parse(b.chargee_depuis ?? ''));
            const duree = local.jour - charge.jour;
            const attendue = delai + (charge.heure_ms > 21 * 3_600_000 ? 1 : 0);
            return duree >= attendue ? [{ id: b.id, duree }] : [];
          });
          expect(rappel.batterieIds).toEqual(durees.map((d) => d.id));
          expect(rappel.valeurs).toEqual({
            n: durees.length,
            jours: Math.min(...durees.map((d) => d.duree)),
          });
        }
      }
    }
  });
});

describe('lireDelaiRappel', () => {
  it('jamais réglé : 2 jours, rien à signaler', () => {
    expect(lireDelaiRappel(null)).toEqual({ jours: JOURS_AVANT_RAPPEL_STOCKAGE, illisible: false });
  });
  it.each([1, 2, 7])('%i : gardé', (jours) => {
    expect(lireDelaiRappel(String(jours))).toEqual({ jours, illisible: false });
  });
  it.each(['abc', '', '0', '8', '30', '-1', '2,5', '2.5'])('« %s » : 2 jours, à signaler', (texte) => {
    expect(lireDelaiRappel(texte)).toEqual({ jours: JOURS_AVANT_RAPPEL_STOCKAGE, illisible: true });
  });
});

describe('planifierRappels : état inconnu (sécurité, ticket 035)', () => {
  it.each(['Gonflée', 'GONFLEE', '', 'neuve', null])('%j : aucun rappel, ni compté avec les autres', (etat) => {
    const inconnue = batterie('x', '2026-12-21T09:00:00Z', etat as EtatBatterie);
    expect(planifier([inconnue], '2026-12-21T09:00:00Z')).toEqual([]);

    const saine = batterie('a', '2026-12-21T09:00:00Z');
    const rappels = planifier([inconnue, saine], '2026-12-21T09:00:00Z');
    expect(rappels).toEqual(planifier([saine], '2026-12-21T09:00:00Z'));
  });
});

describe('planifierRappels : gonflée encore chargée (BUG-040)', () => {
  const CHARGE = '2026-12-21T09:00:00Z';
  const gonflee = (id = 'g', chargee: string | null = CHARGE) => batterie(id, chargee, 'gonflee');

  // Paris en hiver : 18 h = 17:00 UTC.
  describe.each([null, 1, 7])('délai réglé à %s jour(s), sans effet', (delai) => {
    it.each([
      ['17 h 59', '2026-12-21T16:59:00Z', '2026-12-21T17:00:00.000Z'],
      ['1 ms avant 18 h', '2026-12-21T16:59:59.999Z', '2026-12-21T17:00:00.000Z'],
      ['18 h pile', '2026-12-21T17:00:00Z', '2026-12-22T17:00:00.000Z'],
      ['18 h 01', '2026-12-21T17:01:00Z', '2026-12-22T17:00:00.000Z'],
      ['23 h 30', '2026-12-21T22:30:00Z', '2026-12-22T17:00:00.000Z'],
      ['0 h 30 locale, encore la veille en UTC', '2026-12-21T23:30:00Z', '2026-12-22T17:00:00.000Z'],
    ])('à %s', (_cas, maintenant, moment) => {
      expect(planifier([gonflee()], maintenant, delai)).toEqual([
        {
          type: 'gonflee',
          moment,
          heureQuotidienne: 18,
          cleTitre: 'bat.gonflee.notif.titre',
          cleCorps: 'bat.gonflee.notif.une',
          valeurs: { n: 1, jours: null },
          batterieIds: ['g'],
        },
      ]);
    });
  });

  it.each(['hier', '', '2030-01-01T09:00:00Z', '2020-01-01T09:00:00Z', '2026-12-21T20:30:00Z'])('date de charge « %s » : même rappel', (chargee) => {
    const attendu = planifier([gonflee()], CHARGE);
    expect(attendu[0].moment).toBe('2026-12-21T17:00:00.000Z');
    expect(planifier([gonflee('g', chargee)], CHARGE)).toEqual(attendu);
  });

  it('plusieurs gonflées : une seule notification pour toutes, quelle que soit leur date ; les non chargées n’y sont pas', () => {
    const rappels = planifier([gonflee('g'), gonflee('h', '2026-12-20T19:30:00Z'), gonflee('i', 'hier'), gonflee('j', null)], CHARGE);
    expect(rappels).toMatchObject([{ cleCorps: 'bat.gonflee.notif.plusieurs', valeurs: { n: 3 }, batterieIds: ['g', 'h', 'i'] }]);
  });

  it('gonflée non chargée : aucun rappel', () => {
    expect(planifier([gonflee('g', null)], CHARGE)).toEqual([]);
  });

  it.each([
    ['veille de l’heure d’été, 18 h 01', '2027-03-27T17:01:00Z', '2027-03-28T16:00:00.000Z'],
    ['jour de l’heure d’été', '2027-03-28T10:00:00Z', '2027-03-28T16:00:00.000Z'],
    ['veille de l’heure d’hiver, 18 h 01', '2027-10-30T16:01:00Z', '2027-10-31T17:00:00.000Z'],
    ['jour de l’heure d’hiver', '2027-10-31T10:00:00Z', '2027-10-31T17:00:00.000Z'],
  ])('%s : 18 h affichées', (_cas, maintenant, moment) => {
    expect(planifier([gonflee()], maintenant)[0].moment).toBe(moment);
  });

  it('rappels de stockage identiques avec ou sans gonflée, sans répétition', () => {
    const bonnes = [batterie('a', CHARGE), batterie('b', '2026-12-21T19:30:00Z'), batterie('c', 'hier')];
    for (const delai of [null, 1, 7]) {
      const seules = planifier(bonnes, CHARGE, delai);
      expect(planifier([...bonnes, gonflee()], CHARGE, delai).filter((r) => r.type === 'stockage')).toEqual(seules);
      expect(seules.every((r) => r.heureQuotidienne === null)).toBe(true);
    }
  });
});
