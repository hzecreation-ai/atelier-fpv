/**
 * Revue du 052 : pannes, silences, retards et arrêts tirés au hasard à chaque lecture et à chaque écriture, avec import,
 * notifications coupées puis rendues et anciens rappels sans liste. Le téléphone et la base sont des modèles : le premier
 * garde, à part, les batteries que chaque rappel compte **vraiment**, même quand il ne sait plus les rendre.
 */
import { estProposable } from '@/domaine/batteries/etats';
import { MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels } from '@/domaine/batteries/rappels';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import type { Depots } from '@/donnees/depots';
import { creerEcartees } from '@/rappels/ecartees';
import type { NotificationAPlanifier, Planificateur } from '@/rappels/planificateur';
import { creerReplanification, DELAI_REPONSE_MS, PREFIXE_RAPPEL_BATTERIE } from '@/rappels/replanification';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};
const STOCKAGE = `${PREFIXE_RAPPEL_BATTERIE}stockage:`;
const GONFLEE = `${PREFIXE_RAPPEL_BATTERIE}gonflee:`;
const DEPART_MS = Date.parse('2026-01-01T13:00:00Z');

type Ligne = { id: string; etat: EtatBatterie; chargee_depuis: string | null };
type Issue = 'ok' | 'refus' | 'muet' | 'retard';
type Op = 'ouvrir' | 'batteries' | 'delai' | 'autorisation' | 'lister' | 'annuler' | 'planifier';
type Rappel = NotificationAPlanifier & { sansListe: boolean };

/** Suite reproductible : le numéro de l'essai suffit à le rejouer. */
function creerHasard(graine: number) {
  let a = graine * 7919 + 17;
  const nombre = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { chance: (p: number) => nombre() < p, parmi: <T>(choix: readonly T[]): T => choix[Math.floor(nombre() * choix.length)] };
}

