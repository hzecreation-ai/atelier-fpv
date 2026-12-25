/**
 * Marque « chargée » en base (ticket 035, revue + QA) : suites d'actions au hasard comparées à un
 * modèle écrit à part, panne à chaque étape, sécurité des rappels. Graines fixes.
 */
import { creerBaseSql, type BaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots, type Contexte, type Depots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import { ETATS_BATTERIE } from '@/domaine/modele/batterie';

import { creerDepotsDeTest, creerMoteurSqlJs } from '../baseSqlJs';

const HEURE_MS = 3_600_000;
const JOUR_MS = 24 * HEURE_MS;
const T0 = Date.UTC(2026, 11, 21, 8);
const iso = (ms: number) => new Date(ms).toISOString();

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / JOUR_MS), heure_ms: ms % JOUR_MS }),
  versInstant: ({ jour, heure_ms }) => jour * JOUR_MS + heure_ms,
};

/** Générateur pseudo-aléatoire à graine (mulberry32). */
function creerHasard(graine: number) {
  let a = graine;
  const reel = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  return {
    entier: (n: number) => Math.floor(reel() * n),
    parmi: <T>(liste: readonly T[]): T => liste[Math.floor(reel() * liste.length)]!,
  };
}

const batterie = (n: number) => ({
  code: `T${String(n).padStart(7, '0')}`,
  numero: `B-${n}`,
  s: 6,
  capacite_mah: 1100,
});

const photo = async (base: BaseSql) => [
  await base.lire('SELECT * FROM batterie ORDER BY rowid'),
  await base.lire('SELECT * FROM cycle ORDER BY rowid'),
  await base.lire('SELECT * FROM evenement_batterie ORDER BY rowid'),
];

/** Modèle tenu à jour action par action, sans relire d'historique ni appeler le domaine. */
class Modele {
  private marquage = { chargee: false, a: -Infinity };
  /** Cycles comptés, du plus ancien au plus récent ; à date égale, dans l'ordre de saisie. */
  private cycles: number[] = [];

  marquer(chargee: boolean, a: number) {
    if (a >= this.marquage.a) this.marquage = { chargee, a };
  }
  plusUn(a: number) {
    const rang = this.cycles.findIndex((autre) => autre > a);
    this.cycles.splice(rang === -1 ? this.cycles.length : rang, 0, a);
  }
  moinsUn() {
    this.cycles.pop();
  }
  get nombre() {
    return this.cycles.length;
  }
  get chargeeDepuis(): string | null {
    const { chargee, a } = this.marquage;
    return chargee && (this.cycles.at(-1) ?? -Infinity) <= a ? iso(a) : null;
  }
}

