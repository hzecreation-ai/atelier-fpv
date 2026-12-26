/** Rappel de sauvegarde, de la base (sql.js) au téléphone simulé, à côté des rappels de batteries (ticket 032). */
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import * as fonctions from '@/fonctions';
import { DELAI_REPONSE_MS } from '@/rappels/attente';
import { creerReplanification, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';
import { creerRappelSauvegarde, PREFIXE_RAPPEL_SAUVEGARDE } from '@/rappels/sauvegarde';

import { creerDepotsDeTest } from '../baseSqlJs';
import { fuseauFrance } from '../jeux/fuseaux';
import { enEspacesSimples } from '../jeux/textes';

type Posee = Omit<NotificationAPlanifier, 'batteries'> & { batteries?: readonly string[] };
const SAUVEGARDE = '2026-12-03T20:15:00.000Z';
/** Limite de l'iPhone, toutes notifications de l'appli comprises. */
const LIMITE_IPHONE = 64;

async function preparer({ derniere = SAUVEGARDE as string | null } = {}) {
  const { base, depots } = await creerDepotsDeTest();
  await depots.quads.creer({ nom: 'Q' });
  if (derniere) await depots.reglages.ecrire('derniere_sauvegarde', derniere);
  const poses = new Map<string, Posee>();
  const etat = { maintenant: '2026-12-05T10:00:00Z', autorise: true, ecritures: 0, refuse: false, autorisationEnPanne: false };
  const pause = () => new Promise<void>((suite) => setImmediate(suite));
  const planificateur: Planificateur<Posee> = {
    async estAutorise() {
      if (etat.autorisationEnPanne) throw new Error('autorisation');
      return etat.autorise;
    },
    async lister() {
      await pause();
      return [...poses.values()].map(({ id, batteries }) => ({ id, batteries: batteries ?? null }));
    },
    async annuler(id) {
      etat.ecritures += 1;
      await pause();
      poses.delete(id);
    },
    async planifier(notification) {
      etat.ecritures += 1;
      await pause();
      if (etat.refuse) throw new Error('refus');
      poses.set(notification.id, notification);
    },
  };
  const dependances = {
    ouvrirDonnees: async () => depots,
    planificateur,
    maintenant: () => new Date(etat.maintenant),
    fuseau: fuseauFrance,
  };
  const des = (prefixe: string) =>
    [...poses.values()].filter(({ id }) => id.startsWith(prefixe)).sort((a, b) => +a.moment - +b.moment);
  return {
    base, depots, poses, etat, planificateur, dependances,
    /** Le téléphone affiche les rappels échus : ils ne sont plus en attente. */
    afficher: () => poses.forEach(({ id, moment }) => moment <= new Date(etat.maintenant) && poses.delete(id)),
    sauvegarde: creerRappelSauvegarde(dependances),
    batteries: creerReplanification(dependances),
    siens: () => des(PREFIXE_RAPPEL_SAUVEGARDE),
    dates: () => des(PREFIXE_RAPPEL_SAUVEGARDE).map(({ moment }) => moment.toISOString().slice(0, 13)),
    desBatteries: () => structuredClone(des(PREFIXE_RAPPEL_BATTERIE)),
  };
}

it('planifié à 18 h, avec les textes de la fiche, sans liste de batteries', async () => {
  const { sauvegarde, siens, dates } = await preparer();
  await sauvegarde();
  expect(dates().slice(0, 2)).toEqual(['2027-01-02T17', '2027-02-01T17']);
  const [{ titre, corps, ...reste }] = siens();
  expect(titre).toBe('Pense à ta sauvegarde');
  expect(enEspacesSimples(corps)).toBe('Ta dernière sauvegarde date du 3 décembre 2026. Fais-en une nouvelle pour garder ce que tu as noté depuis.');
  expect(Object.keys(reste).sort()).toEqual(['id', 'moment']);
});

it('sans date sûre : compté depuis la donnée la plus ancienne, archivée ou non, et le dit', async () => {
  const { sauvegarde, siens, dates, depots, base } = await preparer({ derniere: '2999-01-01T12:00:00.000Z' });
  await depots.builds.creer({ nom: 'B' });
  const { id } = await depots.piecesPerso.creer({ categorie: 'chassis', nom: 'C', poids_g: 1, caracteristiques: {} });
  await depots.piecesPerso.archiver(id);
  await depots.batteries.creer({ code: 'ABCDEFGH', numero: 'B-01', s: 6, capacite_mah: 1300 });
  const tables = ['quad', 'build', 'batterie', 'piece_perso'];
  for (const table of tables) await base.executer(`UPDATE ${table} SET cree_le = '2026-12-01T10:00:00Z'`, []);
  for (const [n, table] of tables.entries()) {
    const jour = 25 - n;
    await base.executer(`UPDATE ${table} SET cree_le = ?`, [`2026-11-${jour}T10:00:00Z`]);
    await sauvegarde();
    expect(dates()[0]).toBe(`2026-12-${jour}T17`);
  }
  expect(enEspacesSimples(siens()[0].corps)).toBe('Aucune sauvegarde notée sur ce téléphone. Fais-en une et garde-la ailleurs : tu pourrais perdre ou casser ton téléphone.');
});

it('nouvelle sauvegarde : tous les rappels repartent de sa date ; la même, rouverte : rien ne bouge', async () => {
  const { sauvegarde, dates, depots, etat, poses, afficher } = await preparer();
  await sauvegarde();
  etat.maintenant = '2027-01-05T10:00:00Z';
  afficher();
  await sauvegarde();
  // Aucune relance avant le mois suivant.
  expect(dates()[0]).toBe('2027-02-01T17');
  const avant = [...poses.keys()].sort();
  await sauvegarde();
  expect([...poses.keys()].sort()).toEqual(avant);
  await depots.reglages.ecrire('derniere_sauvegarde', '2027-01-05T09:00:00.000Z');
  await sauvegarde();
  expect(dates().slice(0, 2)).toEqual(['2027-02-04T17', '2027-03-06T17']);
  expect(dates()).toHaveLength(12);
});

it('rappel échu que le téléphone n’a pas encore affiché : gardé ; celui d’une autre sauvegarde : retiré', async () => {
  const { sauvegarde, dates, depots, etat } = await preparer();
  await sauvegarde();
  etat.maintenant = '2027-01-02T17:00:30Z';
  await sauvegarde();
  expect(dates().slice(0, 2)).toEqual(['2027-01-02T17', '2027-02-01T17']);
  await depots.reglages.ecrire('derniere_sauvegarde', '2027-01-02T17:00:20.000Z');
  await sauvegarde();
  expect(dates()[0]).toBe('2027-02-01T17');
  expect(dates()).toHaveLength(12);
});

it('« Jamais », ou plus rien à sauvegarder : tout est retiré, même un rappel échu', async () => {
  const { sauvegarde, dates, depots, etat, base } = await preparer();
  await sauvegarde();
  etat.maintenant = '2027-01-02T17:00:30Z';
  await depots.reglages.ecrire('rappel_sauvegarde', 'jamais');
  await sauvegarde();
  expect(dates()).toEqual([]);
  await depots.reglages.ecrire('rappel_sauvegarde', 'mensuel');
  await sauvegarde();
  expect(dates()[0]).toBe('2027-01-03T17');
  await base.executer('DELETE FROM quad', []);
  await sauvegarde();
  expect(dates()).toEqual([]);
});

it('identifiant abîmé sous ce préfixe : retiré', async () => {
  const { sauvegarde, dates, poses, siens } = await preparer();
  for (const id of ['', 'x', '1:pas-une-date', '1:2027-13-45']) {
    const complet = `${PREFIXE_RAPPEL_SAUVEGARDE}${id}`;
    poses.set(complet, { id: complet, titre: '', corps: '', moment: new Date(0) });
  }
  await sauvegarde();
  expect(dates()).toHaveLength(12);
  expect(siens().every(({ corps }) => corps !== '')).toBe(true);
});

describe('à côté des rappels de batteries', () => {
  it('aucun ne touche l’autre, et le tout reste sous la limite du téléphone', async () => {
    const { sauvegarde, batteries, siens, desBatteries, depots, poses, etat } = await preparer();
    for (const [n, gonflee] of [false, true].entries()) {
      const { id } = await depots.batteries.creer({ code: `ABCDEFG${n}`, numero: `B-0${n}`, s: 6, capacite_mah: 1300 });
      await depots.batteries.marquerChargee(id, '2026-12-05T09:00:00.000Z');
      if (gonflee) await depots.batteries.changerEtat(id, 'gonflee');
    }
    await batteries();
    const desBatteriesAvant = desBatteries();
    expect(desBatteriesAvant).toHaveLength(14);
    expect(desBatteriesAvant.every(({ batteries: liste }) => liste?.length === 1)).toBe(true);
    await sauvegarde();
    expect(desBatteries()).toEqual(desBatteriesAvant);
    expect(poses.size).toBeLessThanOrEqual(LIMITE_IPHONE);
    await depots.reglages.ecrire('rappel_sauvegarde', 'jamais');
    await sauvegarde();
    expect(desBatteries()).toEqual(desBatteriesAvant);
    await depots.reglages.ecrire('rappel_sauvegarde', 'mensuel');
    await sauvegarde();
    const siensAvant = structuredClone(siens());
    etat.maintenant = '2026-12-07T10:00:00Z';
    for (const { id } of (await depots.batteries.lister()).lignes) await depots.batteries.changerEtat(id, 'retiree');
    await batteries();
    expect(desBatteries()).not.toEqual(desBatteriesAvant);
    expect(siens()).toEqual(siensAvant);
  });

  it('les deux en même temps : le même résultat que l’un après l’autre', async () => {
    const { sauvegarde, batteries, siens, desBatteries, depots } = await preparer();
    const { id } = await depots.batteries.creer({ code: 'ABCDEFGH', numero: 'B-01', s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id, '2026-12-05T09:00:00.000Z');
    await Promise.all([sauvegarde(), batteries(), sauvegarde(), batteries()]);
    expect(siens()).toHaveLength(12);
    expect(desBatteries()).toHaveLength(7);
  });
});

describe('téléphone ou base qui refuse', () => {
  it('notifications coupées : planifié quand même, et sans erreur si le téléphone refuse', async () => {
    const { sauvegarde, dates, etat } = await preparer();
    etat.autorise = false;
    await sauvegarde();
    expect(dates()).toHaveLength(12);
    etat.refuse = true;
    await expect(sauvegarde()).resolves.toBeUndefined();
  });

  it('refus alors que c’est autorisé, ou non vérifié : dit, après avoir tout essayé', async () => {
    const { sauvegarde, etat } = await preparer();
    etat.refuse = true;
    await expect(sauvegarde()).rejects.toThrow('refus');
    expect(etat.ecritures).toBe(12);
    etat.autorisationEnPanne = true;
    await expect(sauvegarde()).rejects.toThrow('refus');
    etat.refuse = false;
    await expect(sauvegarde()).resolves.toBeUndefined();
  });

  it('base illisible : les rappels en place sont gardés', async () => {
    const { sauvegarde, dependances, dates, etat } = await preparer();
    await sauvegarde();
    etat.ecritures = 0;
    await expect(creerRappelSauvegarde({ ...dependances, ouvrirDonnees: async () => Promise.reject(new Error('base')) })()).rejects.toThrow('base');
    expect(etat.ecritures).toBe(0);
    expect(dates()).toHaveLength(12);
  });

  it('téléphone muet : abandonné après le délai, puis remis en ordre par l’appel suivant', async () => {
    const { dependances, planificateur, dates, etat } = await preparer();
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
      let repondre = () => {};
      let muet = true;
      const sauvegarde = creerRappelSauvegarde({
        ...dependances,
        planificateur: {
          ...planificateur,
          planifier: (n) => (muet ? new Promise<void>((fin) => (repondre = () => void planificateur.planifier(n).then(fin))) : planificateur.planifier(n)),
        },
      });
      const premiere = expect(sauvegarde()).rejects.toThrow('aucune réponse du téléphone');
      for (let n = 0; n < 20; n += 1) await new Promise((suite) => setImmediate(suite));
      jest.advanceTimersByTime(DELAI_REPONSE_MS);
      await premiere;
      // Un seul délai : les onze autres n'ont pas été tentés.
      expect(etat.ecritures).toBe(0);
      muet = false;
      await sauvegarde();
      const ecritures = etat.ecritures;
      repondre();
      for (let n = 0; n < 60; n += 1) await new Promise((suite) => setImmediate(suite));
      expect(etat.ecritures).toBeGreaterThan(ecritures + 1);
      expect(dates()).toHaveLength(12);
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('fonction cachée de nouveau (I1)', () => {
  const cacher = () => jest.spyOn(fonctions, 'estVisible').mockReturnValue(false);
  afterEach(() => jest.restoreAllMocks());

  it('retire les siens sans lire la base ni l’autorisation ; un refus n’arrête pas les autres', async () => {
    const { sauvegarde, dependances, planificateur, poses, siens } = await preparer();
    await sauvegarde();
    const autre = { id: `${PREFIXE_RAPPEL_BATTERIE}stockage:1`, titre: '', corps: '', moment: new Date(0) };
    poses.set(autre.id, autre);
    cacher();
    const [premier] = siens();
    const interdit = jest.fn(async () => Promise.reject(new Error('interdit')));
    const retirer = creerRappelSauvegarde({
      ...dependances,
      ouvrirDonnees: interdit,
      planificateur: {
        ...planificateur,
        estAutorise: interdit,
        planifier: interdit,
        annuler: (id) => (id === premier.id ? Promise.reject(new Error('refus')) : planificateur.annuler(id)),
      },
    });
    await expect(retirer()).rejects.toThrow('refus');
    expect(siens()).toEqual([premier]);
    expect(poses.get(autre.id)).toBe(autre);
    expect(interdit).not.toHaveBeenCalled();
    await sauvegarde();
    expect([...poses.keys()]).toEqual([autre.id]);
  });

  it('cachée pendant qu’une planification finit : la suivante retire tout', async () => {
    const { sauvegarde, siens } = await preparer();
    const premiere = sauvegarde();
    await new Promise((suite) => setImmediate(suite));
    cacher();
    await Promise.all([premiere, sauvegarde()]);
    expect(siens()).toEqual([]);
  });

  it('téléphone muet : un seul délai, puis tout est retiré à l’ouverture suivante', async () => {
    const { sauvegarde, dependances, planificateur, siens } = await preparer();
    await sauvegarde();
    cacher();
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    try {
      let muet = true;
      const annuler = jest.fn((id: string) => (muet ? new Promise<void>(() => {}) : planificateur.annuler(id)));
      const retirer = creerRappelSauvegarde({ ...dependances, planificateur: { ...planificateur, annuler } });
      const premiere = expect(retirer()).rejects.toThrow('aucune réponse du téléphone');
      for (let k = 0; k < 20; k += 1) await new Promise((suite) => setImmediate(suite));
      jest.advanceTimersByTime(DELAI_REPONSE_MS);
      await premiere;
      expect(annuler).toHaveBeenCalledTimes(1);
      muet = false;
      await retirer();
      expect(siens()).toEqual([]);
    } finally {
      jest.useRealTimers();
    }
  });
});
