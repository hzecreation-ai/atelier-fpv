/** Un ancien rappel de stockage ne compte plus une batterie écartée, même si la mise à jour échoue (ticket 052). */
import { MS_PAR_HEURE, MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { creerEcartees } from '@/rappels/ecartees';
import type { NotificationAPlanifier, NotificationEnPlace, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, DELAI_REPONSE_MS, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';

import { creerDepotsDeTest } from '../baseSqlJs';
import { enEspacesSimples } from '../jeux/textes';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};
const STOCKAGE = `${PREFIXE_RAPPEL_BATTERIE}stockage:`;
const GONFLEE = `${PREFIXE_RAPPEL_BATTERIE}gonflee:`;
const AUTRE = 'rappel-sauvegarde:2026-02';
type EnPlace = Omit<NotificationAPlanifier, 'batteries'> & Pick<NotificationEnPlace, 'batteries'>;
type Geste = 'lister' | 'annuler' | 'planifier' | 'estAutorise';
/** `refus` : le téléphone répond par une erreur ; `muet` : il ne répond pas. Rien n'est écrit dans les deux cas. */
type Panne = 'refus' | 'muet';

beforeEach(() => jest.useFakeTimers({ doNotFake: ['setImmediate'] }));
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

/** Batteries nommées comme leur rang : `ids.a` est la première. Toutes chargées, et leurs rappels déjà en place. */
async function preparer(nombre: number) {
  const { depots } = await creerDepotsDeTest();
  const attente = new Map<string, EnPlace>([[AUTRE, { id: AUTRE, titre: '', corps: '', moment: new Date(0), batteries: null }]]);
  const journal: string[] = [];
  const horloge = { maintenant: new Date('2026-01-01T13:00:00Z') };
  /** Réponse du téléphone à chaque geste ; rend une panne, ou rien. */
  const telephone = { repondre: (_: Geste, _id?: string): Panne | undefined | void => {} };
  const demander = async (geste: Geste, id?: string) => {
    journal.push(id === undefined ? geste : `${geste} ${id}`);
    const panne = telephone.repondre(geste, id);
    if (panne === 'refus') throw new Error(`${geste} refusé`);
    if (panne === 'muet') await new Promise(() => {});
  };
  const planificateur: Planificateur = {
    estAutorise: async () => {
      await demander('estAutorise');
      return true;
    },
    lister: async () => {
      await demander('lister');
      return [...attente.values()].map(({ id, batteries }) => ({ id, batteries }));
    },
    annuler: async (id) => {
      await demander('annuler', id);
      attente.delete(id);
    },
    planifier: async (rappel) => {
      await demander('planifier', rappel.id);
      attente.set(rappel.id, rappel);
    },
  };
  const dependances = {
    ouvrirDonnees: async () => {
      journal.push('base');
      return depots;
    },
    planificateur,
    maintenant: () => horloge.maintenant,
    fuseau: UTC,
  };
  /** Ouvre l'appli : la mémoire repart de zéro. */
  const ouvrir = () => {
    const ecartees = creerEcartees();
    return { ecartees, replanifier: creerReplanification(dependances, undefined, ecartees) };
  };
  const appli = ouvrir();
  const creer = async (code: string) => {
    const { id } = await depots.batteries.creer({ code, numero: `Numéro ${code}`, nom: 'Nom secret', s: 6, capacite_mah: 1300 });
    await depots.batteries.marquerChargee(id, '2026-01-01T12:00:00Z');
    return id;
  };
  const ids: string[] = [];
  for (let n = 0; n < nombre; n++) ids.push(await creer(`ABCDEFG${'ABCDEFGH'[n]}`));
  await appli.replanifier();
  journal.length = 0;

  /** Comme l'écran : la base, puis la mémoire. */
  const passer = async (id: string, etat: EtatBatterie) => {
    const question = await depots.batteries.changerEtat(id, etat);
    if (question) await depots.batteries.changerEtat(id, etat, question);
    appli.ecartees.noterEtat(id, etat);
  };
  const de = (prefixe: string) => [...attente.values()].filter(({ id }) => id.startsWith(prefixe)).sort((a, b) => a.id.localeCompare(b.id));
  const stockage = () => de(STOCKAGE);
  /** Batteries comptées par au moins un rappel de stockage. */
  const comptees = () => [...new Set(stockage().flatMap(({ batteries }) => batteries ?? []))];
  const baseIllisible = () => jest.spyOn(depots.batteries, 'lister').mockRejectedValue(new Error('base illisible'));
  const echouer = async (replanifier = appli.replanifier) => {
    const erreur = replanifier().then(() => null, (e: Error) => e);
    await jest.advanceTimersByTimeAsync(4 * DELAI_REPONSE_MS);
    expect(await erreur).toBeInstanceOf(Error);
  };
  return { ...appli, depots, attente, journal, horloge, telephone, ouvrir, creer, ids, passer, de, stockage, comptees, baseIllisible, echouer };
}
const corps = (rappels: EnPlace[]) => [...new Set(rappels.map((r) => enEspacesSimples(r.corps)))];
const FIN = "si elle n'est pas gonflée (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant).";
const UNE = `1 batterie est notée chargée : pense à la mettre en stockage ${FIN}`;

describe('correction', () => {
  it.each(['gonflee', 'retiree'] as const)('%s, base illisible : les rappels en place n’en comptent plus qu’une, aux mêmes moments', async (etat) => {
    const { ids, passer, stockage, baseIllisible, echouer } = await preparer(2);
    const avant = stockage().map(({ id, moment }) => ({ id, moment }));
    await passer(ids[0], etat);
    baseIllisible();
    await echouer();
    expect(stockage().map(({ id, moment }) => ({ id, moment }))).toEqual(avant);
    expect(corps(stockage())).toEqual([UNE]);
    expect(stockage().every(({ batteries }) => batteries?.join() === ids[1])).toBe(true);
  });

  it('avant la première lecture de la base, du plus proche au plus lointain ; base muette : étape 3 faite', async () => {
    const { ids, passer, depots, journal, stockage, comptees, replanifier } = await preparer(2);
    await passer(ids[0], 'gonflee');
    jest.spyOn(depots.batteries, 'lister').mockReturnValue(new Promise(() => {}));
    const erreur = replanifier().catch((e: Error) => e);
    await jest.advanceTimersByTimeAsync(10);
    expect(journal).toEqual(['lister', ...stockage().map(({ id }) => `planifier ${id}`), 'base']);
    expect(comptees()).toEqual([ids[1]]);
    await jest.advanceTimersByTimeAsync(DELAI_REPONSE_MS);
    expect(await erreur).toBeInstanceOf(Error);
    expect(journal.slice(-2)).toEqual(['base', 'lister']);
  });

  it('seule : plus aucun rappel de stockage', async () => {
    const { ids, passer, attente, baseIllisible, echouer } = await preparer(1);
    await passer(ids[0], 'gonflee');
    baseIllisible();
    await echouer();
    expect([...attente.keys()]).toEqual([AUTRE]);
  });

  it('trois, une écartée : le texte au pluriel compte 2', async () => {
    const { ids, passer, stockage, baseIllisible, echouer } = await preparer(3);
    await passer(ids[1], 'gonflee');
    baseIllisible();
    await echouer();
    expect(corps(stockage())).toEqual([
      '2 batteries sont notées chargées : pense à les mettre en stockage si elles ne sont pas gonflées (environ 3,8 V par élément pour une lipo, sinon la valeur indiquée par le fabricant).',
    ]);
  });

  it('heure déjà passée : annulé, jamais replanifié dans le passé ; les jours suivants sont corrigés', async () => {
    const { ids, passer, horloge, journal, stockage, comptees, baseIllisible, echouer } = await preparer(2);
    const [passe] = stockage();
    horloge.maintenant = passe.moment;
    await passer(ids[0], 'gonflee');
    baseIllisible();
    await echouer();
    expect(journal).toContain(`annuler ${passe.id}`);
    expect(journal).not.toContain(`planifier ${passe.id}`);
    expect(stockage()).toHaveLength(6);
    expect(comptees()).toEqual([ids[1]]);
  });

  it('deux écartées de suite, base toujours illisible : aucune des deux n’est comptée', async () => {
    const { ids, passer, comptees, baseIllisible, echouer } = await preparer(3);
    baseIllisible();
    await passer(ids[0], 'gonflee');
    await echouer();
    await passer(ids[1], 'retiree');
    await echouer();
    expect(comptees()).toEqual([ids[2]]);
  });

  it('écartée pendant une mise à jour en cours : pas oubliée quand celle-ci réussit', async () => {
    const { ids, passer, telephone, comptees, baseIllisible, echouer, replanifier } = await preparer(2);
    let changement: Promise<void> | undefined;
    telephone.repondre = (geste) => {
      if (geste === 'planifier') changement ??= passer(ids[0], 'gonflee');
    };
    await replanifier();
    await changement;
    expect(comptees()).toContain(ids[0]);
    baseIllisible();
    await echouer();
    expect(comptees()).toEqual([ids[1]]);
  });

  it('écartée, redevenue bonne puis encore écartée pendant la mise à jour : pas oubliée', async () => {
    const { ids, passer, telephone, attente, comptees, ecartees, baseIllisible, echouer, replanifier } = await preparer(2);
    const ancien = [...attente];
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste) => {
      if (geste !== 'estAutorise') return;
      ecartees.noterEtat(ids[0], 'bonne');
      ecartees.noterEtat(ids[0], 'retiree');
    };
    await replanifier();
    telephone.repondre = () => {};
    ancien.forEach(([id, rappel]) => attente.set(id, rappel));
    baseIllisible();
    await echouer();
    expect(comptees()).toEqual([ids[1]]);
  });

  it('redevenue bonne avant l’étape 1 : rien n’est corrigé', async () => {
    const { ids, passer, attente, baseIllisible, echouer } = await preparer(2);
    const avant = [...attente];
    await passer(ids[0], 'gonflee');
    await passer(ids[0], 'bonne');
    baseIllisible();
    await echouer();
    expect([...attente]).toEqual(avant);
  });

  it('redevenue bonne avant l’échec : aucun rappel annulé à cause d’elle à l’étape 3', async () => {
    const { ids, passer, attente, depots, ecartees, telephone, echouer } = await preparer(2);
    const avant = [...attente];
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste) => (geste === 'planifier' ? 'refus' : undefined);
    jest.spyOn(depots.batteries, 'lister').mockImplementation(async () => {
      ecartees.noterEtat(ids[0], 'bonne');
      throw new Error('base illisible');
    });
    await echouer();
    expect([...attente]).toEqual(avant);
  });

  it.each([
    ['refus', () => Promise.reject(new Error('délai illisible'))],
    ['muet', () => new Promise<never>(() => {})],
  ])('délai illisible (%s) : même résultat que base illisible', async (_, reponse) => {
    const { ids, passer, depots, stockage, comptees, echouer } = await preparer(2);
    await passer(ids[0], 'gonflee');
    jest.spyOn(depots.reglages, 'lire').mockImplementation(reponse);
    await echouer();
    expect(corps(stockage())).toEqual([UNE]);
    expect(comptees()).toEqual([ids[1]]);
  });

  it('mise à jour réussie ensuite : rappels d’une planification normale, sans doublon, avec celui de la gonflée', async () => {
    const { ids, passer, attente, ouvrir, baseIllisible, echouer, replanifier } = await preparer(2);
    await passer(ids[0], 'gonflee');
    const panne = baseIllisible();
    await echouer();
    panne.mockRestore();
    expect((await replanifier()).planifies).toBe(14);
    const obtenus = [...attente].sort();
    attente.clear();
    await ouvrir().replanifier();
    expect(obtenus.filter(([id]) => id !== AUTRE)).toEqual([...attente].sort());
  });

  it('rappels des gonflées déjà en place, et ceux qui ne comptent aucune écartée : inchangés', async () => {
    const { ids, passer, creer, depots, de, journal, stockage, baseIllisible, echouer, replanifier } = await preparer(2);
    await passer(ids[0], 'gonflee');
    // Chargée plus tard : elle n'est que dans les derniers rappels.
    await depots.batteries.marquerChargee(await creer('HGFEDCBA'), '2026-01-02T12:00:00Z');
    const { id: tardive } = (await depots.batteries.lister()).lignes.find(({ code }) => code === 'HGFEDCBA')!;
    await replanifier();
    const avant = { gonflees: de(GONFLEE), stockage: stockage() };
    expect(avant.gonflees).toHaveLength(7);
    journal.length = 0;
    await passer(tardive, 'gonflee');
    baseIllisible();
    await echouer();
    expect(de(GONFLEE)).toEqual(avant.gonflees);
    const intacts = avant.stockage.filter(({ batteries }) => !batteries!.includes(tardive));
    expect(intacts.length).toBeGreaterThan(0);
    expect(stockage()).toEqual(expect.arrayContaining(intacts));
    expect(journal.filter((geste) => intacts.some(({ id }) => geste.endsWith(id)))).toEqual([]);
  });

  it('échec sans batterie écartée : tout est gardé', async () => {
    const { attente, baseIllisible, echouer } = await preparer(2);
    const avant = [...attente];
    baseIllisible();
    await echouer();
    expect([...attente]).toEqual(avant);
  });

  it('liste gardée : des identifiants seulement, ni numéro ni nom', async () => {
    const { ids, stockage } = await preparer(2);
    expect(stockage()).toHaveLength(7);
    for (const { batteries } of stockage()) expect([...batteries!].sort()).toEqual([...ids].sort());
  });
});