describe('suites d’actions au hasard, comparées au modèle', () => {
  it('300 suites de 25 actions sur 2 batteries, horloge instable, dates passées, égales et futures', async () => {
    const hasard = creerHasard(35);
    const { base, contexte } = await creerDepotsDeTest();
    let horloge = T0;
    const depots = creerDepots({ ...contexte, maintenant: () => iso(horloge) });
    let chargees = 0;
    let nonChargees = 0;

    for (let suite = 0; suite < 300; suite += 1) {
      horloge = T0;
      const parc: { id: string; modele: Modele }[] = [];
      for (const n of [2 * suite, 2 * suite + 1]) {
        parc.push({ id: (await depots.batteries.creer(batterie(n))).id, modele: new Modele() });
      }
      const journal: string[] = [];
      for (let i = 0; i < 25; i += 1) {
        // L'heure avance, reste la même, ou recule (téléphone remis à l'heure).
        horloge += hasard.parmi([1, 1, 1, 0, 0, -3]) * HEURE_MS;
        const { id, modele } = hasard.parmi(parc);
        const action = hasard.parmi(['+1', '+1', '-1', 'chargee', 'chargee le', 'stockage'] as const);
        const depuis = horloge + (hasard.entier(9) - 4) * HEURE_MS;
        const agir = async (d: Depots) => {
          if (action === '+1') await d.cycles.ajouter(id);
          else if (action === '-1') await d.cycles.annulerDernier(id);
          else if (action === 'chargee') await d.batteries.marquerChargee(id);
          else if (action === 'chargee le') await d.batteries.marquerChargee(id, iso(depuis));
          else await d.batteries.marquerEnStockage(id);
        };
        const mode = hasard.parmi(['seule', 'seule', 'groupée', 'annulée'] as const);
        journal.push(`${parc[0]!.id === id ? 'A' : 'B'} ${action} (${mode}) à ${iso(horloge)}, depuis ${iso(depuis)}`);
        if (mode === 'annulée') {
          const echec = depots.enTransaction(async (tx) => {
            await agir(tx);
            throw new Error('suite impossible');
          });
          await expect(echec).rejects.toThrow('suite impossible');
        } else {
          await (mode === 'groupée' ? depots.enTransaction(agir) : agir(depots));
          if (action === '+1') modele.plusUn(horloge);
          else if (action === '-1') modele.moinsUn();
          else if (action === 'stockage') modele.marquer(false, horloge);
          else modele.marquer(true, action === 'chargee' ? horloge : depuis);
        }
        for (const { id: b, modele: m } of parc) {
          const enBase = { marque: (await depots.batteries.lire(b))!.chargee_depuis, cycles: await depots.cycles.compter(b) };
          expect({ journal, ...enBase }).toEqual({ journal, marque: m.chargeeDepuis, cycles: m.nombre });
          if (enBase.marque) chargees += 1;
          else nonChargees += 1;
        }
      }
    }
    // Le tirage passe bien par les deux cas.
    expect(Math.min(chargees, nonChargees)).toBeGreaterThan(2_000);
    expect(await base.lire('PRAGMA foreign_key_check')).toEqual([]);
  }, 60_000);
});

