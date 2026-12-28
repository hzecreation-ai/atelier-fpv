/** Rappels face aux pannes : arrêt en plein travail, refus du téléphone, fuseau, transaction (QA du 027a). */
import { MS_PAR_HEURE, MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, DELAI_REPONSE_MS, ErreurSansReponse, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';

import { creerDepotsDeTest } from '../baseSqlJs';

const AUTRE = 'rappel-sauvegarde:2026-02';

/** Fuseau à décalage variable : change d'un coup (voyage) ou selon l'instant (changement d'heure). */
const fuseau = (decalage_h: (instant_ms: number) => number): Fuseau => ({
  versLocal(ms) {
    const local = ms + decalage_h(ms) * MS_PAR_HEURE;
    const jour = Math.floor(local / MS_PAR_JOUR);
    return { jour, heure_ms: local - jour * MS_PAR_JOUR };
  },
  versInstant({ jour, heure_ms }) {
    const local = jour * MS_PAR_JOUR + heure_ms;
    return local - decalage_h(local - decalage_h(local) * MS_PAR_HEURE) * MS_PAR_HEURE;
  },
});

async function preparer(decalage_h: (ms: number) => number = () => 0) {
  const { depots } = await creerDepotsDeTest();
  const attente = new Map<string, NotificationAPlanifier | null>([[AUTRE, null]]);
  /** `agir` est appelé avant chaque écriture sur le téléphone : lever une erreur ou ne jamais répondre. */
  const reglages = { maintenant: new Date('2026-01-01T13:00:00Z'), decalage_h, agir: async () => {} };
  const planificateur: Planificateur = {
    estAutorise: async () => true,
    lister: async () => [...attente].map(([id, n]) => ({ id, batteries: n?.batteries ?? null })),
    async annuler(id) {
      await reglages.agir();
      attente.delete(id);
    },
    async planifier(notification) {
      await reglages.agir();
      attente.set(notification.id, notification);
    },
  };
  const zone = fuseau((ms) => reglages.decalage_h(ms));
  const replanifier = creerReplanification({
    ouvrirDonnees: async () => depots,
    planificateur,
    maintenant: () => reglages.maintenant,
    fuseau: zone,
  });
  let n = 0;
  const creer = () => {
    n++;
    return depots.batteries.creer({ code: `ABCDEFG${n}`, numero: `B-00${n}`, s: 6, capacite_mah: 1300 });
  };
  const poses = () => [...attente.values()].filter((r) => r !== null);
  return { depots, attente, reglages, zone, replanifier, creer, poses };
}

/** Laisse finir tout ce qui peut l'être ; ce qui ne répondra jamais est abandonné. */
const laisserFinir = () => new Promise((suite) => setTimeout(suite, 20));

describe('arrêt ou refus au milieu', () => {
  // Le délai maximal d'une écriture sans réponse ne doit pas survivre au test.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  // Rien n'a changé dans la base : l'appli est seulement ouverte, puis fermée aussitôt.
  it.each(Array.from({ length: 15 }, (_, k) => k))(
    'appli tuée après %i écritures sur le téléphone : les sept rappels déjà justes restent en place (027a, B1)',
    async (permises) => {
      const { depots, reglages, replanifier, creer, poses } = await preparer();
      await depots.batteries.marquerChargee((await creer()).id);
      await replanifier();
      expect(poses()).toHaveLength(7);
      let faites = 0;
      reglages.agir = () => (faites++ < permises ? Promise.resolve() : new Promise(() => {}));
      void replanifier();
      await jest.advanceTimersByTimeAsync(20);
      expect(poses()).toHaveLength(7);
    },
  );

  /** Rappels en place si l'appli est tuée après chaque nombre d'écritures, une fois `changer` appliqué. */
  async function etatsSiTuee(ecritures: number, changer: (p: Awaited<ReturnType<typeof preparer>>, id: string) => unknown) {
    const etats: string[][] = [];
    for (let permises = 0; permises <= ecritures; permises++) {
      const p = await preparer();
      const { id } = await p.creer();
      await p.depots.batteries.marquerChargee(id);
      await p.replanifier();
      await changer(p, id);
      let faites = 0;
      p.reglages.agir = () => (faites++ < permises ? Promise.resolve() : new Promise(() => {}));
      void p.replanifier();
      await jest.advanceTimersByTimeAsync(20);
      etats.push(p.poses().map((r) => r.id.slice(PREFIXE_RAPPEL_BATTERIE.length)));
    }
    return etats;
  }

  it('batterie devenue gonflée : jamais un ancien rappel de stockage à côté d’un rappel « gonflée »', async () => {
    const etats = await etatsSiTuee(14, ({ depots }, id) => depots.batteries.changerEtat(id, 'gonflee'));
    const melanges = etats.filter((ids) => ids.some((i) => i.startsWith('stockage')) && ids.some((i) => i.startsWith('gonflee')));
    expect(melanges).toEqual([]);
    // Sept annulations, puis le rappel quotidien (BUG-040).
    expect(etats[7]).toEqual([]);
    expect(etats[8]).toEqual(['gonflee:quotidien']);
    expect(etats[14]).toEqual(['gonflee:quotidien']);
  });

  it('délai allongé de 2 à 5 jours : au moins quatre rappels communs restent en place à tout instant', async () => {
    const etats = await etatsSiTuee(10, ({ depots }) => depots.reglages.ecrire('jours_rappel_stockage', '5'));
    expect(Math.min(...etats.map((ids) => ids.length))).toBe(4);
  });

  it('téléphone qui refuse toute nouvelle planification : les rappels déjà justes restent en place (027a, B1)', async () => {
    const { depots, attente, reglages, replanifier, creer, poses } = await preparer();
    await depots.batteries.marquerChargee((await creer()).id);
    await replanifier();
    const poser = attente.set.bind(attente);
    attente.set = () => {
      throw new Error('refus');
    };
    await expect(replanifier()).rejects.toThrow('refus');
    expect(poses()).toHaveLength(7);
    attente.set = poser;
    reglages.agir = async () => {};
  });
});

it('suites au hasard d’actions, d’ouvertures croisées et de refus : la dernière replanification réussie rend l’état exact', async () => {
  let graine = 27;
  const hasard = (n: number) => (graine = (graine * 48271) % 2147483647) % n;
  for (let suite = 0; suite < 40; suite++) {
    const { depots, attente, reglages, zone, replanifier, creer, poses } = await preparer();
    const ids = [(await creer()).id, (await creer()).id, (await creer()).id];
    reglages.agir = async () => {
      if (hasard(3) === 0) await new Promise<void>((fin) => setImmediate(fin));
      if (hasard(6) === 0) throw new Error('refus');
    };
    const lances: Promise<unknown>[] = [];
    for (let i = 0; i < 12; i++) {
      const id = ids[hasard(3)];
      const action = hasard(6);
      if (action === 0) await depots.batteries.marquerEnStockage(id);
      else if (action === 1) await depots.batteries.changerEtat(id, 'gonflee');
      else if (action === 2) await depots.batteries.changerEtat(id, 'retiree');
      else if (action === 3) await depots.reglages.ecrire('jours_rappel_stockage', String(1 + hasard(7)));
      else await depots.batteries.marquerChargee(id);
      reglages.maintenant = new Date(reglages.maintenant.getTime() + hasard(30) * MS_PAR_HEURE);
      lances.push(replanifier().catch(() => {}));
    }
    await Promise.all(lances);
    reglages.agir = async () => {};
    await replanifier();

    const attendus = planifierRappels({
      batteries: (await depots.batteries.lister()).lignes,
      maintenant: reglages.maintenant,
      joursAvantRappel: Number(await depots.reglages.lire('jours_rappel_stockage')) || null,
      fuseau: zone,
    });
    expect(poses().map(({ id }) => id).sort()).toEqual(
      attendus.map(({ type, moment }) => `${PREFIXE_RAPPEL_BATTERIE}${type}:${type === 'gonflee' ? 'quotidien' : moment}`).sort(),
    );
    expect(attente.has(AUTRE)).toBe(true);
  }
});

describe('heure du téléphone', () => {
  const heures = (rappels: NotificationAPlanifier[]) => rappels.map(({ moment }) => moment.toISOString().slice(5, 16));

  it('voyage : à l’ouverture suivante, 18 h du nouveau fuseau, et plus rien de l’ancien', async () => {
    const { depots, reglages, replanifier, creer, poses } = await preparer(() => 1);
    await depots.batteries.marquerChargee((await creer()).id);
    await replanifier();
    expect(heures(poses())[0]).toBe('01-03T17:00');
    reglages.decalage_h = () => -5;
    await replanifier();
    expect(poses()).toHaveLength(7);
    expect(heures(poses()).every((h) => h.endsWith('T23:00'))).toBe(true);
  });

  it('passage à l’heure d’été : toujours 18 h affichées', async () => {
    const ete = Date.parse('2026-01-05T01:00:00Z');
    const { depots, replanifier, creer, poses } = await preparer((ms) => (ms < ete ? 1 : 2));
    await depots.batteries.marquerChargee((await creer()).id);
    await replanifier();
    expect(heures(poses())).toEqual([
      '01-03T17:00', '01-04T17:00', '01-05T16:00', '01-06T16:00', '01-07T16:00', '01-08T16:00', '01-09T16:00',
    ]);
  });
});

it('lancée pendant une transaction sans être attendue : lit la base une fois la transaction finie, sans la bloquer', async () => {
  const { depots, replanifier, creer, poses } = await preparer();
  const { id } = await creer();
  let rappels: ReturnType<typeof replanifier> | undefined;
  await depots.enTransaction(async (tx) => {
    rappels = replanifier();
    await laisserFinir();
    await tx.batteries.marquerChargee(id);
  });
  expect((await rappels)?.planifies).toBe(7);
  expect(poses()).toHaveLength(7);
});

describe('réponse qui ne vient pas (027a, I1)', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const depasserLeDelai = () => jest.advanceTimersByTimeAsync(DELAI_REPONSE_MS);

  it('base muette : erreur après le délai, rappels en place gardés, appels suivants servis', async () => {
    const { depots, replanifier, creer, poses } = await preparer();
    await depots.batteries.marquerChargee((await creer()).id);
    await replanifier();
    jest.spyOn(depots.batteries, 'lister').mockReturnValueOnce(new Promise(() => {}));
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    expect(poses()).toHaveLength(7);
    expect((await replanifier()).planifies).toBe(7);
  });

  it('base qui répond après le délai : sa réponse périmée n’écrit rien', async () => {
    const { depots, replanifier, creer, poses } = await preparer();
    const { id } = await creer();
    await depots.batteries.marquerChargee(id);
    const perimee = await depots.batteries.lister();
    let repondre = () => {};
    jest
      .spyOn(depots.batteries, 'lister')
      .mockReturnValueOnce(new Promise((rendre) => (repondre = () => rendre(perimee))));
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    await depots.batteries.marquerEnStockage(id);
    await replanifier();
    repondre();
    await jest.advanceTimersByTimeAsync(0);
    expect(poses()).toEqual([]);
  });

  /** Bloque la prochaine écriture sur le téléphone, jusqu'à l'appel de la fonction rendue. */
  function bloquerUneEcriture(reglages: { agir: () => Promise<void> }) {
    let liberer = () => {};
    reglages.agir = () => {
      reglages.agir = async () => {};
      return new Promise((rendre) => (liberer = rendre));
    };
    return () => liberer();
  }

  it('planification qui aboutit en retard : le rappel périmé est retiré', async () => {
    const { depots, reglages, replanifier, creer, poses } = await preparer();
    const { id } = await creer();
    await depots.batteries.marquerChargee(id);
    const liberer = bloquerUneEcriture(reglages);
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    await depots.batteries.marquerEnStockage(id);
    await replanifier();
    liberer();
    await jest.advanceTimersByTimeAsync(100);
    expect(poses()).toEqual([]);
  });

  it('annulation qui aboutit en retard : le rappel redevenu juste est remis', async () => {
    const { depots, reglages, replanifier, creer, poses } = await preparer();
    await depots.batteries.marquerChargee((await creer()).id);
    await replanifier();
    await depots.reglages.ecrire('jours_rappel_stockage', '3');
    const liberer = bloquerUneEcriture(reglages);
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    await depots.reglages.ecrire('jours_rappel_stockage', '2');
    await replanifier();
    liberer();
    await jest.advanceTimersByTimeAsync(100);
    expect(poses()).toHaveLength(7);
    expect(poses().map(({ moment }) => moment.toISOString().slice(0, 10))).toContain('2026-01-03');
  });

  it('téléphone muet pour toute écriture : abandon à la première, sans attendre chaque rappel', async () => {
    const { depots, reglages, replanifier, creer } = await preparer();
    await depots.batteries.marquerChargee((await creer()).id);
    const ecrire = jest.fn(() => new Promise<void>(() => {}));
    reglages.agir = ecrire;
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    expect(ecrire).toHaveBeenCalledTimes(1);
  });

  it('écriture en retard sans autre replanification entre-temps : rien n’est relancé', async () => {
    const { depots, reglages, replanifier, creer } = await preparer();
    await depots.batteries.marquerChargee((await creer()).id);
    const liberer = bloquerUneEcriture(reglages);
    const muette = expect(replanifier()).rejects.toThrow(ErreurSansReponse);
    await depasserLeDelai();
    await muette;
    const lectures = jest.spyOn(depots.batteries, 'lister');
    liberer();
    await jest.advanceTimersByTimeAsync(100);
    expect(lectures).not.toHaveBeenCalled();
  });
});