describe('refus et silence du téléphone', () => {
  it('remplacement refusé, puis base illisible : annulé ; annulation refusée aussi : échec rendu, corrigé la fois suivante', async () => {
    for (const annulationRefusee of [false, true]) {
      const { ids, passer, telephone, stockage, comptees, baseIllisible, echouer } = await preparer(2);
      await passer(ids[0], 'gonflee');
      baseIllisible();
      telephone.repondre = (geste) => (geste === 'planifier' || (annulationRefusee && geste === 'annuler') ? 'refus' : undefined);
      await echouer();
      expect(stockage()).toHaveLength(annulationRefusee ? 7 : 0);
      telephone.repondre = () => {};
      await echouer();
      expect(comptees()).toEqual(annulationRefusee ? [ids[1]] : []);
    }
  });

  it('remplacement refusé à l’étape 1, puis mise à jour réussie : rappels exacts, rien d’annulé', async () => {
    const { ids, passer, telephone, journal, stockage, comptees, replanifier } = await preparer(2);
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste) => (geste === 'planifier' && !journal.includes('base') ? 'refus' : undefined);
    expect((await replanifier()).planifies).toBe(14);
    expect(journal.filter((geste) => geste.startsWith('annuler'))).toEqual([]);
    expect(corps(stockage())[0]).toMatch(/^1 batterie chargée depuis 2 jours/);
    expect(comptees()).toEqual([ids[1]]);
  });

  it('un seul remplacement refusé à chaque fois, base lue : l’ancien rappel est annulé, les autres sont exacts', async () => {
    const { ids, passer, telephone, stockage, comptees, echouer } = await preparer(2);
    const [premier] = stockage();
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste, id) => (geste === 'planifier' && id === premier.id ? 'refus' : undefined);
    await echouer();
    expect(stockage()).toHaveLength(6);
    expect(comptees()).toEqual([ids[1]]);
  });

  it.each([false, true])('sans autorisation, planifier refusé (annulation refusée aussi : %s) : aucun ancien rappel fautif n’attend', async (annulationRefusee) => {
    const { ids, passer, attente, stockage, ecartees } = await preparer(2);
    await passer(ids[0], 'gonflee');
    const issue = creerReplanification(
      {
        ouvrirDonnees: async () => ({
          batteries: { lister: async () => ({ lignes: [{ id: ids[1], etat: 'bonne', chargee_depuis: '2026-01-01T12:00:00Z' }], illisibles: [] }) },
          reglages: { lire: async () => null },
        }) as never,
        planificateur: {
          estAutorise: async () => false,
          lister: async () => [...attente.values()],
          annuler: async (id) => {
            if (annulationRefusee) throw new Error('refus');
            attente.delete(id);
          },
          planifier: async () => Promise.reject(new Error('refus')),
        },
        maintenant: () => new Date('2026-01-01T13:00:00Z'),
        fuseau: UTC,
      },
      undefined,
      ecartees,
    )();
    if (annulationRefusee) await expect(issue).rejects.toThrow('refus');
    else {
      expect(await issue).toEqual({ autorise: false, planifies: 0, illisibles: [] });
      expect(stockage()).toEqual([]);
    }
  });

  it('liste muette : rien n’est modifié, la base n’est pas lue, échec rendu', async () => {
    const { ids, passer, telephone, attente, journal, echouer } = await preparer(2);
    const avant = [...attente];
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste) => (geste === 'lister' ? 'muet' : undefined);
    await echouer();
    expect([...attente]).toEqual(avant);
    expect(journal).toEqual(['lister']);
  });

  it('muet à l’étape 2 : pas d’étape 3', async () => {
    const { ids, passer, telephone, journal, echouer } = await preparer(2);
    await passer(ids[0], 'gonflee');
    telephone.repondre = (geste) => (geste === 'planifier' ? (journal.includes('base') ? 'muet' : 'refus') : undefined);
    await echouer();
    expect(journal.filter((geste) => geste === 'lister')).toHaveLength(2);
    expect(journal.at(-1)).toMatch(/^planifier/);
  });

  it.each(['refus', 'muet'] as const)('autorisation illisible (%s), base lue : tout est tenu à jour, sans échec', async (panne) => {
    const { ids, passer, telephone, stockage, comptees, replanifier } = await preparer(2);
    await passer(ids[0], 'retiree');
    telephone.repondre = (geste) => (geste === 'estAutorise' ? panne : undefined);
    const issue = replanifier();
    await jest.advanceTimersByTimeAsync(DELAI_REPONSE_MS);
    expect(await issue).toEqual({ autorise: null, planifies: 7, illisibles: [] });
    expect(comptees()).toEqual([ids[1]]);
    expect(corps(stockage())[0]).toMatch(/depuis 2 jours/);
  });

  it('autorisation illisible et planifier refusé : échec rendu', async () => {
    const { telephone, echouer } = await preparer(1);
    telephone.repondre = (geste) => (geste === 'estAutorise' || geste === 'planifier' ? 'refus' : undefined);
    await echouer();
  });
});