describe('panne à chaque étape', () => {
  /** Dépôts dont le moteur échoue juste avant la n-ième opération (retours arrière exceptés). */
  async function creerAvecPanne() {
    const moteur = await creerMoteurSqlJs();
    let restantes = Infinity;
    const compter = () => {
      restantes -= 1;
      if (restantes === 0) throw new Error('panne');
    };
    const fragile: MoteurSql = {
      executer: async (sql, p) => (compter(), moteur.executer(sql, p)),
      lire: async (sql, p) => (compter(), moteur.lire(sql, p)),
      executerScript: async (sql) => {
        if (!sql.startsWith('ROLLBACK')) compter();
        await moteur.executerScript(sql);
      },
    };
    const base = creerBaseSql(fragile);
    await base.executerScript('PRAGMA foreign_keys = ON');
    await appliquerMigrations(base);
    let ids = 0;
    let secondes = 0;
    const depots = creerDepots({
      base,
      nouvelId: () => `id-${++ids}`,
      maintenant: () => iso(T0 + 1000 * secondes++),
    });
    return { base, depots, preparerPanne: (n: number) => void (restantes = n) };
  }

  type Operation = (d: Depots, id: string) => Promise<unknown>;
  type OperationComplete = (d: ReturnType<typeof creerDepots>, id: string) => Promise<unknown>;
  const plusUn: Operation = (d, id) => d.cycles.ajouter(id);
  const moinsUn: Operation = (d, id) => d.cycles.annulerDernier(id);
  const charger: Operation = (d, id) => d.batteries.marquerChargee(id);
  const stocker: Operation = (d, id) => d.batteries.marquerEnStockage(id);

  // Étapes attendues : ouverture, lectures et écritures, validation.
  it.each<[string, Operation[], OperationComplete, number]>([
    ['+1', [charger], plusUn, 6],
    ['-1', [charger, plusUn], moinsUn, 7],
    ['chargée', [stocker], charger, 7],
    ['stockage', [charger], stocker, 7],
    ['+1 dans une transaction plus large', [charger], (d, id) => d.enTransaction((tx) => plusUn(tx, id)), 8],
    [
      'stockage puis +1 puis -1 dans une transaction plus large',
      [charger],
      (d, id) =>
        d.enTransaction(async (tx) => {
          await stocker(tx, id);
          await plusUn(tx, id);
          await moinsUn(tx, id);
        }),
      22,
    ],
  ])('« %s » : rien n’est écrit', async (_nom, avant, operation, etapes) => {
    const { base, depots, preparerPanne } = await creerAvecPanne();
    const { id } = await depots.batteries.creer(batterie(1));
    for (const action of avant) await action(depots, id);
    const etatAvant = await photo(base);
    for (let n = 1; n <= etapes; n += 1) {
      preparerPanne(n);
      await expect(operation(depots, id)).rejects.toThrow('panne');
      preparerPanne(Infinity);
      expect([n, await photo(base)]).toEqual([n, etatAvant]);
    }
    // Aucune étape oubliée : une panne prévue plus loin n'est jamais atteinte.
    preparerPanne(etapes + 1);
    await operation(depots, id);
    preparerPanne(Infinity);
    expect(await photo(base)).not.toEqual(etatAvant);
  });

  it('erreur rattrapée dans une transaction plus large : l’action ratée disparaît, le reste est gardé', async () => {
    const { base, depots } = await creerAvecPanne();
    const { id } = await depots.batteries.creer(batterie(1));
    await charger(depots, id);
    await base.executerScript(
      "CREATE TRIGGER panne BEFORE UPDATE OF chargee_depuis ON batterie BEGIN SELECT RAISE(ABORT, 'panne'); END",
    );
    const [, , evenements] = await photo(base);
    await depots.enTransaction(async (tx) => {
      await expect(plusUn(tx, id)).rejects.toThrow('panne');
      await expect(stocker(tx, id)).rejects.toThrow('panne');
      await tx.batteries.modifier(id, { nom: 'gardé' });
    });
    expect(await depots.batteries.lire(id)).toMatchObject({ nom: 'gardé', chargee_depuis: iso(T0 + 1000) });
    expect(await depots.cycles.compter(id)).toBe(0);
    expect((await photo(base))[2]).toEqual(evenements);
  });

  it('chaque opération ne passe que par la base de sa transaction', async () => {
    const { base, contexte } = await creerDepotsDeTest();
    const { id } = await creerDepots(contexte).batteries.creer(batterie(1));
    const interdit = () => Promise.reject(new Error('base globale utilisée'));
    const gardee: Contexte = {
      ...contexte,
      base: { executer: interdit, lire: interdit, executerScript: interdit, transaction: base.transaction },
    };
    const depots = creerDepots(gardee);
    for (const action of [charger, plusUn, moinsUn, stocker]) await action(depots, id);
    expect(await creerDepots(contexte).batteries.listerEvenements(id)).toHaveLength(2);
  });
});

