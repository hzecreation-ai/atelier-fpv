/** Gonflée après l'import et chargée ici (BUG-042) : elle garde sa marque « chargée », donc son rappel quotidien. */
import { MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import { chargeeDepuis } from '@/domaine/batteries/charge';
import { planifierRappels } from '@/domaine/batteries/rappels';
import { ETATS_BATTERIE, type EtatBatterie } from '@/domaine/modele/batterie';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde } from '@/sauvegarde/import';

import {
  type Analyse, creerTelephone, type Donnees, importer, lireFichier, MAINTENANT, renommerBatterie, type Telephone, vider,
} from '../jeux/sauvegardes';
import reference from './reference-v1.json';

const [B] = reference.donnees.batteries;
const ID_ICI = 'ancien-id';
const AUTRE_CODE = 'HJKLMNP2';
/** Charge faite ici, après tout ce que contient la sauvegarde de référence. */
const CHARGE = '2026-12-20T10:00:00.000Z';
const APRES_CHARGE = '2026-12-22T10:00:00.000Z';
const APRES_CHARGE_1MS = '2026-12-22T10:00:00.001Z';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};

const evenement = (type: string, date: string, id = `f-${type}`) => ({ id, batterie_id: B.id, date, type, valeur: null });
const cycle = (date: string, annule = 0) => ({ ...reference.donnees.cycles[1], id: 'f-cycle', date, annule });

/** Fichier où B est dans cet état et n'est pas chargée : mise en stockage après sa charge, sauf autre historique. */
const nonChargee = (etat: string, historique: (d: Donnees) => void = (d) => void d.evenementsBatteries.push(evenement('stockage', '2026-01-05T10:00:00.000Z'))) =>
  lireFichier((d) => {
    Object.assign(d.batteries[0], { etat, chargee_depuis: null });
    historique(d);
  });

/** Téléphone où B est dans cet état, chargée à cette date. */
async function telephoneCharge(etat: EtatBatterie = 'gonflee', { depuis = CHARGE as string, modifier = (() => {}) as (d: Donnees) => void } = {}) {
  const telephone = await creerTelephone(lireFichier(modifier));
  const id = String((await vider(telephone.base)).batteries[0].id);
  await telephone.depots.batteries.marquerChargee(id, depuis);
  if (etat !== 'bonne') await telephone.depots.batteries.changerEtat(id, etat);
  return telephone;
}

const lire = async ({ depots }: Telephone, id = B.id) => (await depots.batteries.lire(id))!;
const charges = async ({ depots }: Telephone, id = B.id) =>
  (await depots.batteries.listerEvenements(id)).filter(({ type }) => type === 'chargee').map(({ date }) => date);
/** Batteries comptées par le rappel quotidien des gonflées. */
const rappelees = async ({ depots }: Telephone) =>
  planifierRappels({ batteries: (await depots.batteries.lister()).lignes, maintenant: new Date(MAINTENANT), joursAvantRappel: null, fuseau: UTC })
    .filter(({ type, heureQuotidienne }) => type === 'gonflee' && heureQuotidienne === 18)
    .flatMap(({ batterieIds }) => batterieIds);