function creerMonde() {
  const base = new Map<string, Ligne>();
  const enPlace = new Map<string, Rappel>();
  /** Identifiants que seul un ancien rappel peut encore citer : partis avec un import. */
  const partis = new Set<string>();
  const horloge = { ms: DEPART_MS };
  /** Issue de chaque opération, et ce qui arrive pendant qu'elle a lieu. */
  const reglages = { issue: (_: Op): Issue => 'ok', autorise: true, pendant: async (_: Op): Promise<void> => {} };
  const passage = { ops: [] as { op: Op; id?: string; issue: Issue }[], reussie: true, /** Depuis l'ouverture de l'appli. */ baseLue: false };
  let enRetard: (() => void)[] = [];
  let appli = { vivante: true };
  let compteur = 0;

  const operer = async <T>(moi: { vivante: boolean }, op: Op, faire: () => T, id?: string): Promise<T> => {
    if (!moi.vivante) return new Promise(() => {});
    const issue = reglages.issue(op);
    passage.ops.push({ op, id, issue });
    // Un geste du pilote n'arrive jamais au milieu d'un appel, seulement entre deux.
    await Promise.resolve();
    await reglages.pendant(op);
    if (!moi.vivante) return new Promise(() => {});
    if (issue === 'refus') throw new Error(`${op} refusé`);
    if (issue === 'muet') return new Promise(() => {});
    if (issue === 'retard') return new Promise((finir) => enRetard.push(() => moi.vivante && finir(faire())));
    const rendu = faire();
    if (op === 'batteries') passage.baseLue = true;
    await Promise.resolve();
    return moi.vivante ? rendu : new Promise(() => {});
  };

  const demarrer = () => {
    appli.vivante = false;
    passage.baseLue = false;
    enRetard = [];
    const moi = (appli = { vivante: true });
    const memoire = creerEcartees();
    // Chaque mise à jour a son propre journal, étape 1 comprise.
    const ecartees = { ...memoire, commencer: () => { if (moi.vivante) passage.ops = []; return memoire.commencer(); } };
    const planificateur: Planificateur = {
      estAutorise: () => operer(moi, 'autorisation', () => reglages.autorise),
      lister: () => operer(moi, 'lister', () => [...enPlace.values()].map(({ id, batteries, sansListe }) => ({ id, batteries: sansListe ? null : batteries }))),
      annuler: (id) => operer(moi, 'annuler', () => void enPlace.delete(id), id),
      planifier: (rappel) => operer(moi, 'planifier', () => void enPlace.set(rappel.id, { ...rappel, sansListe: false }), rappel.id),
    };
    const depots = {
      batteries: { lister: () => operer(moi, 'batteries', () => ({ lignes: [...base.values()].map((l) => ({ ...l })), illisibles: [] })) },
      reglages: { lire: () => operer(moi, 'delai', () => null) },
    } as unknown as Depots;
    let enCours = 0;
    const replanifier = creerReplanification(
      { ouvrirDonnees: () => operer(moi, 'ouvrir', () => depots), planificateur, maintenant: () => new Date(horloge.ms), fuseau: UTC },
      (reussie) => void (moi.vivante && (passage.reussie = reussie)),
      ecartees,
    );
    return {
      moi,
      ecartees,
      occupee: () => enCours > 0,
      replanifier: () => {
        enCours++;
        void replanifier().catch(() => {}).finally(() => enCours--);
      },
    };
  };
  let courante = demarrer();

  const voulus = () => planifierRappels({ batteries: [...base.values()], maintenant: new Date(horloge.ms), joursAvantRappel: null, fuseau: UTC });
  const de = (prefixe: string) => [...enPlace.values()].filter((r) => r.id.startsWith(prefixe) && r.moment.getTime() > horloge.ms);
  const ecartee = (id: string) => partis.has(id) || (base.has(id) && !estProposable(base.get(id)!.etat));
  return {
    base, enPlace, partis, horloge, reglages, passage, voulus, de, ecartee,
    get appli() { return courante; },
    rouvrir: () => { courante = demarrer(); courante.replanifier(); },
    fermer: () => { appli.vivante = false; },
    nouvelId: () => `b${++compteur}`,
    /** Rappels de stockage à venir qui comptent vraiment une batterie écartée. */
    fautifs: () => de(STOCKAGE).filter(({ batteries }) => batteries.some(ecartee)),
    aboutir: () => { const retards = enRetard; enRetard = []; retards.forEach((finir) => finir()); return retards.length; },
    ajouter: (etat: EtatBatterie = 'bonne') => {
      const id = `b${++compteur}`;
      base.set(id, { id, etat, chargee_depuis: new Date(horloge.ms).toISOString() });
      return id;
    },
    /** Ce que les rappels en place comptent, comparé à une planification neuve. */
    exact: () => {
      // Gonflées : un seul rappel, répété, sans date dans l'identifiant (BUG-040) ; son premier moment est comparé à part.
      const attendus = voulus()
        .map(({ type, moment, batterieIds }) => `${type}:${type === 'gonflee' ? 'quotidien' : moment} ${moment}=${[...batterieIds].sort()}`)
        .sort();
      const obtenus = [...de(STOCKAGE), ...de(GONFLEE)]
        .map(({ id, moment, batteries }) => `${id.slice(PREFIXE_RAPPEL_BATTERIE.length)} ${moment.toISOString()}=${[...batteries].sort()}`)
        .sort();
      return { attendus, obtenus };
    },
  };
}
type Monde = ReturnType<typeof creerMonde>;

beforeEach(() => jest.useFakeTimers({ doNotFake: ['setImmediate'] }));
afterEach(() => jest.useRealTimers());

/** Laisse finir toutes les mises à jour, y compris celles qu'une réponse en retard relance. */
async function calmer(m: Monde) {
  for (let tour = 0; tour < 12; tour++) {
    await jest.advanceTimersByTimeAsync(8 * DELAI_REPONSE_MS);
    if (m.aboutir() === 0 && !m.appli.occupee()) return;
  }
  throw new Error('les mises à jour ne finissent pas');
}
const sain = (m: Monde) => { m.reglages.issue = () => 'ok'; m.reglages.autorise = true; m.reglages.pendant = async () => {}; };

