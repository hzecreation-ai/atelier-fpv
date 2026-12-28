/** BUG-040 : une gonflée encore « chargée » est rappelée chaque jour, sans fin, par une seule notification répétée. */
import { MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import { creerEcartees } from '@/rappels/ecartees';
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, DELAI_REPONSE_MS, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde } from '@/sauvegarde/import';

import { creerDepotsDeTest } from '../baseSqlJs';
import { importer } from '../jeux/sauvegardes';
import { enEspacesSimples } from '../jeux/textes';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};
const STOCKAGE = `${PREFIXE_RAPPEL_BATTERIE}stockage:`;
const GONFLEE = `${PREFIXE_RAPPEL_BATTERIE}gonflee:`;
const QUOTIDIEN = `${GONFLEE}quotidien`;
const AUTRE = 'rappel-sauvegarde:2026-02';
const une = /^1 batterie gonflée est encore notée chargée\./;
const deux = /^2 batteries gonflées sont encore notées chargées\./;

async function preparer() {
  const { depots } = await creerDepotsDeTest();
  const poses = new Map<string, NotificationAPlanifier>();
  poses.set(AUTRE, { id: AUTRE, titre: '', corps: '', moment: new Date(0), batteries: [] });
  const journal: string[] = [];
  const horloge = { maintenant: new Date('2026-01-01T13:00:00Z') };
  /** Appelé avant chaque écriture : lever une erreur, ou ne jamais répondre. */
  const telephone = { agir: async (_: string) => {} };
  const planificateur: Planificateur = {
    estAutorise: async () => true,
    lister: async () => [...poses.values()].map(({ id, batteries }) => ({ id, batteries })),
    async annuler(id) {
      await telephone.agir(`annuler ${id}`);
      journal.push(`annuler ${id}`);
      poses.delete(id);
    },
    async planifier(rappel) {
      await telephone.agir(`planifier ${rappel.id}`);
      journal.push(`planifier ${rappel.id}`);
      poses.set(rappel.id, rappel);
    },
  };
  const ecartees = creerEcartees();
  const replanifier = creerReplanification(
    { ouvrirDonnees: async () => depots, planificateur, maintenant: () => horloge.maintenant, fuseau: UTC },
    undefined,
    ecartees,
  );
  let n = 0;
  const creer = async (etat: EtatBatterie = 'bonne') => {
    n += 1;
    // Pas de « 1 » : un code n'en contient jamais, l'import écarterait la batterie.
    const { id } = await depots.batteries.creer({ code: `ABCDEFG${n + 1}`, numero: `B-0${n}`, s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id, '2026-01-01T12:00:00Z');
    if (etat !== 'bonne') await depots.batteries.changerEtat(id, etat);
    return id;
  };
  const de = (prefixe: string) => [...poses.values()].filter(({ id }) => id.startsWith(prefixe));
  /** Sept rappels datés, comme la version précédente les posait. */
  const poserAnciens = (batteries: string[]) => {
    for (let jour = 3; jour <= 9; jour += 1) {
      const moment = new Date(`2026-01-0${jour}T18:00:00.000Z`);
      const id = `${GONFLEE}${moment.toISOString()}`;
      poses.set(id, { id, titre: 'ancien', corps: 'ancien', moment, batteries });
    }
  };
  return { depots, poses, journal, horloge, telephone, ecartees, replanifier, creer, de, poserAnciens };
}

it('gonflée et chargée : une seule notification, chaque jour à 18 h, dès le prochain créneau', async () => {
  const { creer, replanifier, de } = await preparer();
  const id = await creer('gonflee');
  expect(await replanifier()).toEqual({ autorise: true, planifies: 1, illisibles: [] });
  expect(de(PREFIXE_RAPPEL_BATTERIE)).toMatchObject([
    { id: QUOTIDIEN, heureQuotidienne: 18, moment: new Date('2026-01-01T18:00:00Z'), titre: expect.stringMatching(/^Batterie gonflée/), batteries: [id] },
  ]);
  expect(enEspacesSimples(de(GONFLEE)[0].corps)).toMatch(une);
});

it('délai réglé à 7 jours : aucun effet', async () => {
  const { creer, depots, replanifier, de } = await preparer();
  await creer('gonflee');
  await replanifier();
  const avant = de(GONFLEE);
  await depots.reglages.ecrire('jours_rappel_stockage', '7');
  await replanifier();
  expect(de(GONFLEE)).toEqual(avant);
  expect(avant[0].moment.toISOString()).toBe('2026-01-01T18:00:00.000Z');
});

it('devient gonflée, rappel de stockage déjà planifié : il disparaît avant que celui de la gonflée soit posé', async () => {
  const { creer, depots, journal, replanifier, de } = await preparer();
  const id = await creer();
  await replanifier();
  expect(de(STOCKAGE)).toHaveLength(7);
  journal.length = 0;
  await depots.batteries.changerEtat(id, 'gonflee');
  await replanifier();
  expect(de(STOCKAGE)).toEqual([]);
  expect(de(GONFLEE).map(({ id: rappel }) => rappel)).toEqual([QUOTIDIEN]);
  expect(journal).toHaveLength(8);
  expect(journal.at(-1)).toBe(`planifier ${QUOTIDIEN}`);
});

it('à côté d’une bonne batterie : ses rappels de stockage sont ceux qu’elle aurait seule', async () => {
  const seule = await preparer();
  await seule.creer();
  await seule.replanifier();
  const avec = await preparer();
  await avec.creer();
  await avec.creer('gonflee');
  await avec.replanifier();
  const resume = (p: typeof avec) => p.de(STOCKAGE).map(({ id, titre, corps, moment, batteries }) => ({ id, titre, corps, moment, n: batteries.length }));
  expect(resume(avec)).toEqual(resume(seule));
  expect(resume(avec)).toHaveLength(7);
});

it('deux gonflées puis une retirée : même notification remplacée sur place, au bon nombre, jamais annulée', async () => {
  const { creer, depots, journal, replanifier, de } = await preparer();
  const [a, b] = [await creer('gonflee'), await creer('gonflee')];
  await replanifier();
  expect(de(GONFLEE)).toHaveLength(1);
  expect(enEspacesSimples(de(GONFLEE)[0].corps)).toMatch(deux);
  await depots.batteries.changerEtat(a, 'retiree');
  await replanifier();
  expect(de(GONFLEE)).toMatchObject([{ id: QUOTIDIEN, batteries: [b] }]);
  expect(enEspacesSimples(de(GONFLEE)[0].corps)).toMatch(une);
  expect(journal).toEqual([`planifier ${QUOTIDIEN}`, `planifier ${QUOTIDIEN}`]);
});

it.each<[string, (p: Awaited<ReturnType<typeof preparer>>, id: string) => Promise<unknown>]>([
  ['retirée', (p, id) => p.depots.batteries.changerEtat(id, 'retiree')],
  ['marque « chargée » enlevée', (p, id) => p.depots.batteries.marquerEnStockage(id)],
  ['supprimée', (p, id) => p.depots.batteries.supprimer(id)],
])('plus de gonflée chargée (%s) : rappel annulé, les autres notifications restent', async (_, agir) => {
  const p = await preparer();
  const id = await p.creer('gonflee');
  await p.replanifier();
  await agir(p, id);
  expect((await p.replanifier()).planifies).toBe(0);
  expect([...p.poses.keys()]).toEqual([AUTRE]);
});

it('remise « Bonne » après confirmation : rappel de la gonflée annulé, ceux de stockage reviennent', async () => {
  const p = await preparer();
  const id = await p.creer('gonflee');
  await p.replanifier();
  const question = await p.depots.batteries.changerEtat(id, 'bonne');
  await p.replanifier();
  // Pas encore confirmé : rien ne change.
  expect(p.de(GONFLEE)).toHaveLength(1);
  await p.depots.batteries.changerEtat(id, 'bonne', question!);
  await p.replanifier();
  expect([p.de(GONFLEE).length, p.de(STOCKAGE).length]).toEqual([0, 7]);
});

it('ouvertures pendant un mois, avant et après 18 h : toujours une, jamais annulée, toujours à venir', async () => {
  const { creer, horloge, journal, replanifier, de } = await preparer();
  await creer('gonflee');
  for (let heure = 0; heure < 30 * 24; heure += 5) {
    horloge.maintenant = new Date(Date.parse('2026-01-01T13:00:00Z') + heure * 3_600_000);
    await replanifier();
    expect(de(GONFLEE)).toHaveLength(1);
    const attente_ms = de(GONFLEE)[0].moment.getTime() - horloge.maintenant.getTime();
    expect(attente_ms).toBeGreaterThan(0);
    expect(attente_ms).toBeLessThanOrEqual(MS_PAR_JOUR);
  }
  expect(journal.filter((geste) => geste.startsWith('annuler'))).toEqual([]);
});

it('import qui rend une bonne batterie gonflée : son rappel de stockage part, celui de la gonflée arrive', async () => {
  const p = await preparer();
  const id = await p.creer();
  await p.replanifier();
  await p.depots.batteries.changerEtat(id, 'gonflee');
  p.ecartees.noterImport((await p.depots.batteries.lister()).lignes);
  await p.replanifier();
  expect(p.de(PREFIXE_RAPPEL_BATTERIE).map(({ id: rappel }) => rappel)).toEqual([QUOTIDIEN]);
});

describe('BUG-041 : gonflée et retirée, vrai export puis vrai import', () => {
  type Atelier = Awaited<ReturnType<typeof preparer>>;
  const exporter = async ({ depots }: Atelier) => {
    const { contenu } = await exporterSauvegarde(depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-01-01T12:30:00.000Z', momentLocal: { jour: 20_454, heure_ms: 0 }, photos: new Map(),
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    return analyse;
  };
  const importerPuisReplanifier = async (p: Atelier, analyse: Awaited<ReturnType<typeof exporter>>) => {
    await importer(p, analyse);
    const { lignes } = await p.depots.batteries.lister();
    p.ecartees.noterImport(lignes);
    await p.replanifier();
    return lignes.map(({ etat, chargee_depuis }) => ({ etat, chargee: chargee_depuis !== null }));
  };

  it.each<[EtatBatterie, EtatBatterie]>([['gonflee', 'retiree'], ['retiree', 'gonflee']])(
    '« %s » ici, « %s » dans le fichier, chargée : gonflée, un seul rappel quotidien, même après un second import', async (ici, dansLeFichier) => {
      const p = await preparer();
      const id = await p.creer(dansLeFichier);
      const analyse = await exporter(p);
      await p.depots.batteries.changerEtat(id, ici);
      await p.replanifier();
      expect(p.de(GONFLEE)).toHaveLength(ici === 'gonflee' ? 1 : 0);
      p.journal.length = 0;
      for (let fois = 0; fois < 2; fois += 1) {
        expect(await importerPuisReplanifier(p, analyse)).toEqual([{ etat: 'gonflee', chargee: true }]);
        expect(p.de(PREFIXE_RAPPEL_BATTERIE)).toMatchObject([{ id: QUOTIDIEN, batteries: [id] }]);
      }
      expect(p.journal.filter((geste) => geste.startsWith('annuler'))).toEqual([]);
    },
  );

  it.each(ETATS_BATTERIE)('BUG-042 : « %s » et non chargée dans le fichier, gonflée et chargée ici : le rappel quotidien reste, jamais annulé', async (dansLeFichier) => {
    const p = await preparer();
    const id = await p.creer(dansLeFichier);
    await p.depots.batteries.marquerEnStockage(id);
    const analyse = await exporter(p);
    if (dansLeFichier !== 'gonflee') await p.depots.batteries.changerEtat(id, 'gonflee');
    await p.depots.batteries.marquerChargee(id);
    await p.replanifier();
    const avant = p.de(GONFLEE);
    expect(avant).toHaveLength(1);
    p.journal.length = 0;
    for (let fois = 0; fois < 2; fois += 1) {
      expect(await importerPuisReplanifier(p, analyse)).toEqual([{ etat: 'gonflee', chargee: true }]);
      expect(p.de(PREFIXE_RAPPEL_BATTERIE)).toEqual(avant);
    }
    expect(p.journal.filter((geste) => geste.startsWith('annuler'))).toEqual([]);
    // « +1 » retire la marque et le rappel, « -1 » les remet.
    await p.depots.cycles.ajouter(id);
    await p.replanifier();
    expect([...p.poses.keys()]).toEqual([AUTRE]);
    await p.depots.cycles.annulerDernier(id);
    await p.replanifier();
    expect(p.de(PREFIXE_RAPPEL_BATTERIE)).toEqual(avant);
  });

  it('gonflée et non chargée ici comme dans le fichier : toujours sans rappel', async () => {
    const p = await preparer();
    const id = await p.creer('retiree');
    await p.depots.batteries.marquerEnStockage(id);
    const analyse = await exporter(p);
    await p.depots.batteries.changerEtat(id, 'gonflee');
    expect(await importerPuisReplanifier(p, analyse)).toEqual([{ etat: 'gonflee', chargee: false }]);
    expect([...p.poses.keys()]).toEqual([AUTRE]);
  });
});

it('base illisible : le rappel de la gonflée reste', async () => {
  const p = await preparer();
  await p.creer('gonflee');
  await p.replanifier();
  const avant = [...p.poses];
  jest.spyOn(p.depots.batteries, 'lister').mockRejectedValue(new Error('base illisible'));
  await expect(p.replanifier()).rejects.toThrow('base illisible');
  expect([...p.poses]).toEqual(avant);
});

it('« Retirée », puis base illisible : le rappel reste, et la première mise à jour réussie l’enlève (revue)', async () => {
  const p = await preparer();
  const id = await p.creer('gonflee');
  await p.replanifier();
  await p.depots.batteries.changerEtat(id, 'retiree');
  p.ecartees.noterEtat(id, 'retiree');
  const panne = jest.spyOn(p.depots.batteries, 'lister').mockRejectedValue(new Error('base illisible'));
  await expect(p.replanifier()).rejects.toThrow('base illisible');
  expect(p.de(GONFLEE)).toHaveLength(1);
  panne.mockRestore();
  await p.replanifier();
  expect([...p.poses.keys()]).toEqual([AUTRE]);
});

describe('mise à jour depuis la version précédente (sept rappels datés)', () => {
  it('le nouveau d’abord, puis les anciens partent : pas de double notification', async () => {
    const p = await preparer();
    const id = await p.creer('gonflee');
    p.poserAnciens([id]);
    await p.replanifier();
    expect(p.de(GONFLEE).map(({ id: rappel }) => rappel)).toEqual([QUOTIDIEN]);
    expect(p.journal[0]).toBe(`planifier ${QUOTIDIEN}`);
    expect(p.journal).toHaveLength(8);
    expect(p.poses.has(AUTRE)).toBe(true);
  });

  it.each(Array.from({ length: 9 }, (_, n) => n))('appli tuée après %i écritures : il reste toujours un rappel de la gonflée', async (permises) => {
    const p = await preparer();
    p.poserAnciens([await p.creer('gonflee')]);
    let faites = 0;
    p.telephone.agir = () => (faites++ < permises ? Promise.resolve() : new Promise(() => {}));
    jest.useFakeTimers({ doNotFake: ['setImmediate'] });
    void p.replanifier().catch(() => {});
    await jest.advanceTimersByTimeAsync(20);
    jest.useRealTimers();
    expect(p.de(GONFLEE)).toHaveLength(permises === 0 ? 7 : Math.max(1, 9 - permises));
  });

  it('nouveau refusé par le téléphone : les anciens restent, et la fois suivante remet tout en ordre', async () => {
    const p = await preparer();
    p.poserAnciens([await p.creer('gonflee')]);
    p.telephone.agir = async (geste) => {
      if (geste.startsWith('planifier')) throw new Error('refus');
    };
    await expect(p.replanifier()).rejects.toThrow('refus');
    expect(p.de(GONFLEE)).toHaveLength(7);
    p.telephone.agir = async () => {};
    await p.replanifier();
    expect(p.de(GONFLEE).map(({ id }) => id)).toEqual([QUOTIDIEN]);
  });

  it('plus aucune gonflée : les anciens sont annulés, rien n’est posé', async () => {
    const p = await preparer();
    p.poserAnciens([await p.creer('retiree')]);
    await p.replanifier();
    expect([...p.poses.keys()]).toEqual([AUTRE]);
    expect(p.journal.every((geste) => geste.startsWith('annuler'))).toBe(true);
  });

  it('au hasard, refus, silences de plus de 30 s, réponses en retard et mises à jour croisées : jamais sans rappel, puis un seul (revue)', async () => {
    let graine = 40;
    const hasard = (max: number) => (graine = (graine * 48271) % 2147483647) % max;
    const vus = { refus: 0, silence: 0, retard: 0 };
    for (let essai = 0; essai < 60; essai += 1) {
      const p = await preparer();
      const ids = [await p.creer('gonflee'), await p.creer('gonflee')];
      p.poserAnciens(ids);
      let creux = 0;
      jest.useFakeTimers({ doNotFake: ['setImmediate'] });
      p.telephone.agir = async () => {
        if (p.de(GONFLEE).length === 0) creux += 1;
        const sort = hasard(8);
        if (sort === 0) {
          vus.refus += 1;
          throw new Error('refus');
        }
        if (sort === 1) {
          vus.silence += 1;
          await new Promise(() => {});
        }
        if (sort === 2) {
          vus.retard += 1;
          await new Promise((finir) => setTimeout(finir, DELAI_REPONSE_MS + 1 + hasard(60_000)));
        }
      };
      const appels = Array.from({ length: 1 + hasard(3) }, () => p.replanifier().catch(() => {}));
      await jest.advanceTimersByTimeAsync(hasard(DELAI_REPONSE_MS));
      if (hasard(2)) await p.depots.batteries.changerEtat(ids[0], 'retiree');
      appels.push(p.replanifier().catch(() => {}));
      // Les écritures en retard aboutissent, et relancent une mise à jour.
      await jest.advanceTimersByTimeAsync(20 * DELAI_REPONSE_MS);
      await Promise.all(appels);
      p.telephone.agir = async () => {};
      await jest.advanceTimersByTimeAsync(5 * DELAI_REPONSE_MS);
      const fin = p.replanifier();
      await jest.advanceTimersByTimeAsync(20);
      await fin;
      jest.useRealTimers();
      expect({ essai, creux }).toEqual({ essai, creux: 0 });
      const gonflees = (await p.depots.batteries.lister()).lignes.filter(({ etat }) => etat === 'gonflee').map(({ id }) => id);
      expect(p.de(GONFLEE).map(({ id, batteries }) => ({ id, batteries: [...batteries].sort() }))).toEqual([{ id: QUOTIDIEN, batteries: gonflees.sort() }]);
      expect(enEspacesSimples(p.de(GONFLEE)[0].corps)).toMatch(gonflees.length === 1 ? une : deux);
    }
    expect(Math.min(...Object.values(vus))).toBeGreaterThan(20);
  });
});
