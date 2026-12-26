/**
 * Revue du 032 : rappels de batteries et rappel de sauvegarde sur le même téléphone, avec des refus, des silences et des
 * réponses en retard tirés au hasard. Chaque sorte est comparée à elle-même **sans l'autre** : mêmes écritures, aux mêmes
 * instants. La sauvegarde est aussi cachée puis rendue visible en cours de route. Puis la suite des rappels réellement affichés, pour des ouvertures au hasard pendant un an.
 */
import type { Fuseau } from '@/domaine/batteries/fuseau';
import type { Depots } from '@/donnees/depots';
import * as fonctions from '@/fonctions';
import { DELAI_REPONSE_MS } from '@/rappels/attente';
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';
import { creerRappelSauvegarde, PREFIXE_RAPPEL_SAUVEGARDE } from '@/rappels/sauvegarde';

import { fuseauFrance } from '../jeux/fuseaux';

const JOUR_MS = 24 * 3_600_000;
const DEPART_MS = Date.parse('2026-10-20T07:00:00Z');
const PREFIXES = { batteries: PREFIXE_RAPPEL_BATTERIE, sauvegarde: PREFIXE_RAPPEL_SAUVEGARDE };
type Sorte = keyof typeof PREFIXES;
type Posee = Omit<NotificationAPlanifier, 'batteries'> & { batteries?: readonly string[] };

/** Suite reproductible : le numéro de l'essai suffit à le rejouer. */
function creerHasard(graine: number) {
  let a = graine * 7919 + 17;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

beforeEach(() => jest.useFakeTimers({ doNotFake: ['setImmediate'], now: DEPART_MS }));
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});
const laisserFaire = async () => {
  for (let n = 0; n < 8; n += 1) await new Promise((suite) => setImmediate(suite));
};

function creerMonde(graine: number, fuseau: Fuseau = fuseauFrance) {
  const poses = new Map<string, Posee>();
  const batteries = new Map<string, { id: string; etat: string; chargee_depuis: string | null }>();
  const reglages = new Map<string, string>();
  const journal: Record<Sorte, string[]> = { batteries: [], sauvegarde: [] };
  const etat = { pannes: true, creations: [new Date(DEPART_MS - 3 * JOUR_MS).toISOString()] };
  let retards: (() => void)[] = [];

  /** Les pannes d'une sorte ne dépendent que d'elle : l'autre n'y change rien. */
  const telephone = (sorte: Sorte) => {
    const hasard = creerHasard(graine * 2 + (sorte === 'batteries' ? 0 : 1));
    const operer = async <T>(op: string, faire: () => T): Promise<T> => {
      const tirage = etat.pannes ? hasard() : 1;
      journal[sorte].push(`${Date.now()} ${op} ${tirage < 0.12 ? 'en panne' : ''}`);
      await Promise.resolve();
      if (tirage < 0.04) throw new Error(op);
      if (tirage < 0.07) return new Promise<T>(() => {});
      if (tirage < 0.12) return new Promise<T>((finir) => retards.push(() => finir(faire())));
      return faire();
    };
    const depots = {
      batteries: { lister: () => operer('batteries', () => ({ lignes: [...batteries.values()].map((b) => ({ ...b })), illisibles: [] })) },
      reglages: { lire: (cle: string) => operer(cle, () => reglages.get(cle) ?? null) },
      sauvegarde: { datesDeCreation: () => operer('creations', () => [...etat.creations]) },
    } as unknown as Depots;
    const planificateur: Planificateur<Posee> = {
      estAutorise: () => operer('autorisation', () => true),
      lister: () => operer('lister', () => [...poses.values()].map(({ id, batteries: b }) => ({ id, batteries: b ? [...b] : null }))),
      annuler: (id) => operer(`annuler ${id}`, () => void poses.delete(id)),
      planifier: (n) => operer(`planifier ${n.id} ${n.moment.toISOString()} ${n.corps} ${n.batteries?.join()}`, () => void poses.set(n.id, n)),
    };
    return { ouvrirDonnees: () => operer('ouvrir', () => depots), planificateur, maintenant: () => new Date(), fuseau };
  };
  const lancer = {
    batteries: creerReplanification(telephone('batteries')),
    sauvegarde: creerRappelSauvegarde(telephone('sauvegarde')),
  };
  return {
    poses, batteries, reglages, journal, etat, lancer,
    aboutir: () => { const finis = retards; retards = []; finis.forEach((finir) => finir()); },
    de: (sorte: Sorte) => [...poses.values()].filter(({ id }) => id.startsWith(PREFIXES[sorte])).sort((a, b) => (a.id < b.id ? -1 : 1)),
    afficher: () => {
      const echus = [...poses.values()].filter(({ moment }) => +moment <= Date.now());
      echus.forEach(({ id }) => poses.delete(id));
      return echus;
    },
  };
}