/** Un essai : gestes et pannes au hasard. Rend les écarts constatés. */
async function essayer(graine: number, bilan: Record<string, number>) {
  const h = creerHasard(graine);
  const m = creerMonde();
  const ecarts: string[] = [];
  const noter = (cle: string) => void (bilan[cle] = (bilan[cle] ?? 0) + 1);
  for (let n = 0; n < h.parmi([1, 2, 3, 4]); n++) m.ajouter(h.parmi(['bonne', 'bonne', 'a_surveiller', 'gonflee']));
  m.appli.replanifier();
  await calmer(m);
  if (h.chance(0.15)) for (const r of m.de(STOCKAGE)) r.sansListe = true;
  const aFaire: (() => void)[] = [];
  /** Deux charges n'ont jamais la même date. */
  let charges = 0;
  /** État changé pendant ce tour : déclarée bonne puis regonflée, une gonflée perd justement son rappel entre les deux. */
  const touchees = new Set<string>();
  const toutes = () => [...m.base.keys()];
  const changer = (id: string, etat: EtatBatterie) => {
    // Deux changements se suivent dans l'ordre où la base les a écrits.
    aFaire.splice(0).forEach((f) => f());
    touchees.add(id);
    m.base.set(id, { ...m.base.get(id)!, etat });
    const app = m.appli;
    const suite = () => { if (app.moi.vivante) { app.ecartees.noterEtat(id, etat); app.replanifier(); } };
    if (h.chance(0.3)) aFaire.push(suite);
    else suite();
  };
  const importer = () => {
    // L'import passe après la fin du changement d'état : la base fait les écritures une à une.
    aFaire.splice(0).forEach((f) => f());
    const apres = toutes().filter(() => h.chance(0.85)).map((id) => {
      const { etat, chargee_depuis } = m.base.get(id)!;
      const neuf = h.chance(0.25) ? m.nouvelId() : id;
      return { id: neuf, etat: estProposable(etat) ? h.parmi<EtatBatterie>(['bonne', 'a_surveiller', 'gonflee', 'retiree']) : etat, chargee_depuis };
    });
    const avant = toutes();
    m.base.clear();
    apres.forEach((l) => m.base.set(l.id, l));
    avant.forEach((id) => m.partis.add(id));
    toutes().forEach((id) => m.partis.delete(id));
    m.appli.ecartees.noterImport(apres);
    m.appli.replanifier();
  };
  const geste = () => {
    if (toutes().length === 0) { m.ajouter(); return m.appli.replanifier(); }
    const id = h.parmi(toutes());
    switch (h.parmi(['etat', 'etat', 'etat', 'ajout', 'charge', 'suppression', 'import', 'import', 'retour', 'fermeture', 'notifications', 'retard'])) {
      case 'etat': return changer(id, h.parmi(['bonne', 'a_surveiller', 'gonflee', 'gonflee', 'retiree']));
      case 'ajout': m.ajouter(); return m.appli.replanifier();
      case 'charge': {
        const l = m.base.get(id)!;
        m.base.set(id, { ...l, chargee_depuis: l.chargee_depuis === null ? new Date(m.horloge.ms + ++charges).toISOString() : null });
        return m.appli.replanifier();
      }
      case 'suppression': m.base.delete(id); return m.appli.replanifier();
      case 'import': return importer();
      case 'retour': return m.appli.replanifier();
      case 'fermeture': aFaire.length = 0; return m.rouvrir();
      case 'notifications': m.reglages.autorise = !m.reglages.autorise; return m.appli.replanifier();
      case 'retard': m.aboutir(); return;
    }
  };

  for (let tour = 0; tour < 8; tour++) {
    const muets = h.parmi([0, 0.1, 0.5]);
    const taux = h.parmi([0, 0.1, 0.3, 0.7]);
    const visee = h.parmi<Op | null>([null, null, 'ouvrir', 'batteries', 'delai', 'autorisation', 'lister', 'annuler', 'planifier']);
    m.reglages.issue = (op) => {
      if (op === 'planifier' && !m.reglages.autorise && graine % 2 === 0) return 'refus';
      return h.chance(visee === op ? 0.9 : visee === null ? taux : 0) ? h.chance(muets) ? h.parmi<Issue>(['muet', 'retard']) : 'refus' : 'ok';
    };
    let restants = h.parmi([0, 1, 1, 2]);
    m.reglages.pendant = async () => {
      aFaire.splice(0).forEach((f) => f());
      if (restants > 0 && h.chance(0.15)) { restants--; geste(); }
    };
    touchees.clear();
    const propres = new Set(m.de(GONFLEE).flatMap(({ batteries }) => batteries).filter((id) => m.base.get(id)?.etat === 'gonflee' && m.base.get(id)!.chargee_depuis !== null));
    const depuis = new Map([...propres].map((id) => [id, m.base.get(id)!.chargee_depuis]));
    geste();
    if (h.chance(0.3)) geste();
    aFaire.splice(0).forEach((f) => f());
    await calmer(m);
    aFaire.splice(0).forEach((f) => f());
    await calmer(m);

    // 1. Aucun rappel ne compte une écartée, sauf panne du téléphone sur ce rappel, ou arrêt puis base illisible.
    const { ops, reussie } = m.passage;
    const panne = (op: Op) => ops.some((o) => o.op === op && o.issue !== 'ok');
    const muet = ops.some((o) => ['lister', 'annuler', 'planifier'].includes(o.op) && (o.issue === 'muet' || o.issue === 'retard'));
    for (const r of m.fautifs()) {
      // Rappel d'avant le 052, et aucune écartée connue : rien ne dit qu'il compte une batterie partie avec un import.
      if (r.sansListe && (!reussie || panne('planifier')) && ![...m.base.values()].some(({ etat }) => !estProposable(etat))) { noter('fautif : sans liste, batterie partie à l’import'); continue; }
      if (reussie) { ecarts.push(`${graine}/${tour} rappel fautif après une réussite : ${r.id}`); continue; }
      if (muet) noter('fautif : téléphone muet, échec dit');
      else if (ops.some((o) => o.op === 'annuler' && o.id === r.id && o.issue === 'refus')) noter('fautif : annulation refusée, échec dit');
      else if (panne('lister')) noter('fautif : liste refusée, échec dit');
      else if (!m.passage.baseLue) noter('fautif : arrêt puis base illisible, échec dit');
      else ecarts.push(`${graine}/${tour} rappel fautif sans excuse : ${r.id} ${JSON.stringify(ops)}`);
    }
    // 2. Le rappel propre à une gonflée ne disparaît pas.
    for (const [id, date] of depuis) {
      const l = m.base.get(id);
      if (l?.etat === 'gonflee' && !touchees.has(id) && l.chargee_depuis === date && !m.de(GONFLEE).some(({ batteries }) => batteries.includes(id))) ecarts.push(`${graine}/${tour} rappel de la gonflée ${id} perdu`);
    }
    // 3. Réussite sans refus : exactement les rappels d'une planification neuve, bonnes batteries comprises.
    if (reussie && !panne('planifier')) {
      const { attendus, obtenus } = m.exact();
      noter('réussites comparées');
      if (attendus.join() !== obtenus.join()) ecarts.push(`${graine}/${tour} réussite inexacte\n${attendus.join('\n')}\n--\n${obtenus.join('\n')}`);
    }
    noter('tours');
  }

  // 4. Fin des pannes : une seule ouverture, ou un seul retour dans l'appli, remet tout.
  sain(m);
  if (h.chance(0.5)) m.rouvrir();
  else m.appli.replanifier();
  await calmer(m);
  const { attendus, obtenus } = m.exact();
  if (attendus.join() !== obtenus.join()) ecarts.push(`${graine} pas réparé par la suivante\n${attendus.join('\n')}\n--\n${obtenus.join('\n')}`);
  return ecarts;
}