/** La marque en base est celle que l'historique donne : le prochain recalcul ne la perdra pas. */
async function verifierAccord({ depots }: Telephone, id = B.id) {
  const historique = [await depots.batteries.listerEvenements(id), await depots.cycles.lister(id)] as const;
  expect(chargeeDepuis(...historique, id)).toBe((await depots.batteries.lire(id))!.chargee_depuis);
}
async function exporter({ depots }: Telephone): Promise<Analyse> {
  const { contenu } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: MAINTENANT, momentLocal: { jour: 20_812, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

describe.each<[string, (d: Donnees) => void]>([
  ['même identifiant', (d) => void (d.batteries[0].code = AUTRE_CODE)],
  ['même code de QR', (d) => renommerBatterie(d, B.id, ID_ICI)],
])('gonflée et chargée ici, non chargée dans le fichier (%s)', (_lien, modifier) => {
  it.each(ETATS_BATTERIE)('« %s » dans le fichier : gonflée, chargée à la date d’ici, rappel quotidien', async (etat) => {
    const telephone = await telephoneCharge('gonflee', { modifier });
    const analyse = nonChargee(etat);
    const resultat = await importer(telephone, analyse);
    expect(resultat).toMatchObject({ chargesGardees: [B.id], infosGardees: true });
    expect(await lire(telephone)).toMatchObject({ etat: 'gonflee', chargee_depuis: CHARGE, modifie_le: MAINTENANT });
    expect(await rappelees(telephone)).toContain(B.id);
    await verifierAccord(telephone);
    // Le fichier n'est pas une copie fidèle du téléphone : une nouvelle sauvegarde est demandée.
    expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
    // Un seul marquage en plus ; ni cycle ni mesure inventés.
    const [obtenu, seul] = [await vider(telephone.base), await vider((await creerTelephone(analyse)).base)];
    const marquages = (d: Donnees) => d.evenementsBatteries.filter(({ type }) => type !== 'etat');
    expect(marquages(obtenu)).toEqual([...marquages(seul), { ...evenement('chargee', CHARGE), id: expect.stringMatching(/^neuf-/) }]);
    for (const table of ['cycles', 'resistancesInternes', 'batteriesQuads'] as const) expect(obtenu[table]).toEqual(seul[table]);
  });
});

it('gonflée des deux côtés, historique compris : seule la charge est gardée, et la date de sauvegarde est effacée', async () => {
  const telephone = await telephoneCharge();
  const analyse = nonChargee('gonflee', (d) => {
    d.evenementsBatteries.push(evenement('stockage', '2026-01-05T10:00:00.000Z'), { ...evenement('etat', '2026-01-06T10:00:00.000Z'), valeur: 'gonflee' });
  });
  expect(await importer(telephone, analyse)).toMatchObject({ etats: { gardes: [] }, chargesGardees: [B.id], infosGardees: true });
  expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
});

/** Rend l'état de B illisible sur ce téléphone. */
const rendreIllisible = ({ base }: Telephone, id = B.id) =>
  base.executerScript(`PRAGMA ignore_check_constraints = ON; UPDATE batterie SET etat = 'Gonflée' WHERE id = '${id}'; PRAGMA ignore_check_constraints = OFF`);

describe('gonflée dans le fichier seulement, chargée ici et non chargée dans le fichier', () => {
  it.each(['bonne', 'a_surveiller', 'retiree', 'illisible'] as const)('« %s » ici : gonflée, chargée à la date d’ici, rappel quotidien', async (ici) => {
    const telephone = await telephoneCharge(ici === 'illisible' ? 'bonne' : ici);
    if (ici === 'illisible') await rendreIllisible(telephone);
    const analyse = nonChargee('gonflee');
    expect(await importer(telephone, analyse)).toMatchObject({ etats: { gardes: [] }, chargesGardees: [B.id], infosGardees: true });
    expect(await lire(telephone)).toMatchObject({ etat: 'gonflee', chargee_depuis: CHARGE });
    expect(await rappelees(telephone)).toContain(B.id);
    expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
    await verifierAccord(telephone);
    await telephone.depots.cycles.ajouter(B.id);
    expect(await rappelees(telephone)).not.toContain(B.id);
    await telephone.depots.cycles.annulerDernier(B.id);
    expect(await rappelees(telephone)).toContain(B.id);
    // Second import : le même résultat, un seul marquage ajouté.
    await importer(telephone, analyse);
    expect(await charges(telephone)).toEqual([B.chargee_depuis, CHARGE]);
  });
});

describe('après l’import, la marque et le rappel suivent comme avant', () => {
  it.each<[string, (d: Donnees) => void, string]>([
    ['stockage plus ancien', (d) => void d.evenementsBatteries.push(evenement('stockage', '2026-01-05T10:00:00.000Z')), CHARGE],
    ['stockage plus récent que la charge d’ici', (d) => void d.evenementsBatteries.push(evenement('stockage', APRES_CHARGE)), APRES_CHARGE_1MS],
    ['cycle plus récent que la charge d’ici', (d) => void d.cycles.push(cycle(APRES_CHARGE)), APRES_CHARGE_1MS],
    ['stockage à la même date', (d) => void d.evenementsBatteries.push(evenement('stockage', CHARGE)), '2026-12-20T10:00:00.001Z'],
    ['stockage daté du futur', (d) => void d.evenementsBatteries.push(evenement('stockage', '2027-03-01T00:00:00.000Z')), '2027-03-01T00:00:00.001Z'],
    ['cycle annulé plus récent : ne compte pas', (d) => {
      d.evenementsBatteries = d.evenementsBatteries.filter((e) => e.batterie_id !== B.id);
      d.cycles.push(cycle(APRES_CHARGE, 1));
    }, CHARGE],
    ['aucun historique', (d) => {
      d.evenementsBatteries = d.evenementsBatteries.filter((e) => e.batterie_id !== B.id);
      d.cycles = d.cycles.filter((c) => c.batterie_id !== B.id);
    }, CHARGE],
  ])('%s', async (_cas, historique, attendu) => {
    const telephone = await telephoneCharge();
    const { batteries, cycles } = telephone.depots;
    await importer(telephone, nonChargee('bonne', historique));
    const etat = async () => [(await lire(telephone)).chargee_depuis, (await rappelees(telephone)).includes(B.id)];
    expect(await etat()).toEqual([attendu, true]);
    await verifierAccord(telephone);
    const nombre = await cycles.compter(B.id);

    await cycles.ajouter(B.id);
    expect(await etat()).toEqual([null, false]);
    await cycles.annulerDernier(B.id);
    expect(await etat()).toEqual([attendu, true]);
    expect(await cycles.compter(B.id)).toBe(nombre);
    await batteries.marquerEnStockage(B.id);
    expect(await etat()).toEqual([null, false]);
    await batteries.marquerChargee(B.id);
    expect((await etat())[1]).toBe(true);
    await batteries.changerEtat(B.id, 'retiree');
    expect(await rappelees(telephone)).not.toContain(B.id);
  });

  it('« -1 » juste après l’import, sur un cycle du fichier : elle reste chargée', async () => {
    const telephone = await telephoneCharge();
    await importer(telephone, nonChargee('bonne', (d) => void d.cycles.push(cycle(APRES_CHARGE))));
    expect(await telephone.depots.cycles.annulerDernier(B.id)).toMatchObject({ id: 'f-cycle' });
    expect((await lire(telephone)).chargee_depuis).toBe(APRES_CHARGE_1MS);
  });
});

describe('stabilité', () => {
  it.each<[string, (d: Donnees) => void]>([
    ['plus ancien', (d) => void d.evenementsBatteries.push(evenement('stockage', '2026-01-05T10:00:00.000Z'))],
    ['plus récent', (d) => void d.evenementsBatteries.push(evenement('stockage', APRES_CHARGE))],
  ])('même fichier importé trois fois (stockage %s) : même résultat, un seul marquage ajouté', async (_cas, historique) => {
    const telephone = await telephoneCharge();
    const analyse = nonChargee('bonne', historique);
    const sansId = async () => {
      const { evenementsBatteries, ...reste } = await vider(telephone.base);
      return { ...reste, evenementsBatteries: evenementsBatteries.map(({ id: _id, ...e }) => e) };
    };
    const premier = await importer(telephone, analyse);
    const contenu = await sansId();
    for (let fois = 0; fois < 2; fois += 1) {
      expect(await importer(telephone, analyse)).toEqual(premier);
      expect(await sansId()).toEqual(contenu);
    }
  });

  it('importer, exporter, réimporter ici ou sur un téléphone vide : rien ne change, plus rien à garder', async () => {
    const telephone = await telephoneCharge();
    await importer(telephone, nonChargee('gonflee', (d) => void d.cycles.push(cycle(APRES_CHARGE))));
    // Sans photo à exporter : la sauvegarde est complète.
    await telephone.base.executer('UPDATE quad SET photo_chemin = NULL');
    const analyse = await exporter(telephone);
    expect([analyse.dejaNotes, analyse.trouves]).toEqual([[], []]);
    const sansReglages = async (t: Telephone) => ({ ...(await vider(t.base)), reglages: [] });
    const avant = await sansReglages(telephone);
    expect(await importer(telephone, analyse)).toMatchObject({ chargesGardees: [], infosGardees: false });
    expect(await sansReglages(telephone)).toEqual(avant);
    const neuf = await creerTelephone(null);
    await importer(neuf, analyse);
    expect(await sansReglages(neuf)).toEqual(avant);
    expect(await rappelees(neuf)).toContain(B.id);
  });
});

describe('fichier qui dit déjà la batterie chargée', () => {
  it.each(ETATS_BATTERIE)('« %s » : la charge du fichier, rien d’ajouté', async (etat) => {
    const telephone = await telephoneCharge();
    expect(await importer(telephone, lireFichier((d) => void (d.batteries[0].etat = etat)))).toMatchObject({ chargesGardees: [] });
    expect(await lire(telephone)).toMatchObject({ etat: 'gonflee', chargee_depuis: B.chargee_depuis });
    expect(await charges(telephone)).toEqual([B.chargee_depuis]);
    expect(await rappelees(telephone)).toContain(B.id);
  });

  it('seulement par son historique, au même instant qu’ici : marque remise, pas de second marquage', async () => {
    const telephone = await telephoneCharge('gonflee', { depuis: B.chargee_depuis! });
    expect(await importer(telephone, nonChargee('bonne', () => {}))).toMatchObject({ chargesGardees: [B.id] });
    expect((await lire(telephone)).chargee_depuis).toBe(B.chargee_depuis);
    expect(await charges(telephone)).toEqual([B.chargee_depuis]);
    await verifierAccord(telephone);
  });

  it('seulement par son historique, rechargée ici depuis : la charge d’ici', async () => {
    const telephone = await telephoneCharge();
    await importer(telephone, nonChargee('bonne', () => {}));
    expect((await lire(telephone)).chargee_depuis).toBe(CHARGE);
    expect(await charges(telephone)).toEqual([B.chargee_depuis, CHARGE]);
    await verifierAccord(telephone);
  });

  it('date de charge illisible dans le fichier : la charge d’ici, et le manque reste noté', async () => {
    const telephone = await telephoneCharge();
    const analyse = lireFichier((d) => void (d.batteries[0].chargee_depuis = 'hier'));
    expect(analyse.trouves).toMatchObject([{ table: 'batteries', id: B.id, champ: 'chargee_depuis' }]);
    await importer(telephone, analyse);
    expect((await lire(telephone)).chargee_depuis).toBe(CHARGE);
  });
});

describe('batteries d’ici abîmées ou en double', () => {
  it.each(['hier soir', ''])('date de charge illisible ici (« %s ») : chargée, à la date de l’import', async (date) => {
    const telephone = await telephoneCharge();
    await telephone.base.executer('UPDATE batterie SET chargee_depuis = ? WHERE id = ?', [date, B.id]);
    await importer(telephone, nonChargee('bonne'));
    expect((await lire(telephone)).chargee_depuis).toBe(MAINTENANT);
    expect(await rappelees(telephone)).toContain(B.id);
    await verifierAccord(telephone);
  });

  it('autres champs abîmés ici : la marque est gardée quand même', async () => {
    const telephone = await telephoneCharge();
    await telephone.base.executerScript(
      `PRAGMA ignore_check_constraints = ON; UPDATE batterie SET capacite_mah = -1, numero = '', cree_le = 'x' WHERE id = '${B.id}'; PRAGMA ignore_check_constraints = OFF`,
    );
    await importer(telephone, nonChargee('bonne'));
    expect(await rappelees(telephone)).toContain(B.id);
  });

  it('état illisible ici, « Bonne » dans le fichier : rien ne dit qu’elle est gonflée, la charge du fichier est prise', async () => {
    const telephone = await telephoneCharge();
    await rendreIllisible(telephone);
    expect(await importer(telephone, nonChargee('bonne'))).toMatchObject({ chargesGardees: [] });
    expect(await lire(telephone)).toMatchObject({ etat: 'bonne', chargee_depuis: null });
  });

  const ANCIENNE = '2026-12-01T10:00:00.000Z';
  /** B par l'identifiant, ID_ICI par le code : état et charge de chacune sur le téléphone. */
  const deux = (parId: [string, string | null], parCode: [string, string | null]) =>
    creerTelephone(lireFichier((d) => {
      d.batteries.push({ ...d.batteries[0], id: ID_ICI, numero: 'B-900', etat: parCode[0], chargee_depuis: parCode[1] });
      Object.assign(d.batteries[0], { code: AUTRE_CODE, etat: parId[0], chargee_depuis: parId[1] });
    }));
  it.each<[string, [string, string | null], [string, string | null], string | null]>([
    ['gonflée chargée par l’identifiant', ['gonflee', CHARGE], ['bonne', null], CHARGE],
    ['gonflée chargée par le code', ['bonne', null], ['gonflee', CHARGE], CHARGE],
    ['l’une gonflée, l’autre chargée', ['gonflee', null], ['bonne', CHARGE], CHARGE],
    ['deux charges : la plus ancienne', ['gonflee', CHARGE], ['gonflee', ANCIENNE], ANCIENNE],
    ['aucune chargée', ['gonflee', null], ['bonne', null], null],
    ['aucune gonflée', ['retiree', CHARGE], ['bonne', CHARGE], null],
  ])('deux d’ici pour une du fichier, %s', async (_cas, parId, parCode, attendu) => {
    const telephone = await deux(parId, parCode);
    await importer(telephone, nonChargee('bonne'));
    expect((await lire(telephone)).chargee_depuis).toBe(attendu);
    expect((await rappelees(telephone)).includes(B.id)).toBe(attendu !== null);
    await verifierAccord(telephone);
  });

  it.each<[string, [string, string | null], [string, string | null], string | null]>([
    ['chargée par l’identifiant', ['bonne', CHARGE], ['bonne', null], CHARGE],
    ['chargée par le code', ['retiree', null], ['a_surveiller', CHARGE], CHARGE],
    ['deux charges : la plus ancienne', ['bonne', CHARGE], ['bonne', ANCIENNE], ANCIENNE],
    ['aucune chargée', ['bonne', null], ['retiree', null], null],
  ])('deux d’ici pour une gonflée du fichier, aucune gonflée ici, %s', async (_cas, parId, parCode, attendu) => {
    const telephone = await deux(parId, parCode);
    await importer(telephone, nonChargee('gonflee'));
    expect(await lire(telephone)).toMatchObject({ etat: 'gonflee', chargee_depuis: attendu });
    expect((await rappelees(telephone)).includes(B.id)).toBe(attendu !== null);
    await verifierAccord(telephone);
  });

  it.each<[EtatBatterie, string | null]>([['gonflee', CHARGE], ['bonne', null]])('deux d’ici, la chargée à l’état illisible, « %s » dans le fichier', async (fichier, attendu) => {
    const telephone = await deux(['bonne', null], ['bonne', CHARGE]);
    await rendreIllisible(telephone, ID_ICI);
    await importer(telephone, nonChargee(fichier));
    expect((await lire(telephone)).chargee_depuis).toBe(attendu);
  });

  it('deux charges ici, une seule lisible : la lisible', async () => {
    const telephone = await deux(['gonflee', CHARGE], ['gonflee', ANCIENNE]);
    await telephone.base.executer("UPDATE batterie SET chargee_depuis = 'hier' WHERE id = ?", [ID_ICI]);
    await importer(telephone, nonChargee('bonne'));
    expect((await lire(telephone)).chargee_depuis).toBe(CHARGE);
  });

  it('une d’ici pour deux du fichier : les deux restent chargées, chacune avec son marquage', async () => {
    const telephone = await telephoneCharge('gonflee', { modifier: (d) => {
      d.batteries = [{ ...d.batteries[0], code: String(d.batteries[1].code) }];
      for (const table of ['evenementsBatteries', 'resistancesInternes', 'batteriesQuads', 'cycles'] as const) {
        d[table] = d[table].filter((l) => l.batterie_id === B.id);
      }
    } });
    const autre = reference.donnees.batteries[1].id;
    expect(await importer(telephone, nonChargee('bonne'))).toMatchObject({ chargesGardees: [B.id, autre] });
    expect((await rappelees(telephone)).sort()).toEqual([B.id, autre].sort());
    for (const id of [B.id, autre]) await verifierAccord(telephone, id);
  });
});

describe('ce qui ne change pas', () => {
  const PAS_GONFLEES = ETATS_BATTERIE.filter((etat) => etat !== 'gonflee');
  it.each(PAS_GONFLEES.flatMap((ici) => PAS_GONFLEES.map((fichier) => [ici, fichier] as const)))(
    '« %s » et chargée ici, « %s » et non chargée dans le fichier : la charge du fichier', async (ici, fichier) => {
      const telephone = await telephoneCharge(ici);
      const analyse = nonChargee(fichier);
      expect(await importer(telephone, analyse)).toMatchObject({ chargesGardees: [] });
      expect((await lire(telephone)).chargee_depuis).toBeNull();
      expect(await charges(telephone)).toEqual(await charges(await creerTelephone(analyse)));
      expect(await rappelees(telephone)).not.toContain(B.id);
    },
  );

  it('gonflée et non chargée ici comme dans le fichier : non chargée', async () => {
    const telephone = await telephoneCharge();
    await telephone.depots.batteries.marquerEnStockage(B.id);
    expect(await importer(telephone, nonChargee('bonne'))).toMatchObject({ chargesGardees: [] });
    expect(await rappelees(telephone)).not.toContain(B.id);
  });

  it('batteries d’ici illisibles, pilote averti : rien à garder, l’import réussit', async () => {
    const telephone = await telephoneCharge();
    telephone.enPanne(/FROM batterie/);
    expect(await importer(telephone, nonChargee('bonne'), { piloteAvertiBaseIllisible: true })).toMatchObject({ etats: null, chargesGardees: [] });
    telephone.enPanne(null);
    expect((await lire(telephone)).chargee_depuis).toBeNull();
  });
});

it('marquée chargée entre la confirmation et l’import : elle le reste', async () => {
  const telephone = await creerTelephone(lireFichier((d) => void Object.assign(d.batteries[0], { etat: 'gonflee', chargee_depuis: null })));
  const marquage = telephone.depots.batteries.marquerChargee(B.id, CHARGE);
  const [resultat] = await Promise.all([importer(telephone, nonChargee('bonne')), marquage]);
  expect(resultat).toMatchObject({ chargesGardees: [B.id] });
  expect((await lire(telephone)).chargee_depuis).toBe(CHARGE);
});

it('panne pendant l’écriture du marquage : base identique à avant, puis import réussi', async () => {
  const telephone = await telephoneCharge();
  const avant = await vider(telephone.base);
  await telephone.base.executerScript(
    `CREATE TRIGGER panne BEFORE INSERT ON evenement_batterie WHEN NEW.type = 'chargee' AND NEW.date = '${CHARGE}' BEGIN SELECT RAISE(ABORT, 'disque plein'); END`,
  );
  await expect(importer(telephone, nonChargee('bonne'))).rejects.toThrow('disque plein');
  expect(await vider(telephone.base)).toEqual(avant);
  await telephone.base.executerScript('DROP TRIGGER panne');
  await importer(telephone, nonChargee('bonne'));
  expect(await rappelees(telephone)).toContain(B.id);
});