/** Une vie de l'appli ; `sortes` : celles dont les rappels sont tenus à jour. */
async function vivre(graine: number, sortes: readonly Sorte[]) {
  const hasard = creerHasard(graine + 100_000);
  const monde = creerMonde(graine);
  let visible = true;
  jest.spyOn(fonctions, 'estVisible').mockImplementation((fonction) => fonction !== 'sauvegarde' || visible);
  jest.setSystemTime(DEPART_MS);
  for (let tour = 0; tour < 14; tour += 1) {
    const [geste, qui, combien, duree] = [hasard(), hasard(), hasard(), hasard()];
    if (geste < 0.4) {
      const id = `b${Math.floor(qui * 40)}`;
      const etats = ['bonne', 'gonflee', 'retiree'];
      monde.batteries.set(id, { id, etat: etats[Math.floor(combien * 3)], chargee_depuis: qui < 0.9 ? new Date().toISOString() : null });
    } else if (geste < 0.6) monde.reglages.set('derniere_sauvegarde', new Date(Date.now() - combien * 50 * JOUR_MS).toISOString());
    else if (geste < 0.8) monde.reglages.set('rappel_sauvegarde', combien < 0.4 ? 'jamais' : 'mensuel');
    else if (geste < 0.9) visible = !visible;
    const appels: Sorte[] = qui < 0.5 ? ['batteries', 'sauvegarde'] : ['sauvegarde', 'batteries'];
    for (const sorte of appels) if (sortes.includes(sorte)) void monde.lancer[sorte]().catch(() => {});
    await laisserFaire();
    // Assez pour que certaines mises à jour soient encore en attente au tour suivant.
    const attente_ms = duree < 0.5 ? DELAI_REPONSE_MS / 2 : DELAI_REPONSE_MS + 1;
    jest.advanceTimersByTime(attente_ms);
    await laisserFaire();
    if (combien < 0.4) monde.aboutir();
    await laisserFaire();
    if (duree > 0.7) {
      jest.setSystemTime(Date.now() + Math.floor(duree * 9 * JOUR_MS));
      if (qui < 0.8) monde.afficher();
    }
  }
  monde.etat.pannes = false;
  for (let n = 0; n < 6; n += 1) {
    monde.aboutir();
    jest.advanceTimersByTime(DELAI_REPONSE_MS + 1);
    await laisserFaire();
  }
  monde.afficher();
  for (const sorte of sortes) await monde.lancer[sorte]();
  return { ...monde, visible };
}

const GRAINES = Array.from({ length: Number(process.env.QA_ESSAIS ?? 60) }, (_, n) => n);

it('refus, silences et retards au hasard : chaque sorte écrit ce qu’elle écrirait seule, aux mêmes instants', async () => {
  let pannes = 0;
  const cachees = new Set<boolean>();
  for (const graine of GRAINES) {
    const ensemble = await vivre(graine, ['batteries', 'sauvegarde']);
    for (const sorte of ['batteries', 'sauvegarde'] as const) {
      const seule = await vivre(graine, [sorte]);
      expect({ graine, journal: ensemble.journal[sorte] }).toEqual({ graine, journal: seule.journal[sorte] });
      expect({ graine, poses: ensemble.de(sorte) }).toEqual({ graine, poses: seule.de(sorte) });
      pannes += seule.journal[sorte].filter((ligne) => ligne.endsWith('en panne')).length;
    }
    // Téléphone de nouveau en état : tout est en ordre, et sous la limite.
    expect(ensemble.poses.size).toBeLessThanOrEqual(26);
    expect(ensemble.de('sauvegarde')).toHaveLength(ensemble.visible && ensemble.reglages.get('rappel_sauvegarde') !== 'jamais' ? 12 : 0);
    cachees.add(!ensemble.visible);
  }
  expect(pannes).toBeGreaterThan(GRAINES.length);
  expect(cachees.size).toBe(2);
}, 120_000);

it('200 batteries, bonnes et gonflées : 26 rappels au plus', async () => {
  const monde = creerMonde(1);
  monde.etat.pannes = false;
  for (let n = 0; n < 200; n += 1)
    monde.batteries.set(`b${n}`, { id: `b${n}`, etat: n % 2 ? 'bonne' : 'gonflee', chargee_depuis: new Date(DEPART_MS - n * 3_600_000).toISOString() });
  await Promise.all([monde.lancer.batteries(), monde.lancer.sauvegarde()]);
  expect(monde.poses.size).toBe(26);
});

it('ouvertures au hasard pendant un an, affichage parfois en retard : jamais deux rappels à moins de 30 jours', async () => {
  for (const graine of GRAINES) {
    const hasard = creerHasard(graine + 500_000);
    const monde = creerMonde(graine);
    monde.etat.pannes = false;
    monde.reglages.set('derniere_sauvegarde', new Date(DEPART_MS - Math.floor(hasard() * 60) * JOUR_MS).toISOString());
    jest.setSystemTime(DEPART_MS);
    await monde.lancer.sauvegarde();
    const affiches: string[] = [];
    // Avant la fin du jeu de fuseaux, en octobre 2027.
    while (Date.now() < DEPART_MS + 350 * JOUR_MS) {
      jest.setSystemTime(Date.now() + Math.floor(hasard() ** 3 * 45 * JOUR_MS) + 60_000);
      if (hasard() < 0.9) affiches.push(...monde.afficher().map(({ id }) => id.slice(-10)));
      await monde.lancer.sauvegarde();
      // Rien de plus que la suite, et les rappels que ce téléphone n'a pas encore affichés.
      expect(monde.de('sauvegarde').filter(({ moment }) => +moment > Date.now())).toHaveLength(12);
    }
    affiches.sort();
    expect(affiches.length).toBeGreaterThan(8);
    const ecarts = affiches.slice(1).map((jour, n) => (Date.parse(jour) - Date.parse(affiches[n])) / JOUR_MS);
    expect({ graine, min: Math.min(...ecarts), max: Math.max(...ecarts) }).toEqual({ graine, min: 30, max: 30 });
  }
}, 60_000);