const ESSAIS = 400;
it(`${ESSAIS} suites de gestes et de pannes au hasard : aucun rappel fautif sans excuse, tout est réparé ensuite`, async () => {
  const bilan: Record<string, number> = {};
  const ecarts: string[] = [];
  for (let graine = 1; graine <= ESSAIS; graine++) ecarts.push(...(await essayer(graine, bilan)));

  expect(ecarts.slice(0, 5)).toEqual([]);
  // Les pannes et les excuses ont bien été rencontrées : l'essai ne passe pas à vide.
  expect(bilan['réussites comparées']).toBeGreaterThan(ESSAIS);
  expect(bilan['fautif : annulation refusée, échec dit']).toBeGreaterThan(0);
}, 60_000);

/**
 * Limite connue : une mise à jour commencée avant l'import lit la base après l'ajout. Ses rappels comptent la nouvelle
 * batterie avant que la suivante ne les compare à l'import, qui ne la connaît pas.
 */
describe('batterie ajoutée et chargée juste après un import, une mise à jour étant déjà en cours', () => {
  async function perdreLaNeuve(baseEnPanne: boolean) {
    const m = creerMonde();
    const ancienne = m.ajouter();
    m.appli.replanifier();
    await calmer(m);
    let neuve = '';
    let lectures = 0;
    m.reglages.issue = (op) => (op === 'batteries' && ++lectures > 1 && baseEnPanne ? 'refus' : 'ok');
    m.reglages.pendant = async (op) => {
      if (op !== 'ouvrir' || neuve !== '') return;
      m.appli.ecartees.noterImport([{ id: ancienne, etat: 'bonne' }]);
      m.appli.replanifier();
      neuve = m.ajouter();
      m.appli.replanifier();
    };
    m.appli.replanifier();
    await calmer(m);
    return { m, ancienne, comptee: () => m.de(STOCKAGE).length === 7 && m.de(STOCKAGE).every(({ batteries }) => batteries.includes(neuve)) };
  }

  it('la mise à jour suivante réussit : rien n’est perdu', async () => {
    const { m, comptee } = await perdreLaNeuve(false);
    expect(m.passage.reussie).toBe(true);
    expect(comptee()).toBe(true);
  });

  it.each(['appli rouverte', 'retour dans l’appli'])('elle échoue : rappel perdu, échec dit, tant que la base ne se lit pas ; réparé à la première réussite (%s)', async (suite) => {
    const { m, ancienne, comptee } = await perdreLaNeuve(true);
    const relancer = () => (suite === 'appli rouverte' ? m.rouvrir() : m.appli.replanifier());
    for (let essai = 0; essai < 3; essai++) {
      expect(m.passage.reussie).toBe(false);
      expect(new Set(m.de(STOCKAGE).flatMap(({ batteries }) => batteries))).toEqual(new Set([ancienne]));
      relancer();
      await calmer(m);
    }
    sain(m);
    relancer();
    await calmer(m);
    expect(m.passage.reussie).toBe(true);
    expect(comptee()).toBe(true);
  });
});

