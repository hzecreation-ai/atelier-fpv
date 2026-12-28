/** Après un import, une batterie qui a été gonflée ne redevient pas « Bonne » sans la question du 024b (BUG-020). */
import { confirmationEtat } from '@/domaine/batteries/etats';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import { creerDepots } from '@/donnees/depots';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde } from '@/sauvegarde/import';

import { creerTelephone, type Donnees, importer, lireFichier, MAINTENANT, renommerBatterie, vider } from '../jeux/sauvegardes';
import reference from './reference-v1.json';

const [B] = reference.donnees.batteries;

/** Fichier où B est dans cet état, sans trace d'un gonflement. */
const fichier = (etat: EtatBatterie, autre: (d: Donnees) => void = () => {}) =>
  lireFichier((d) => {
    d.batteries[0].etat = etat;
    d.evenementsBatteries = d.evenementsBatteries.filter(({ type, batterie_id }) => type !== 'etat' || batterie_id !== B.id);
    autre(d);
  });

/** États choisis sur le téléphone, import, états choisis ensuite : la question posée pour « Bonne ». */
async function questionApres(avant: EtatBatterie[], importe: EtatBatterie, ensuite: EtatBatterie[] = []) {
  const telephone = await creerTelephone(fichier('bonne'));
  const { batteries } = telephone.depots;
  for (const etat of avant) await batteries.changerEtat(B.id, etat);
  await importer(telephone, fichier(importe));
  for (const etat of ensuite) await batteries.changerEtat(B.id, etat);
  const { etat } = (await batteries.lire(B.id))!;
  expect(etat).toBe('retiree');
  return confirmationEtat(etat, 'bonne', await batteries.listerEvenements(B.id));
}

it('gonflée ici, « Bonne » dans le fichier, puis retirée : question', async () => {
  expect(await questionApres(['gonflee'], 'bonne', ['retiree'])).toBe('bat.etat.a_ete_gonflee');
});

it('jamais gonflée : aucune question', async () => {
  expect(await questionApres(['retiree'], 'bonne')).toBeNull();
});

it.each<[string, EtatBatterie[], EtatBatterie, EtatBatterie[]]>([
  ['gonflée puis retirée ici, vieux fichier où elle est bonne', ['gonflee', 'retiree'], 'bonne', []],
  ['gonflée puis retirée ici, retirée dans le fichier', ['gonflee', 'retiree'], 'retiree', []],
  ['gonflée ici, retirée dans le fichier, donc encore gonflée (BUG-041), puis retirée', ['gonflee'], 'retiree', ['retiree']],
  ['gonflée dans le fichier sans son historique, puis retirée', [], 'gonflee', ['retiree']],
])('BUG-020 : %s : question', async (_cas, avant, importe, ensuite) => {
  expect(await questionApres(avant, importe, ensuite)).toBe('bat.etat.a_ete_gonflee');
});

