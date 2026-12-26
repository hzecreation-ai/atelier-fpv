import type { BaseSql } from '@/donnees/base';
import { creerDepots, type Contexte } from '@/donnees/depots';
import { ErreurLigneIllisible } from '@/donnees/tables';
import { chargeeDepuis } from '@/domaine/batteries/charge';
import { compterCycles, dernierCycle } from '@/domaine/batteries/cycles';
import { planifierRappels } from '@/domaine/batteries/rappels';

import { compterLignes, creerDepotsDeTest } from '../baseSqlJs';

type Action = 'chargee' | 'stockage' | '+1' | '-1';

let base: BaseSql;
let contexte: Contexte;
let depots: ReturnType<typeof creerDepots>;
let id: string;
/** Heure rendue aux dépôts ; chaque test la règle. */
let horloge: string;

const heure = (h: number) => new Date(Date.UTC(2026, 11, 21, h)).toISOString();

beforeEach(async () => {
  ({ base, contexte } = await creerDepotsDeTest());
  horloge = heure(0);
  contexte = { ...contexte, maintenant: () => horloge };
  depots = creerDepots(contexte);
  ({ id } = await depots.batteries.creer({ code: 'AAAAAAAA', numero: 'B-01', s: 6, capacite_mah: 1100 }));
});

const marque = async (batterieId = id) => (await depots.batteries.lire(batterieId))!.chargee_depuis;

async function agir(action: Action, batterieId = id) {
  if (action === '+1') await depots.cycles.ajouter(batterieId);
  else if (action === '-1') await depots.cycles.annulerDernier(batterieId);
  else if (action === 'chargee') await depots.batteries.marquerChargee(batterieId);
  else await depots.batteries.marquerEnStockage(batterieId);
}

/** Une action par heure, à partir de 8 h. */
async function rejouer(actions: Action[], batterieId = id) {
  for (const [i, action] of actions.entries()) {
    horloge = heure(8 + i);
    await agir(action, batterieId);
  }
}

/** Les listes des dépôts, données telles quelles au domaine, doivent redonner ce qui est en base. */
async function verifierAccord(batterieId = id) {
  const cycles = await depots.cycles.lister(batterieId);
  const evenements = await depots.batteries.listerEvenements(batterieId);
  expect(await marque(batterieId)).toBe(chargeeDepuis(evenements, cycles, batterieId));
  expect(await depots.cycles.compter(batterieId)).toBe(compterCycles(cycles, batterieId));
}

describe('marque « chargée » : cas du PO (réponse 4 du ticket 010)', () => {
  it.each<[Action[], string | null]>([
    [['chargee'], heure(8)],
    [['chargee', '+1'], null],
    [['chargee', '+1', '-1'], heure(8)],
    [['chargee', '+1', 'chargee', '-1'], heure(10)],
    [['chargee', '+1', 'stockage', '-1'], null],
    [['chargee', '+1', '+1', '-1'], null],
    [['chargee', '+1', '+1', '-1', '-1'], heure(8)],
    [['chargee', '-1'], heure(8)],
  ])('%j → %s', async (actions, attendu) => {
    await rejouer(actions);
    expect(await marque()).toBe(attendu);
    await verifierAccord();
  });

  it('« +1 » et « -1 » n’écrivent aucun événement', async () => {
    await rejouer(['chargee', '+1', '-1']);
    expect(await compterLignes(base, 'evenement_batterie')).toBe(1);
  });

  it('ne touche pas à une autre batterie', async () => {
    const autre = await depots.batteries.creer({ code: 'BBBBBBBB', numero: 'B-02', s: 6, capacite_mah: 1100 });
    await rejouer(['chargee'], autre.id);
    await rejouer(['chargee', '+1']);
    expect(await marque(autre.id)).toBe(heure(8));
  });

  it('suit un simple compteur sur toutes les suites de 4 actions', async () => {
    const ACTIONS: Action[] = ['chargee', 'stockage', '+1', '-1'];
    for (let n = 0; n < 4 ** 4; n += 1) {
      const actions = Array.from({ length: 4 }, (_, i) => ACTIONS[Math.floor(n / 4 ** i) % 4]!);
      const code = `T${String(n).padStart(7, '0')}`;
      const { id: b } = await depots.batteries.creer({ code, numero: code, s: 6, capacite_mah: 1100 });
      await rejouer(actions, b);
      let attendu: string | null = null;
      let cyclesDepuis = 0;
      actions.forEach((action, i) => {
        if (action === '+1') cyclesDepuis += 1;
        else if (action === '-1') cyclesDepuis = Math.max(0, cyclesDepuis - 1);
        else {
          attendu = action === 'chargee' ? heure(8 + i) : null;
          cyclesDepuis = 0;
        }
      });
      expect([actions, await marque(b)]).toEqual([actions, cyclesDepuis === 0 ? attendu : null]);
    }
  });
});

