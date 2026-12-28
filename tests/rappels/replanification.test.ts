/** Rappels de la base (sql.js) au téléphone, remplacé par un faux planificateur en mémoire. */
import { MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';

import { creerDepotsDeTest } from '../baseSqlJs';
import { enEspacesSimples } from '../jeux/textes';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};
/** Autre notification de l'appli, à ne jamais toucher. */
const AUTRE = 'rappel-sauvegarde:2026-02';

/** Téléphone simulé : chaque opération rend la main, pour laisser deux appels se croiser. */
function creerFauxTelephone() {
  const enAttente = new Map<string, NotificationAPlanifier | null>([[AUTRE, null]]);
  const etat = { autorise: true, lectures: 0, annulations: 0 };
  const pause = () => new Promise<void>((suite) => setImmediate(suite));
  const planificateur: Planificateur = {
    async estAutorise() {
      await pause();
      return etat.autorise;
    },
    async lister() {
      etat.lectures++;
      await pause();
      return [...enAttente].map(([id, n]) => ({ id, batteries: n?.batteries ?? null }));
    },
    async annuler(id) {
      await pause();
      etat.annulations++;
      enAttente.delete(id);
    },
    async planifier(notification) {
      await pause();
      enAttente.set(notification.id, notification);
    },
  };
  const rappels = () => [...enAttente.values()].filter((n) => n !== null);
  return { enAttente, etat, planificateur, rappels };
}

async function preparer() {
  const { base, depots } = await creerDepotsDeTest();
  const telephone = creerFauxTelephone();
  const horloge = { maintenant: new Date('2026-01-01T13:00:00Z') };
  const replanifier = creerReplanification({
    ouvrirDonnees: async () => depots,
    planificateur: telephone.planificateur,
    maintenant: () => horloge.maintenant,
    fuseau: UTC,
  });
  let n = 0;
  const chargee = async () => {
    n++;
    const { id } = await depots.batteries.creer({ code: `ABCDEFG${n}`, numero: `B-00${n}`, s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id);
    return id;
  };
  return { base, depots, telephone, horloge, replanifier, chargee };
}

const jours = (rappels: NotificationAPlanifier[]) => rappels.map(({ moment }) => moment.toISOString().slice(0, 13));

describe('replanification des rappels', () => {
  it('planifie sept rappels à partir de l’échéance, avec les textes de fr.json', async () => {
    const { telephone, replanifier, chargee } = await preparer();
    await chargee();
    expect(await replanifier()).toEqual({ autorise: true, planifies: 7, illisibles: [] });

    const rappels = telephone.rappels();
    expect(jours(rappels)).toEqual([3, 4, 5, 6, 7, 8, 9].map((jour) => `2026-01-0${jour}T18`));
    expect(rappels[0].titre).toBe('Batteries à mettre en stockage');
    expect(enEspacesSimples(rappels[0].corps)).toMatch(/^1 batterie chargée depuis 2 jours : /);
    expect(rappels.every(({ id }) => id.startsWith(PREFIXE_RAPPEL_BATTERIE))).toBe(true);
  });

  it('garde à part le rappel d’une batterie gonflée, même à la même heure', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    await chargee();
    await depots.batteries.changerEtat(await chargee(), 'gonflee');
    // Sept de stockage, et un seul, répété, pour la gonflée (BUG-040).
    expect((await replanifier()).planifies).toBe(8);
    expect(telephone.rappels()).toHaveLength(8);
    expect(new Set(telephone.rappels().map(({ titre }) => titre)).size).toBe(2);
  });

  it.each([
    ['5', '2026-01-06T18'],
    ['99', '2026-01-03T18'],
    ['abc', '2026-01-03T18'],
    ['', '2026-01-03T18'],
  ])('nombre de jours réglé à « %s » : premier rappel le %s h', async (reglage, premier) => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    await chargee();
    await depots.reglages.ecrire('jours_rappel_stockage', reglage);
    await replanifier();
    expect(jours(telephone.rappels())[0]).toBe(premier);
  });

  it('retire les rappels d’une batterie mise en stockage, sans toucher aux autres notifications', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    const id = await chargee();
    await replanifier();
    await depots.batteries.marquerEnStockage(id);
    expect((await replanifier()).planifies).toBe(0);
    expect([...telephone.enAttente.keys()]).toEqual([AUTRE]);
  });

  it('ouvertures répétées : ni doublon, ni rappel repoussé, ni annulation', async () => {
    const { telephone, horloge, replanifier, chargee } = await preparer();
    await chargee();
    await replanifier();
    const avant = telephone.rappels();
    horloge.maintenant = new Date('2026-01-02T09:00:00Z');
    await replanifier();
    expect(telephone.rappels()).toEqual(avant);
    expect(telephone.etat.annulations).toBe(0);
  });

  it('heure du téléphone corrigée : l’ouverture suivante remplace les rappels mal datés (037)', async () => {
    const { depots, telephone, horloge, replanifier, chargee } = await preparer();
    await depots.batteries.marquerChargee(await chargee(), '2030-01-01T12:00:00Z');
    horloge.maintenant = new Date('2030-01-01T12:00:00Z');
    await replanifier();
    expect(jours(telephone.rappels())[0]).toBe('2030-01-03T18');
    horloge.maintenant = new Date('2026-01-01T13:00:00Z');
    await replanifier();
    expect(jours(telephone.rappels())[0]).toBe('2026-01-01T18');
    expect(telephone.rappels()).toHaveLength(7);
  });

  it('sans autorisation : rappels justes gardés, aucune erreur, et l’appelant le sait', async () => {
    const { telephone, replanifier, chargee } = await preparer();
    await chargee();
    await replanifier();
    const avant = telephone.rappels();
    telephone.etat.autorise = false;
    expect(await replanifier()).toEqual({ autorise: false, planifies: 7, illisibles: [] });
    expect(telephone.rappels()).toEqual(avant);
    expect(telephone.etat.annulations).toBe(0);
  });

  it('sans autorisation, les rappels suivent la base : nouvelle charge, puis mise en stockage', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    telephone.etat.autorise = false;
    const id = await chargee();
    await replanifier();
    expect(telephone.rappels()).toHaveLength(7);
    await depots.batteries.marquerEnStockage(id);
    expect(await replanifier()).toEqual({ autorise: false, planifies: 0, illisibles: [] });
    expect([...telephone.enAttente.keys()]).toEqual([AUTRE]);
  });

  it('planification refusée faute d’autorisation : aucune erreur, seuls les rappels acceptés sont comptés', async () => {
    const { telephone, replanifier, chargee } = await preparer();
    await chargee();
    telephone.etat.autorise = false;
    const planifier = jest.spyOn(telephone.planificateur, 'planifier').mockRejectedValueOnce(new Error('refus'));
    expect(await replanifier()).toEqual({ autorise: false, planifies: 6, illisibles: [] });
    planifier.mockRejectedValue(new Error('refus'));
    expect((await replanifier()).planifies).toBe(0);
  });

  it('sans autorisation, une annulation refusée reste une erreur : un rappel périmé est encore là', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    const id = await chargee();
    await replanifier();
    await depots.batteries.marquerEnStockage(id);
    telephone.etat.autorise = false;
    jest.spyOn(telephone.planificateur, 'annuler').mockRejectedValueOnce(new Error('refus'));
    await expect(replanifier()).rejects.toThrow('refus');
    expect(telephone.rappels()).toHaveLength(1);
  });

  it('batterie à l’état illisible : rendue à l’appelant, avec ou sans autorisation', async () => {
    const { base, telephone, replanifier, chargee } = await preparer();
    await chargee();
    const id = await chargee();
    await base.executerScript('PRAGMA ignore_check_constraints = ON');
    await base.executer("UPDATE batterie SET etat = 'inconnu' WHERE id = ?", [id]);
    const illisibles = [{ table: 'batterie', id, colonne: 'etat' }];
    expect(await replanifier()).toMatchObject({ autorise: true, planifies: 7, illisibles });
    expect(telephone.rappels()[0].corps).toMatch(/^1 batterie /);
    telephone.etat.autorise = false;
    expect((await replanifier()).illisibles).toMatchObject(illisibles);
  });
});