describe('trace ajoutée à l’historique', () => {
  const NOTEE = '2026-12-10T09:00:00.000Z';
  const ID_ICI = 'ancien-id';
  type Telephone = Awaited<ReturnType<typeof creerTelephone>>;
  const historique = async ({ depots }: Telephone, id = B.id) =>
    (await depots.batteries.listerEvenements(id)).filter((e) => e.type === 'etat').map((e) => [e.valeur, e.date]);
  const question = async ({ depots: { batteries } }: Telephone, id = B.id) =>
    confirmationEtat((await batteries.lire(id))!.etat, 'bonne', await batteries.listerEvenements(id));
  /** B dans cet état, notée gonflée à cette date. */
  async function telephoneGonfle(etat: EtatBatterie, date: string = NOTEE, modifier: (d: Donnees) => void = () => {}) {
    const telephone = await creerTelephone(fichier('bonne', modifier));
    const id = (await vider(telephone.base)).batteries[0].id as string;
    await telephone.base.executer("INSERT INTO evenement_batterie (id, batterie_id, date, type, valeur) VALUES ('g', ?, ?, 'etat', 'gonflee')", [id, date]);
    await telephone.base.executer('UPDATE batterie SET etat = ? WHERE id = ?', [etat, id]);
    return telephone;
  }

  it('gonflée puis retirée ici, « Bonne » dans le fichier : à sa date d’origine, avant « retirée »', async () => {
    const telephone = await telephoneGonfle('retiree');
    expect(await importer(telephone, fichier('bonne'))).toMatchObject({ infosGardees: true });
    expect(await historique(telephone)).toEqual([['gonflee', NOTEE], ['retiree', MAINTENANT]]);
  });

  it.each([['future', '2027-03-01T00:00:00.000Z'], ['illisible', 'hier']])('date %s : celle de l’import, toujours avant « retirée »', async (_cas, date) => {
    const telephone = await telephoneGonfle('retiree', date);
    await importer(telephone, fichier('bonne'));
    expect(await historique(telephone)).toEqual([['gonflee', MAINTENANT], ['retiree', MAINTENANT]]);
  });

  it('gonflée ici, « Bonne » dans le fichier : un seul événement', async () => {
    const telephone = await telephoneGonfle('gonflee');
    await importer(telephone, fichier('bonne'));
    expect(await historique(telephone)).toEqual([['gonflee', MAINTENANT]]);
  });

  it('redevenue « Bonne » ici après confirmation, « Retirée » dans le fichier : question', async () => {
    const telephone = await telephoneGonfle('bonne');
    await importer(telephone, fichier('retiree'));
    expect(await question(telephone)).toBe('bat.etat.a_ete_gonflee');
  });

  // « Retirée » : état gardé (BUG-041) ; « Gonflée » : trace. Un seul événement dans les deux cas.
  it.each(['retiree', 'gonflee'] as const)('« Gonflée » ici sans rien dans l’historique, « %s » dans le fichier : notée à la date de l’import', async (importe) => {
    const telephone = await telephoneGonfle('gonflee');
    await telephone.base.executer("DELETE FROM evenement_batterie WHERE id = 'g'", []);
    expect(await importer(telephone, fichier(importe))).toMatchObject({ infosGardees: true });
    expect(await historique(telephone)).toEqual([['gonflee', MAINTENANT]]);
  });

  it('déjà dans l’historique du fichier : rien d’ajouté, date de la sauvegarde gardée', async () => {
    const telephone = await telephoneGonfle('retiree');
    const autreDate = '2026-11-01T00:00:00.000Z';
    const analyse = fichier('retiree', (d) => void d.evenementsBatteries.push({ id: 'f', batterie_id: B.id, date: autreDate, type: 'etat', valeur: 'gonflee' }));
    expect(await importer(telephone, analyse)).toMatchObject({ infosGardees: false });
    expect(await historique(telephone)).toEqual([['gonflee', autreDate]]);
    expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBe(reference.exporteLe);
  });

  it('reconnue par son code seulement : question, sous l’identifiant du fichier', async () => {
    const telephone = await telephoneGonfle('retiree', NOTEE, (d) => renommerBatterie(d, B.id, ID_ICI));
    await importer(telephone, fichier('retiree'));
    expect(await historique(telephone)).toEqual([['gonflee', NOTEE]]);
    expect(await question(telephone)).toBe('bat.etat.a_ete_gonflee');
  });

  it('deux batteries d’ici pour une du fichier, une seule gonflée un jour : question', async () => {
    const telephone = await telephoneGonfle('retiree', NOTEE, (d) => {
      d.batteries.push({ ...d.batteries[0], id: ID_ICI, etat: 'retiree', numero: 'B-900' });
      d.batteries[0].code = 'HJKLMNP2';
    });
    await importer(telephone, fichier('retiree'));
    expect(await question(telephone)).toBe('bat.etat.a_ete_gonflee');
  });

  it('même fichier importé deux fois : une seule trace, à la même date', async () => {
    const telephone = await telephoneGonfle('retiree');
    await importer(telephone, fichier('retiree'));
    const premier = await historique(telephone);
    await importer(telephone, fichier('retiree'));
    expect(await historique(telephone)).toEqual(premier);
    expect(premier).toEqual([['gonflee', NOTEE]]);
  });

  it('import, export, puis import sur un téléphone vide : question', async () => {
    const telephone = await telephoneGonfle('retiree');
    await importer(telephone, fichier('retiree'));
    const { contenu } = await exporterSauvegarde(telephone.depots, {
      versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: MAINTENANT, momentLocal: { jour: 20_812, heure_ms: 0 }, photos: new Map(),
    });
    const analyse = analyserSauvegarde(contenu);
    if (!analyse.valide) throw new Error(analyse.refus);
    const neuf = await creerTelephone(null);
    await importer(neuf, analyse);
    expect(await historique(neuf)).toEqual([['gonflee', NOTEE]]);
    expect(await question(neuf)).toBe('bat.etat.a_ete_gonflee');
  });

  it('trace seule : états, charge, cycles et mesures du fichier ; date de la sauvegarde effacée', async () => {
    const telephone = await telephoneGonfle('retiree');
    const resultat = await importer(telephone, fichier('retiree'));
    expect(resultat).toMatchObject({ etats: { gardes: [] }, infosGardees: true });
    const seul = await creerTelephone(fichier('retiree'));
    const [obtenu, attendu] = [await vider(telephone.base), await vider(seul.base)];
    for (const table of ['batteries', 'cycles', 'resistancesInternes', 'batteriesQuads'] as const) expect(obtenu[table]).toEqual(attendu[table]);
    expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBeNull();
    expect(await telephone.depots.reglages.lire('jours_rappel_stockage')).toBe(await seul.depots.reglages.lire('jours_rappel_stockage'));
  });

  it('trace du fichier seulement : date de la sauvegarde gardée', async () => {
    const telephone = await creerTelephone(fichier('bonne'));
    expect(await importer(telephone, fichier('gonflee'))).toMatchObject({ infosGardees: false });
    expect(await historique(telephone)).toEqual([['gonflee', MAINTENANT]]);
    expect(await telephone.depots.reglages.lire('derniere_sauvegarde')).toBe(reference.exporteLe);
  });

  it('panne pendant l’écriture de la trace : base identique à avant', async () => {
    const telephone = await telephoneGonfle('retiree');
    const avant = await vider(telephone.base);
    await telephone.base.executerScript(
      `CREATE TRIGGER panne BEFORE INSERT ON evenement_batterie WHEN NEW.valeur = 'gonflee' AND NEW.batterie_id = '${B.id}' BEGIN SELECT RAISE(ABORT, 'disque plein'); END`,
    );
    await expect(importer(telephone, fichier('retiree'))).rejects.toThrow('disque plein');
    expect(await vider(telephone.base)).toEqual(avant);
  });
});