describe('dates égales ou écrites autrement', () => {
  it.each<[Action[], string | null]>([
    [['chargee', 'stockage'], null],
    [['stockage', 'chargee'], '2026-12-21T08:00:00.001Z'], // 1 ms après le stockage (ticket 037)
    [['chargee', '+1'], null], // « +1 » est daté 1 ms après la charge (ticket 037)
    [['chargee', '+1', '-1'], heure(8)],
  ])('%j à la même date → %s', async (actions, attendu) => {
    horloge = heure(8);
    for (const action of actions) await agir(action);
    expect(await marque()).toBe(attendu);
    await verifierAccord();
  });

  // Un test par première action : 4 × 256 suites, soit les 1 024 suites possibles, chacun bien sous le délai de 5 s (BUG-010).
  const ACTIONS: Action[] = ['chargee', 'stockage', '+1', '-1'];
  it.each([
    ['figée (même milliseconde)', 0] as const,
    ['qui recule', -1] as const,
  ].flatMap(([nom, pas]) => ACTIONS.map((premiere, reste) => [nom, premiere, pas, reste] as const)))(
    'horloge %s : la dernière action l’emporte sur toutes les suites de 5 actions commençant par « %s »', async (_nom, _premiere, pas, reste) => {
      let vues = 0;
      for (let n = reste; n < 4 ** 5; n += 4) {
        const actions = Array.from({ length: 5 }, (_, i) => ACTIONS[Math.floor(n / 4 ** i) % 4]!);
        const code = `T${String(n).padStart(7, '0')}`;
        const { id: b } = await depots.batteries.creer({ code, numero: code, s: 6, capacite_mah: 1100 });
        let charge: string | null = null;
        let cyclesDepuis = 0;
        for (const [i, action] of actions.entries()) {
          horloge = heure(20 + i * pas);
          await agir(action, b);
          if (action === '+1') cyclesDepuis += 1;
          else if (action === '-1') cyclesDepuis = Math.max(0, cyclesDepuis - 1);
          else {
            charge = action === 'chargee' ? await marque(b) : null;
            cyclesDepuis = 0;
            if ((charge !== null) !== (action === 'chargee')) expect([actions, i, charge]).toEqual([actions, i, action]);
          }
          // `expect` seulement en cas d'écart : 1 280 comparaisons par test (BUG-010).
          const [obtenue, attendue] = [await marque(b), cyclesDepuis === 0 ? charge : null];
          if (obtenue !== attendue) expect([actions, i, obtenue]).toEqual([actions, i, attendue]);
          vues += 1;
        }
      }
      // Sans quoi une boucle vide passerait en silence.
      expect(vues).toBe(256 * 5);
    },
  );

  it('« -1 » annule le dernier cycle enregistré, celui que désigne le domaine', async () => {
    await depots.cycles.ajouter(id);
    const second = await depots.cycles.ajouter(id);
    expect(dernierCycle(await depots.cycles.lister(id), id)).toEqual(second);
    expect((await depots.cycles.annulerDernier(id))!.id).toBe(second.id);
  });

  it('« -1 » compare des instants, pas des textes (données importées)', async () => {
    const inserer = (cycle: string, date: string) =>
      base.executer('INSERT INTO cycle (id, batterie_id, date) VALUES (?, ?, ?)', [cycle, id, date]);
    await inserer('recent', '2026-12-21T10:00:00Z');
    await inserer('ancien', '2026-12-21T11:00:00+02:00'); // 9 h UTC
    expect((await depots.cycles.annulerDernier(id))!.id).toBe('recent');
  });
});

describe('marquerChargee avec une date passée', () => {
  it.each<Action>(['+1', 'stockage'])('antérieure à « %s » : notée, mais la batterie reste non chargée', async (action) => {
    await rejouer([action]);
    horloge = heure(12);
    await depots.batteries.marquerChargee(id, heure(7));
    expect(await marque()).toBeNull();
    expect((await depots.batteries.listerEvenements(id)).some((e) => e.type === 'chargee')).toBe(true);
    await verifierAccord();
  });

  it('antérieure à un cycle : « -1 » lui rend sa date', async () => {
    await rejouer(['+1']);
    await depots.batteries.marquerChargee(id, heure(7));
    await depots.cycles.annulerDernier(id);
    expect(await marque()).toBe(heure(7));
  });

  it('postérieure au dernier cycle : chargée depuis cette date, rangée en UTC', async () => {
    await rejouer(['+1']);
    horloge = heure(12);
    await depots.batteries.marquerChargee(id, '2026-12-21T11:00:00+01:00');
    expect(await marque()).toBe(heure(10));
  });

  it('illisible : refusée, rien n’est noté', async () => {
    await expect(depots.batteries.marquerChargee(id, 'hier')).rejects.toThrow(RangeError);
    expect(await compterLignes(base, 'evenement_batterie')).toBe(0);
  });
});