describe('écriture qui aboutit en retard', () => {
  /** Remplace une écriture du téléphone par une promesse que le test résout quand il veut. */
  async function preparerRetard(nombre: number) {
    const p = await preparer(nombre);
    const retard = { geste: null as 'annuler' | 'planifier' | null, liberer: async () => {} };
    const { ecartees } = p;
    const attendreEcriture = (geste: 'annuler' | 'planifier', ecrire: () => void) => {
      if (retard.geste !== geste) return Promise.resolve(ecrire());
      retard.geste = null;
      return new Promise<void>((finir) => {
        retard.liberer = async () => {
          ecrire();
          finir();
          await jest.advanceTimersByTimeAsync(10);
        };
      });
    };
    const lancements = jest.fn();
    const replanifier = creerReplanification(
      {
        ouvrirDonnees: async () => {
          lancements();
          return p.depots;
        },
        planificateur: {
          estAutorise: async () => true,
          lister: async () => [...p.attente.values()],
          annuler: (id) => attendreEcriture('annuler', () => void p.attente.delete(id)),
          planifier: (rappel) => attendreEcriture('planifier', () => void p.attente.set(rappel.id, rappel)),
        },
        maintenant: () => p.horloge.maintenant,
        fuseau: UTC,
      },
      undefined,
      ecartees,
    );
    return { ...p, retard, replanifier, lancements };
  }

  it.each([
    ['étape 1', 'planifier', 2],
    ['étape 3', 'annuler', 2],
  ] as const)('%s : une nouvelle mise à jour est lancée si une autre a commencé depuis, sinon rien', async (etape, geste, nombre) => {
    for (const autreDepuis of [true, false]) {
      const p = await preparerRetard(nombre);
      await p.passer(p.ids[0], 'gonflee');
      if (etape === 'étape 3') {
        // Rappel sans liste : seule l'étape 3 l'annule.
        const [premier] = p.stockage();
        p.attente.set(premier.id, { ...premier, batteries: null });
        jest.spyOn(p.depots.batteries, 'lister').mockRejectedValueOnce(new Error('base illisible'));
      }
      p.retard.geste = geste;
      await p.echouer(p.replanifier);
      if (autreDepuis) await p.replanifier();
      p.lancements.mockClear();
      await p.retard.liberer();
      expect(p.lancements).toHaveBeenCalledTimes(autreDepuis ? 1 : 0);
      // Sinon, l'écriture en retard est la bonne ; le reste attend la prochaine mise à jour, et l'échec est dit.
      if (autreDepuis) expect(p.comptees()).toEqual([p.ids[1]]);
      else if (geste === 'planifier') expect(p.stockage()[0].batteries).toEqual([p.ids[1]]);
      if (autreDepuis) expect(p.stockage()).toHaveLength(7);
    }
  });

  it('ancien texte écrit en retard, après une réussite, puis base illisible : la batterie n’avait pas été oubliée', async () => {
    const p = await preparerRetard(2);
    p.retard.geste = 'planifier';
    await p.echouer(p.replanifier);
    await p.passer(p.ids[0], 'gonflee');
    await p.replanifier();
    p.baseIllisible();
    await p.retard.liberer();
    expect(p.comptees()).toEqual([p.ids[1]]);
  });

  it('même retard après un import qui a fait disparaître l’identifiant', async () => {
    const p = await preparerRetard(2);
    p.retard.geste = 'planifier';
    await p.echouer(p.replanifier);
    p.attente.clear();
    await p.depots.batteries.supprimer(p.ids[0]);
    p.ecartees.noterImport([{ id: p.ids[1], etat: 'bonne' }]);
    await p.replanifier();
    p.baseIllisible();
    await p.retard.liberer();
    expect(p.comptees()).toEqual([p.ids[1]]);
  });
});