/** La question est décidée dans l'écriture, d'après la base (024b, m1). */
describe('changerEtat', () => {
  const lignes = async ({ base }: Awaited<ReturnType<typeof creerTelephone>>) => {
    const { batteries, evenementsBatteries } = await vider(base);
    return { batteries, evenementsBatteries };
  };

  it('gonflée en base : question, rien d’écrit ; la mauvaise réponse ne suffit pas, la bonne écrit une fois', async () => {
    const telephone = await creerTelephone(fichier('bonne'));
    const { batteries } = telephone.depots;
    expect(await batteries.changerEtat(B.id, 'gonflee')).toBeNull();
    const avant = await lignes(telephone);
    expect(await batteries.changerEtat(B.id, 'a_surveiller')).toBe('bat.etat.quitter_gonflee');
    expect(await batteries.changerEtat(B.id, 'a_surveiller', 'bat.etat.a_ete_gonflee')).toBe('bat.etat.quitter_gonflee');
    expect(await lignes(telephone)).toEqual(avant);
    expect(await batteries.changerEtat(B.id, 'a_surveiller', 'bat.etat.quitter_gonflee')).toBeNull();
    const apres = await lignes(telephone);
    expect(apres.batteries[0].etat).toBe('a_surveiller');
    expect(apres.evenementsBatteries).toHaveLength(avant.evenementsBatteries.length + 1);
  });

  it.each([[true, 'bat.etat.a_ete_gonflee'], [false, null]])('état illisible, gonflée un jour : %s', async (gonflee, attendu) => {
    const telephone = await creerTelephone(fichier('bonne'));
    if (gonflee) await telephone.depots.batteries.changerEtat(B.id, 'gonflee');
    await telephone.base.executerScript(
      `PRAGMA ignore_check_constraints = ON; UPDATE batterie SET etat = 'Gonflée' WHERE id = '${B.id}'; PRAGMA ignore_check_constraints = OFF`,
    );
    expect(await telephone.depots.batteries.changerEtat(B.id, 'bonne')).toBe(attendu);
  });
});

