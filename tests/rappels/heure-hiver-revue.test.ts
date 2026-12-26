/** @jest-environment node */
/** Revue du 027b : passage à l'heure d'hiver et heure du téléphone changée, sans doublon ni trou. */
import { MS_PAR_HEURE, MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import type { NotificationAPlanifier } from '@/rappels/planificateur';
import { creerReplanification } from '@/rappels/replanification';

import { creerDepotsDeTest } from '../baseSqlJs';

/** France : UTC+2, puis UTC+1 le 25 octobre 2026 à 1 h UTC. */
const HIVER = Date.parse('2026-10-25T01:00:00Z');
const decalage = (ms: number) => (ms < HIVER ? 2 : 1) * MS_PAR_HEURE;
const france: Fuseau = {
  versLocal(ms) {
    const local = ms + decalage(ms);
    const jour = Math.floor(local / MS_PAR_JOUR);
    return { jour, heure_ms: local - jour * MS_PAR_JOUR };
  },
  versInstant({ jour, heure_ms }) {
    const local = jour * MS_PAR_JOUR + heure_ms;
    return local - decalage(local - decalage(local));
  },
};
/** Dimanche 25 à 18 h : 17 h UTC, et non plus 16 h. */
const ATTENDUS = [
  '10-24T16:00', '10-25T17:00', '10-26T17:00', '10-27T17:00', '10-28T17:00', '10-29T17:00', '10-30T17:00',
];

async function preparer() {
  const { depots } = await creerDepotsDeTest();
  const poses = new Map<string, NotificationAPlanifier>();
  const horloge = { maintenant: '2026-10-22T10:00:00Z' };
  const replanifier = creerReplanification({
    ouvrirDonnees: async () => depots,
    planificateur: {
      estAutorise: async () => true,
      lister: async () => [...poses.values()].map(({ id, batteries }) => ({ id, batteries })),
      annuler: async (id) => void poses.delete(id),
      planifier: async (rappel) => void poses.set(rappel.id, rappel),
    },
    maintenant: () => new Date(horloge.maintenant),
    fuseau: france,
  });
  const { id } = await depots.batteries.creer({ code: 'ABCDEFGH', numero: 'B-01', s: 6, capacite_mah: 1300 });
  await depots.batteries.marquerChargee(id, horloge.maintenant);
  const ouvrir = async (maintenant: string) => {
    horloge.maintenant = maintenant;
    await replanifier();
    return [...poses.values()].map(({ moment }) => moment.toISOString().slice(5, 16)).sort();
  };
  return { ouvrir, textes: () => [...poses.values()].sort((a, b) => +a.moment - +b.moment).map(({ corps }) => corps) };
}

it('passage à l’heure d’hiver : toujours 18 h affichées, une seule fois par jour, durées justes', async () => {
  const { ouvrir, textes } = await preparer();
  expect(await ouvrir('2026-10-22T10:00:00Z')).toEqual(ATTENDUS);
  expect(textes().map((texte) => /depuis\s(\d+)\sjours/.exec(texte)?.[1])).toEqual(['2', '3', '4', '5', '6', '7', '8']);
  // Rouverte dans l'heure qui se répète, puis après.
  for (const instant of ['2026-10-25T00:30:00Z', '2026-10-25T01:30:00Z']) {
    const heures = await ouvrir(instant);
    expect(heures.slice(0, 6)).toEqual(ATTENDUS.slice(1));
    expect(new Set(heures.map((h) => h.slice(0, 5))).size).toBe(7);
  }
});

it('heure du téléphone avancée d’un mois, puis corrigée : les rappels d’origine, sans doublon', async () => {
  const { ouvrir } = await preparer();
  await ouvrir('2026-10-22T10:00:00Z');
  expect((await ouvrir('2026-11-22T10:00:00Z')).every((h) => h.startsWith('11-2'))).toBe(true);
  expect(await ouvrir('2026-10-22T10:05:00Z')).toEqual(ATTENDUS);
});