describe('appli arrêtée au milieu', () => {
  it.each(Array.from({ length: 9 }, (_, n) => n))('après %i opérations de l’étape 1 : ancien ou corrigé, aucun perdu ; l’ouverture suivante corrige', async (permises) => {
    const { ids, passer, telephone, stockage, comptees, ouvrir, replanifier, journal } = await preparer(2);
    await passer(ids[0], 'gonflee');
    let faites = 0;
    telephone.repondre = () => (faites++ < permises ? undefined : 'muet');
    void replanifier().catch(() => {});
    await jest.advanceTimersByTimeAsync(10);
    expect(stockage()).toHaveLength(7);
    stockage().forEach(({ corps: texte, batteries }, rang) => {
      expect(batteries).toHaveLength(rang < permises - 1 ? 1 : 2);
      expect(texte).toMatch(rang < permises - 1 ? /^1 batterie / : /^2 batteries /);
    });
    telephone.repondre = () => {};
    journal.length = 0;
    await ouvrir().replanifier();
    expect(comptees()).toEqual([ids[1]]);
  });

  it.each(['délai illisible', 'planifier refusé'])('avant l’étape 1, puis ouverture avec %s : la base lue suffit à corriger', async (panne) => {
    const { ids, depots, telephone, comptees, ouvrir, echouer } = await preparer(2);
    await depots.batteries.changerEtat(ids[0], 'gonflee');
    if (panne === 'délai illisible') jest.spyOn(depots.reglages, 'lire').mockRejectedValue(new Error('panne'));
    else telephone.repondre = (geste) => (geste === 'planifier' ? 'refus' : undefined);
    await echouer(ouvrir().replanifier);
    expect(comptees()).not.toContain(ids[0]);
  });

  it('juste après un import, puis ouverture avec planifier refusé : l’identifiant disparu n’est plus compté', async () => {
    const { ids, depots, telephone, comptees, ouvrir, echouer } = await preparer(2);
    await depots.batteries.supprimer(ids[0]);
    telephone.repondre = (geste) => (geste === 'planifier' ? 'refus' : undefined);
    await echouer(ouvrir().replanifier);
    expect(comptees()).not.toContain(ids[0]);
  });
});