it('appli ouverte sur une base illisible, sans rien savoir d’avant : les rappels en place sont gardés, avec ou sans liste', async () => {
  for (const sansListe of [false, true]) {
    const m = creerMonde();
    m.ajouter();
    m.ajouter('gonflee');
    m.appli.replanifier();
    await calmer(m);
    m.enPlace.forEach((r) => (r.sansListe = sansListe));
    const avant = [...m.enPlace];
    m.reglages.issue = (op) => (op === 'ouvrir' ? 'refus' : 'ok');
    m.rouvrir();
    await calmer(m);
    expect(m.passage.reussie).toBe(false);
    expect([...m.enPlace]).toEqual(avant);
    expect(avant).toHaveLength(8);
    // La base revient : listes et rappels sont remis.
    sain(m);
    m.rouvrir();
    await calmer(m);
    expect([...m.enPlace.values()].some((r) => r.sansListe)).toBe(false);
  }
});

it('BUG-029 : import, appli fermée, base lue sans la liste du téléphone, puis l’inverse : l’identifiant disparu n’est plus compté', async () => {
  const m = creerMonde();
  const [reste, disparue] = [m.ajouter(), m.ajouter()];
  m.appli.replanifier();
  await calmer(m);
  m.base.delete(disparue);
  m.partis.add(disparue);
  m.reglages.issue = (op) => (op === 'lister' ? 'refus' : 'ok');
  m.rouvrir();
  await calmer(m);
  m.reglages.issue = (op) => (op === 'batteries' ? 'refus' : 'ok');
  m.appli.replanifier();
  await calmer(m);
  expect([m.passage.reussie, m.passage.baseLue]).toEqual([false, true]);
  expect(m.fautifs()).toEqual([]);
  // L'autre batterie garde ses rappels.
  expect(new Set(m.de(STOCKAGE).flatMap(({ batteries }) => batteries))).toEqual(new Set([reste]));
});