describe('sécurité : de la base au rappel', () => {
  it('200 parcs au hasard : ni gonflée, ni retirée, ni état inconnu dans un rappel de stockage ; aucune batterie perdue', async () => {
    const hasard = creerHasard(350);
    const ETATS = ['bonne', 'a_surveiller', 'gonflee', 'retiree', 'Gonflée', 'gonflee ', ''] as const;
    const vues = { stockage: 0, gonflee: 0, illisibles: 0 };

    for (let parc = 0; parc < 200; parc += 1) {
      const { base, contexte } = await creerDepotsDeTest();
      let horloge = T0;
      const depots = creerDepots({ ...contexte, maintenant: () => iso(horloge) });
      const quad = await depots.quads.creer({ nom: 'Q' });
      const etats = new Map<string, string>();
      await base.executerScript('PRAGMA ignore_check_constraints = ON');
      for (let n = 0; n < 5; n += 1) {
        const { id } = await depots.batteries.creer(batterie(n));
        etats.set(id, hasard.parmi(ETATS));
        await depots.batteriesQuads.associer(id, quad.id);
        await base.executer('UPDATE batterie SET etat = ? WHERE id = ?', [etats.get(id)!, id]);
      }
      // Les actions viennent après : elles doivent rester possibles sur une batterie illisible.
      const chargees = new Set<string>();
      for (const id of etats.keys()) {
        horloge += HEURE_MS;
        await depots.batteries.marquerChargee(id);
        chargees.add(id);
        const suite = hasard.entier(4);
        horloge += HEURE_MS;
        if (suite === 0) await depots.cycles.ajouter(id);
        if (suite === 1) await depots.batteries.marquerEnStockage(id);
        if (suite <= 1) chargees.delete(id);
      }

      const lecture = await depots.batteries.lister();
      const duQuad = await depots.batteriesQuads.batteriesDuQuad(quad.id);
      const inconnues = [...etats].filter(([, etat]) => !(ETATS_BATTERIE as readonly string[]).includes(etat));
      for (const { lignes, illisibles } of [lecture, duQuad]) {
        expect([...lignes, ...illisibles].map((l) => l.id).sort()).toEqual([...etats.keys()].sort());
        expect(illisibles.map((l) => l.id).sort()).toEqual(inconnues.map(([id]) => id).sort());
      }

      const rappels = planifierRappels({
        batteries: lecture.lignes,
        maintenant: new Date(horloge),
        joursAvantRappel: null,
        fuseau: UTC,
      });
      const rappelees = (type: string) =>
        [...new Set(rappels.filter((r) => r.type === type).flatMap((r) => r.batterieIds))].sort();
      const attendues = (...admis: string[]) =>
        [...chargees].filter((id) => admis.includes(etats.get(id)!)).sort();
      expect(rappelees('stockage')).toEqual(attendues('bonne', 'a_surveiller'));
      expect(rappelees('gonflee')).toEqual(attendues('gonflee'));
      vues.stockage += rappelees('stockage').length;
      vues.gonflee += rappelees('gonflee').length;
      vues.illisibles += lecture.illisibles.length;
    }
    for (const total of Object.values(vues)) expect(total).toBeGreaterThan(50);
  }, 60_000);
});

/**
 * BUG-002 : une date enregistrée dans le futur (heure du téléphone avancée, puis corrigée) masque
 * les actions suivantes, et le rappel manque. À activer quand la règle du PO sera appliquée.
 */
describe.skip('BUG-002 : date enregistrée dans le futur', () => {
  type Action = (d: Depots, id: string) => Promise<unknown>;
  it.each<[string, Action]>([
    ['chargée', (d, id) => d.batteries.marquerChargee(id)],
    ['stockage', (d, id) => d.batteries.marquerEnStockage(id)],
    ['+1', (d, id) => d.cycles.ajouter(id)],
  ])('« %s » en 2030, heure corrigée, puis « chargée » : rappel dans les jours qui suivent', async (_nom, action) => {
    const { contexte } = await creerDepotsDeTest();
    let horloge = Date.UTC(2030, 0, 1);
    const depots = creerDepots({ ...contexte, maintenant: () => iso(horloge) });
    const { id } = await depots.batteries.creer(batterie(1));
    await action(depots, id);
    horloge = T0;
    await depots.batteries.marquerChargee(id);
    const { lignes } = await depots.batteries.lister();
    const [premier] = planifierRappels({
      batteries: lignes,
      maintenant: new Date(T0),
      joursAvantRappel: null,
      fuseau: UTC,
    });
    expect(premier?.moment).toBe('2026-12-23T18:00:00.000Z');
  });

  it('« chargée » en 2030, heure corrigée, puis « stockage » : plus chargée', async () => {
    const { contexte } = await creerDepotsDeTest();
    let horloge = Date.UTC(2030, 0, 1);
    const depots = creerDepots({ ...contexte, maintenant: () => iso(horloge) });
    const { id } = await depots.batteries.creer(batterie(1));
    await depots.batteries.marquerChargee(id);
    horloge = T0;
    await depots.batteries.marquerEnStockage(id);
    expect((await depots.batteries.lire(id))!.chargee_depuis).toBeNull();
  });
});