describe('rappels sans liste', () => {
  const vider = ({ attente, stockage }: Awaited<ReturnType<typeof preparer>>) =>
    stockage().forEach((rappel) => attente.set(rappel.id, { ...rappel, batteries: null }));

  it('échec sans batterie écartée : gardés ; avec une écartée : annulés ; réussite : réécrits avec leur liste', async () => {
    const p = await preparer(3);
    vider(p);
    const panne = p.baseIllisible();
    await p.echouer();
    expect(p.stockage()).toHaveLength(7);
    panne.mockRestore();
    await p.replanifier();
    expect(p.comptees()).toHaveLength(3);

    vider(p);
    await p.passer(p.ids[0], 'retiree');
    p.baseIllisible();
    await p.echouer();
    expect(p.stockage()).toEqual([]);
    expect(p.attente.has(AUTRE)).toBe(true);
  });
});

describe('rappels sans liste, ce que l’appli sait encore', () => {
  const refuserPlanifier = (geste: Geste) => (geste === 'planifier' ? 'refus' : undefined);
  const vider = ({ attente, stockage }: Awaited<ReturnType<typeof preparer>>) =>
    stockage().forEach((rappel) => attente.set(rappel.id, { ...rappel, batteries: null }));

  it('écartée avant la dernière réussite : elle ne compte plus, tout est gardé', async () => {
    const p = await preparer(2);
    await p.passer(p.ids[0], 'gonflee');
    await p.replanifier();
    vider(p);
    p.baseIllisible();
    await p.echouer();
    expect(p.stockage()).toHaveLength(7);
  });

  it.each([true, false])('appli rouverte, planifier refusé ; une gonflée en base, %s : annulés, sinon gardés', async (gonflee) => {
    const p = await preparer(2);
    vider(p);
    if (gonflee) await p.depots.batteries.changerEtat(p.ids[0], 'gonflee');
    p.telephone.repondre = refuserPlanifier;
    await p.echouer(p.ouvrir().replanifier);
    expect(p.stockage()).toHaveLength(gonflee ? 0 : 7);
  });

  it('bonne batterie supprimée, planifier refusé : rien n’est annulé à cause d’elle', async () => {
    const p = await preparer(2);
    const avant = p.stockage();
    await p.depots.batteries.supprimer(p.ids[0]);
    p.telephone.repondre = refuserPlanifier;
    await p.echouer();
    expect(p.stockage()).toEqual(avant);
  });
});