describe('appels simultanés', () => {
  it('ne double ni ne perd aucun rappel, et partage le travail en attente', async () => {
    const { telephone, replanifier, chargee } = await preparer();
    await chargee();
    await Promise.all(Array.from({ length: 5 }, () => replanifier()));
    expect(telephone.rappels()).toHaveLength(7);
    expect(telephone.etat).toMatchObject({ annulations: 0, lectures: 1 });
  });

  it('un changement fait pendant une replanification est pris en compte', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    const id = await chargee();
    const planifier = telephone.planificateur.planifier;
    let seconde: ReturnType<typeof replanifier> | undefined;
    telephone.planificateur.planifier = async (notification) => {
      if (!seconde) {
        await depots.batteries.marquerEnStockage(id);
        seconde = replanifier();
      }
      await planifier(notification);
    };
    expect((await replanifier()).planifies).toBe(7);
    expect((await seconde)?.planifies).toBe(0);
    expect(telephone.rappels()).toEqual([]);
  });
});

describe('échecs', () => {
  it('base illisible : erreur rendue, rappels en place gardés, puis nouvel essai possible', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    await chargee();
    await replanifier();
    const panne = jest.spyOn(depots.batteries, 'lister').mockRejectedValueOnce(new Error('disque plein'));
    await expect(replanifier()).rejects.toThrow('disque plein');
    expect(telephone.rappels()).toHaveLength(7);
    expect((await replanifier()).planifies).toBe(7);
    panne.mockRestore();
  });

  it('un rappel refusé par le téléphone n’empêche pas les autres, et l’erreur est rendue', async () => {
    const { telephone, replanifier, chargee } = await preparer();
    await chargee();
    jest.spyOn(telephone.planificateur, 'planifier').mockRejectedValueOnce(new Error('refus'));
    await expect(replanifier()).rejects.toThrow('refus');
    expect(telephone.rappels()).toHaveLength(6);
  });

  it('une annulation refusée n’empêche ni les autres ni de planifier', async () => {
    const { depots, telephone, replanifier, chargee } = await preparer();
    await chargee();
    await replanifier();
    // Délai de 2 à 4 jours : les rappels des 3 et 4 janvier deviennent inutiles.
    await depots.reglages.ecrire('jours_rappel_stockage', '4');
    jest.spyOn(telephone.planificateur, 'annuler').mockRejectedValueOnce(new Error('refus'));
    await expect(replanifier()).rejects.toThrow('refus');
    expect(jours(telephone.rappels()).sort()).toEqual([3, 5, 6, 7, 8, 9, 10, 11].map((j) => `2026-01-${String(j).padStart(2, '0')}T18`));
  });
});