/** Modèle à part : ce que deux téléphones et leurs fichiers savent du gonflement de B. */
it('100 suites au hasard d’états, d’exports et d’imports entre deux téléphones : une trace connue n’est jamais perdue', async () => {
  let graine = 20;
  const hasard = (n: number) => {
    graine = (graine + 0x6d2b79f5) | 0;
    let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) % n;
  };
  const ETATS: EtatBatterie[] = ['bonne', 'a_surveiller', 'gonflee', 'retiree'];
  const vus = { questions: 0, sansQuestion: 0, imports: 0 };
  for (let essai = 0; essai < 100; essai += 1) {
    const depart = fichier('bonne');
    // Identifiants tirés au hasard dans l'appli : ceux d'un téléphone ne heurtent jamais ceux de l'autre.
    const telephones = [];
    for (const nom of ['a', 'b']) {
      const { base } = await creerTelephone(depart);
      let n = 0;
      telephones.push({ depots: creerDepots({ base, nouvelId: () => `${nom}-${++n}`, maintenant: () => MAINTENANT }) });
    }
    const savent = [false, false];
    const fichiers = [{ analyse: depart, sait: false }];
    for (let pas = 0; pas < 10; pas += 1) {
      const i = hasard(2);
      const { batteries } = telephones[i].depots;
      const action = hasard(5);
      if (action < 3) {
        const choisi = ETATS[hasard(4)];
        const avant = (await batteries.lire(B.id))!.etat;
        const question = await batteries.changerEtat(B.id, choisi);
        const attendue = savent[i] && (avant === 'gonflee' || avant === 'retiree') && (choisi === 'bonne' || choisi === 'a_surveiller');
        expect(question !== null).toBe(attendue);
        vus[attendue ? 'questions' : 'sansQuestion'] += 1;
        if (question && hasard(2)) await batteries.changerEtat(B.id, choisi, question);
        savent[i] ||= choisi === 'gonflee';
      } else if (action === 3) {
        const { contenu } = await exporterSauvegarde(telephones[i].depots, {
          versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: MAINTENANT, momentLocal: { jour: 20_812, heure_ms: 0 }, photos: new Map(),
        });
        const analyse = analyserSauvegarde(contenu);
        if (!analyse.valide) throw new Error(analyse.refus);
        fichiers.push({ analyse, sait: savent[i] });
      } else {
        const choix = fichiers[hasard(fichiers.length)];
        const { infosGardees, etats } = await importer(telephones[i], choix.analyse);
        expect(infosGardees).toBe((savent[i] && !choix.sait) || etats!.gardes.length > 0);
        savent[i] ||= choix.sait;
        vus.imports += 1;
      }
    }
  }
  expect(Math.min(...Object.values(vus))).toBeGreaterThan(40);
});