describe('import, base illisible juste après', () => {
  it.each(['gonflee', 'retiree'] as const)('%s après l’import : plus comptée ; bonne ou à surveiller de même identifiant : toujours', async (etat) => {
    const { ids, ecartees, comptees, baseIllisible, echouer } = await preparer(3);
    ecartees.noterImport([
      { id: ids[0], etat },
      { id: ids[1], etat: 'bonne' },
      { id: ids[2], etat: 'a_surveiller' },
    ]);
    baseIllisible();
    await echouer();
    expect(comptees().sort()).toEqual([ids[1], ids[2]].sort());
  });

  it('identifiant disparu : plus compté', async () => {
    const { ids, ecartees, comptees, baseIllisible, echouer } = await preparer(2);
    ecartees.noterImport([{ id: 'autre-identifiant', etat: 'gonflee' }, { id: ids[1], etat: 'bonne' }]);
    baseIllisible();
    await echouer();
    expect(comptees()).toEqual([ids[1]]);
  });

  it('écartée avant l’import, bonne après : plus écartée', async () => {
    const { ids, ecartees, attente, baseIllisible, echouer } = await preparer(2);
    const avant = [...attente];
    ecartees.noterEtat(ids[0], 'gonflee');
    ecartees.noterImport(ids.map((id) => ({ id, etat: 'bonne' })));
    baseIllisible();
    await echouer();
    expect([...attente]).toEqual(avant);
  });

  it('importée gonflée, remise bonne avant la première lecture de la liste : pas écartée', async () => {
    const { ids, ecartees, attente, baseIllisible, echouer } = await preparer(2);
    const avant = [...attente];
    ecartees.noterImport([{ id: ids[0], etat: 'gonflee' }, { id: ids[1], etat: 'bonne' }]);
    ecartees.noterEtat(ids[0], 'bonne');
    baseIllisible();
    await echouer();
    expect([...attente]).toEqual(avant);
  });

  it('batterie ajoutée et chargée depuis, première mise à jour en échec au milieu : jamais écartée', async () => {
    const { ids, creer, ecartees, telephone, comptees, stockage, baseIllisible, echouer } = await preparer(2);
    ecartees.noterImport(ids.map((id) => ({ id, etat: 'bonne' })));
    const ajoutee = await creer('HGFEDCBA');
    let ecrits = 0;
    telephone.repondre = (geste) => (geste === 'planifier' && ++ecrits > 3 ? 'refus' : undefined);
    await echouer();
    telephone.repondre = () => {};
    const attendu = stockage();
    expect(comptees()).toContain(ajoutee);
    baseIllisible();
    await echouer();
    expect(stockage()).toEqual(attendu);
  });

  it('pendant une mise à jour en cours : c’est la suivante qui écarte les identifiants disparus', async () => {
    const { ids, ecartees, telephone, comptees, journal, baseIllisible, echouer, replanifier } = await preparer(2);
    telephone.repondre = (geste) => {
      if (geste === 'estAutorise') ecartees.noterImport([{ id: ids[1], etat: 'bonne' }]);
    };
    await replanifier();
    expect(comptees()).toHaveLength(2);
    expect(journal.filter((geste) => geste === 'lister')).toHaveLength(1);
    telephone.repondre = () => {};
    baseIllisible();
    await echouer();
    expect(comptees()).toEqual([ids[1]]);
  });

  it('remplacé par un autre import en pleine mise à jour : seul le dernier compte', async () => {
    const { ids, ecartees, telephone, comptees, baseIllisible, echouer } = await preparer(2);
    ecartees.noterImport([{ id: ids[1], etat: 'bonne' }]);
    telephone.repondre = (geste) => {
      if (geste === 'lister') ecartees.noterImport([{ id: ids[0], etat: 'bonne' }]);
    };
    baseIllisible();
    await echouer();
    telephone.repondre = () => {};
    await echouer();
    expect(comptees()).toEqual([ids[0]]);
  });

  it.each([1, 2])('liste refusée %i fois, rendue ensuite : les identifiants disparus sont écartés à ce moment-là', async (refus) => {
    const { ids, ecartees, telephone, comptees, echouer } = await preparer(2);
    ecartees.noterImport([{ id: ids[1], etat: 'bonne' }]);
    let demandes = 0;
    telephone.repondre = (geste) => ((geste === 'lister' && ++demandes <= refus) || geste === 'planifier' ? 'refus' : undefined);
    await echouer();
    expect(comptees()).not.toContain(ids[0]);
  });
});