describe('BUG-029 : base lue sans la liste du téléphone, puis l’inverse', () => {
  /** Rappels de stockage qui comptent cette batterie. */
  const comptee = (m: Monde, id: string) => m.de(STOCKAGE).filter(({ batteries }) => batteries.includes(id)).length;
  const refuser = async (m: Monde, refusee: Op) => {
    m.reglages.issue = (op) => (op === refusee ? 'refus' : 'ok');
    m.appli.replanifier();
    await calmer(m);
    expect(m.passage.reussie).toBe(false);
  };
  const preparer = async (etat?: EtatBatterie) => {
    const m = creerMonde();
    const ancienne = m.ajouter();
    m.appli.replanifier();
    await calmer(m);
    if (etat) m.base.get(ancienne)!.etat = etat;
    m.reglages.issue = (op) => (op === 'lister' ? 'refus' : 'ok');
    m.rouvrir();
    await calmer(m);
    return { m, ancienne };
  };

  it('batterie ajoutée et chargée entre-temps, puis comptée par une mise à jour incomplète : elle le reste', async () => {
    const { m, ancienne } = await preparer();
    const neuve = m.ajouter();
    // Tout est écrit, sauf un rappel : la mise à jour échoue après avoir compté la nouvelle batterie.
    let ecrits = 0;
    m.reglages.issue = (op) => (op === 'planifier' && ++ecrits === 1 ? 'refus' : 'ok');
    m.appli.replanifier();
    await calmer(m);
    expect(m.passage.reussie).toBe(false);
    const avant = comptee(m, neuve);
    expect(avant).toBeGreaterThan(0);
    for (const op of ['batteries', 'ouvrir', 'lister', 'batteries'] as const) {
      await refuser(m, op);
      expect([comptee(m, neuve), comptee(m, ancienne)]).toEqual([avant, 7]);
    }
  });

  it('batterie ajoutée et chargée entre-temps, base illisible ensuite : comptée dès que la base se lit', async () => {
    const { m, ancienne } = await preparer();
    const neuve = m.ajouter();
    await refuser(m, 'batteries');
    expect(comptee(m, ancienne)).toBe(7);
    sain(m);
    m.appli.replanifier();
    await calmer(m);
    expect(m.passage.reussie).toBe(true);
    expect([comptee(m, neuve), comptee(m, ancienne)]).toEqual([7, 7]);
  });

  it('gonflée en base, remise « Bonne » entre-temps : ses rappels restent', async () => {
    const { m, ancienne } = await preparer('gonflee');
    m.base.get(ancienne)!.etat = 'bonne';
    m.appli.ecartees.noterEtat(ancienne, 'bonne');
    await refuser(m, 'batteries');
    expect(comptee(m, ancienne)).toBe(7);
  });

  it('batterie revenue par un import entre-temps : ses rappels restent', async () => {
    const { m, ancienne } = await preparer();
    const ligne = m.base.get(ancienne)!;
    m.base.delete(ancienne);
    await refuser(m, 'lister');
    m.base.set(ancienne, ligne);
    m.appli.ecartees.noterImport([ligne]);
    await refuser(m, 'batteries');
    expect(comptee(m, ancienne)).toBe(7);
  });
});