describe('échec au milieu : ni cycle ni marque modifiés', () => {
  const photo = async () => [
    await base.lire('SELECT * FROM batterie ORDER BY rowid'),
    await base.lire('SELECT * FROM cycle ORDER BY rowid'),
    await base.lire('SELECT * FROM evenement_batterie ORDER BY rowid'),
  ];
  /** Fait échouer la dernière écriture, celle de la marque. */
  const provoquerPanne = () =>
    base.executerScript(
      "CREATE TRIGGER panne BEFORE UPDATE OF chargee_depuis ON batterie BEGIN SELECT RAISE(ABORT, 'panne'); END",
    );

  it.each<[Action[], Action]>([
    [['chargee'], '+1'],
    [['chargee', '+1'], '-1'],
    [['chargee'], 'stockage'],
    [['stockage'], 'chargee'],
  ])('après %j, « %s »', async (avant, action) => {
    await rejouer(avant);
    horloge = heure(20);
    const etatAvant = await photo();
    await provoquerPanne();
    await expect(agir(action)).rejects.toThrow('panne');
    expect(await photo()).toEqual(etatAvant);
    // La base reste utilisable, et la même action réussit une fois la panne levée.
    await base.executerScript('DROP TRIGGER panne');
    await agir(action);
    await verifierAccord();
  });

  it('dans une transaction plus large : cycle et marque sont annulés avec le reste', async () => {
    await rejouer(['chargee']);
    horloge = heure(20);
    const etatAvant = await photo();
    await expect(
      depots.enTransaction(async (tx) => {
        await tx.cycles.ajouter(id);
        expect((await tx.batteries.lire(id))!.chargee_depuis).toBeNull();
        throw new Error('suite impossible');
      }),
    ).rejects.toThrow('suite impossible');
    expect(await photo()).toEqual(etatAvant);
  });
});

describe('sécurité : état de batterie inconnu', () => {
  const ILLISIBLE = { table: 'batterie', colonne: 'etat' };

  /** Écrit un état inconnu malgré la contrainte, comme le ferait un fichier endommagé. */
  async function abimerEtat(etat = 'Gonflée') {
    await base.executerScript('PRAGMA ignore_check_constraints = ON');
    await base.executer('UPDATE batterie SET etat = ? WHERE id = ?', [etat, id]);
    await base.executerScript('PRAGMA ignore_check_constraints = OFF');
  }

  it.each(['Gonflée', '', 'bonne '])('état « %s » : écarté des listes, signalé, jamais rappelé', async (etat) => {
    const saine = await depots.batteries.creer({ code: 'BBBBBBBB', numero: 'B-02', s: 6, capacite_mah: 1100 });
    const quad = await depots.quads.creer({ nom: 'Q' });
    for (const batterieId of [id, saine.id]) {
      await depots.batteriesQuads.associer(batterieId, quad.id);
      await depots.batteries.marquerChargee(batterieId);
    }
    await abimerEtat(etat);

    const lecture = await depots.batteries.lister();
    expect(lecture.lignes.map((b) => b.id)).toEqual([saine.id]);
    // Son numéro, son code, sa charge et ses cycles restent lisibles : l'écran la nomme, et rien n'est repris deux fois.
    expect(lecture.illisibles).toEqual([
      {
        ...ILLISIBLE,
        id,
        numero: 'B-01',
        code: 'AAAAAAAA',
        chargee_depuis: expect.stringMatching(/^\d{4}-/),
        nombre_cycles: 0,
        cree_le: expect.any(String),
      },
    ]);
    expect(await depots.batteriesQuads.batteriesDuQuad(quad.id)).toMatchObject({
      lignes: [{ id: saine.id }],
      illisibles: [{ ...ILLISIBLE, id }],
    });

    const rappels = planifierRappels({
      batteries: lecture.lignes,
      maintenant: new Date(horloge),
      joursAvantRappel: null,
      fuseau: {
        versLocal: (ms) => ({ jour: Math.floor(ms / 864e5), heure_ms: ms % 864e5 }),
        versInstant: ({ jour, heure_ms }) => jour * 864e5 + heure_ms,
      },
    });
    expect(rappels).not.toHaveLength(0);
    expect(rappels.flatMap((r) => r.batterieIds)).not.toContain(id);
  });

  it('fiche et scan : erreur nommée, pas « introuvable »', async () => {
    await abimerEtat();
    await expect(depots.batteries.lire(id)).rejects.toThrow(ErreurLigneIllisible);
    await expect(depots.batteries.trouverParCode('AAAAAAAA')).rejects.toThrow(ErreurLigneIllisible);
  });

  it('les cycles restent notés, et choisir un état répare la batterie', async () => {
    await rejouer(['chargee']);
    await abimerEtat();
    horloge = heure(9);
    await depots.cycles.ajouter(id);
    await depots.batteries.changerEtat(id, 'gonflee');
    expect(await depots.batteries.lire(id)).toMatchObject({ etat: 'gonflee', chargee_depuis: null });
  });
});