/** Tirage reproductible. */
const tirage = (graine: number) => (n: number) => (graine = (graine * 48271) % 2147483647) % n;

it('gestes, pannes, imports et arrêts au hasard : jamais une écartée dans un rappel de stockage, sauf double panne acceptée', async () => {
  const hasard = tirage(52);
  const vus = { echecs: 0, corriges: 0, arrets: 0, imports: 0, acceptes: 0 };
  for (let suite = 0; suite < 60; suite++) {
    const p = await preparer(3);
    let appli: ReturnType<typeof p.ouvrir> = p;
    /** Arrêt avant la mise à jour, puis aucune base lue : seul cas accepté par la fiche. */
    let perdue = false;
    for (let geste = 0; geste < 14; geste++) {
      jest.restoreAllMocks();
      const id = p.ids[hasard(3)];
      const etat = (['bonne', 'a_surveiller', 'gonflee', 'retiree'] as const)[hasard(4)];
      const action = hasard(5);
      if (action < 3) {
        const question = await p.depots.batteries.changerEtat(id, etat);
        if (question) await p.depots.batteries.changerEtat(id, etat, question);
        appli.ecartees.noterEtat(id, etat);
      } else if (action === 3) {
        appli.ecartees.noterImport((await p.depots.batteries.lister()).lignes);
        vus.imports++;
      } else await p.depots.batteries.marquerChargee(id).catch(() => {});
      p.horloge.maintenant = new Date(p.horloge.maintenant.getTime() + hasard(12) * MS_PAR_HEURE);
      if (hasard(6) === 0) {
        appli = p.ouvrir();
        perdue = true;
        vus.arrets++;
      }

      const panne = hasard(6);
      const lister = jest.spyOn(p.depots.batteries, 'lister');
      if (panne === 0) lister.mockRejectedValue(new Error('panne'));
      else if (panne === 1) jest.spyOn(p.depots.reglages, 'lire').mockRejectedValue(new Error('panne'));
      const refuses = hasard(3);
      p.telephone.repondre = (demande) =>
        (demande === 'planifier' && refuses > 0 && hasard(3) < refuses) || (demande === 'estAutorise' && panne === 2) ? 'refus' : undefined;
      const reussie = await appli.replanifier().then(() => true, () => false);
      if (panne !== 0) perdue = false;
      if (!reussie) vus.echecs++;
      jest.restoreAllMocks();

      const ecartees = (await p.depots.batteries.lister()).lignes.filter((b) => b.etat === 'gonflee' || b.etat === 'retiree').map((b) => b.id);
      const fautifs = p.comptees().filter((compte) => ecartees.includes(compte));
      if (perdue) vus.acceptes++;
      else expect(fautifs).toEqual([]);
      if (!reussie && ecartees.length > 0 && p.stockage().length > 0) vus.corriges++;
      for (const { batteries, corps: texte } of p.stockage()) expect(Number(/^\d+/.exec(texte)![0])).toBe(batteries!.length);
    }
    p.telephone.repondre = () => {};
    await appli.replanifier();
    const obtenus = [...p.attente].sort();
    p.attente.clear();
    await p.ouvrir().replanifier();
    expect(obtenus.filter(([cle]) => cle !== AUTRE)).toEqual([...p.attente].sort());
  }
  expect(Math.min(...Object.values(vus))).toBeGreaterThan(10);
});
