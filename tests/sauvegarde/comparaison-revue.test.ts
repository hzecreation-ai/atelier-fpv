/**
 * Import (ticket 031b, revue + QA) : téléphones et fichiers tirés au hasard, importés pour de vrai.
 * Les attentes sont recalculées ici d'après la base avant et après, sans le code testé. Graines fixes.
 */
import { creerBaseSql, type MoteurSql } from '@/donnees/base';
import { creerDepots } from '@/donnees/depots';
import { type LigneBrute, NOMS_TABLES, type NomTable } from '@/donnees/depots/sauvegarde';
import { appliquerMigrations } from '@/donnees/migrations';
import { i18n } from '@/i18n';
import { comparerSauvegarde } from '@/sauvegarde/comparaison';
import { lignesApres, lignesAvant } from '@/ui/sauvegarde/etatsBatteries';

import { creerMoteurSqlJs } from '../baseSqlJs';
import { creerTelephone, type Donnees, importer, lireFichier, renommerBatterie, retirerBatterie, vider } from '../jeux/sauvegardes';
import { enEspacesSimples } from '../jeux/textes';
import reference from './reference-v1.json';

const ETATS = ['bonne', 'a_surveiller', 'gonflee', 'retiree'];
const CODES = ['HJKLMNP2', 'HJKLMNP3', 'HJKLMNP4', ...reference.donnees.batteries.map((b) => b.code)];
const [B, AUTRE] = reference.donnees.batteries;

/** Générateur pseudo-aléatoire à graine (mulberry32). */
function creerHasard(graine: number) {
  let a = graine;
  const reel = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  return { chance: (p: number) => reel() < p, parmi: <T>(liste: readonly T[]): T => liste[Math.floor(reel() * liste.length)]! };
}
type Hasard = ReturnType<typeof creerHasard>;

/** Retire une ligne et tout ce qui en dépend ; un lien facultatif devient `null`. */
function retirer(d: Donnees, table: NomTable, id: unknown) {
  d[table] = d[table].filter((l) => l.id !== id);
  const enfants: Partial<Record<NomTable, [string, NomTable[]]>> = {
    quads: ['quad_id', ['quadPieces', 'quadHistorique', 'batteriesQuads']], builds: ['build_id', ['buildPieces']],
  };
  const [colonne, tables] = enfants[table] ?? ['', []];
  for (const enfant of tables) d[enfant] = d[enfant].filter((l) => l[colonne] !== id);
  if (table === 'quads') for (const c of d.cycles) if (c.quad_id === id) c.quad_id = null;
  if (table === 'builds') for (const q of d.quads) if (q.build_origine_id === id) q.build_origine_id = null;
}

/** Change au hasard un jeu de données : lignes perdues, renommées ou modifiées, états, codes, doublons, lignes abîmées. */
function secouer(h: Hasard, { abimer }: { abimer: boolean }) {
  return (d: Donnees) => {
    const batteries = [...d.batteries];
    if (h.chance(0.4)) {
      batteries.push({ ...h.parmi(batteries), id: 'troisieme', code: h.parmi(CODES), numero: 'B-900' });
      d.batteries = [...batteries];
    }
    for (const batterie of batteries) {
      if (h.chance(0.7)) batterie.etat = h.parmi(ETATS);
      if (h.chance(0.3)) batterie.code = h.parmi(CODES);
      if (h.chance(0.2)) renommerBatterie(d, String(batterie.id), h.parmi(['autre-1', 'autre-2', B.id]));
      if (h.chance(0.15)) retirerBatterie(d, String(batterie.id));
      if (abimer && h.chance(0.1)) batterie[h.parmi(['etat', 'code', 's'])] = h.parmi(['Gonflée', 7, null]);
      if (abimer && h.chance(0.1)) d.batteries.push({ ...batterie, etat: h.parmi(ETATS) });
    }
    for (const table of ['quads', 'builds', 'piecesPerso', 'cycles', 'resistancesInternes', 'evenementsBatteries'] as const) {
      for (const ligne of [...d[table]]) {
        if (h.chance(0.08)) retirer(d, table, ligne.id);
        else if (h.chance(0.04)) ligne[table === 'cycles' ? 'date' : table === 'resistancesInternes' ? 'valeur_totale_mohm' : table === 'evenementsBatteries' ? 'date' : 'nom'] =
          table === 'resistancesInternes' ? 77.5 : table === 'cycles' || table === 'evenementsBatteries' ? '2026-12-01T00:00:00.000Z' : 'changé';
      }
    }
  };
}

const cle = (table: NomTable, l: LigneBrute) =>
  table === 'reglages' ? l.cle : table === 'batteriesQuads' ? `${l.batterie_id}/${l.quad_id}` : l.id;
const memeBatterie = (a: LigneBrute, b: LigneBrute) => a.id === b.id || a.code === b.code;
const noms = (lignes: readonly LigneBrute[]) => lignes.map((l) => String(l.id));
const ids = (lignes: readonly { id: string }[]) => lignes.map(({ id }) => id);

/** Pertes réelles, d'après la base avant et après l'import. */
function pertesReelles(avant: Donnees, apres: Donnees) {
  const absentes = (table: NomTable) => {
    const restantes = new Set(apres[table].map((l) => cle(table, l)));
    return avant[table].filter((l) => !restantes.has(cle(table, l)));
  };
  const batteries = avant.batteries.filter((a) => !apres.batteries.some((b) => memeBatterie(a, b)));
  const nommees = {
    batteries: noms(batteries), quads: noms(absentes('quads')), builds: noms(absentes('builds')),
    pieces: noms(absentes('piecesPerso').filter((p) => p.archive === 0)),
  };
  const cycles = absentes('cycles').filter((c) => c.annule === 0 && !nommees.batteries.includes(String(c.batterie_id)));
  const annonces = new Set(cycles);
  let autres = false;
  for (const table of NOMS_TABLES) {
    const restantes = new Map(apres[table].map((l) => [cle(table, l), l]));
    for (const ligne of avant[table]) {
      if (ligne.cle === 'derniere_sauvegarde') continue;
      const reste = restantes.get(cle(table, ligne));
      if (reste) {
        if (JSON.stringify({ ...reste, photo_chemin: 0 }) !== JSON.stringify({ ...ligne, photo_chemin: 0 })) autres = true;
        if (table === 'quads' && ligne.photo_chemin !== null && reste.photo_chemin === null) autres = true;
        continue;
      }
      const dite =
        annonces.has(ligne) || nommees.batteries.includes(String(table === 'batteries' ? ligne.id : ligne.batterie_id)) ||
        nommees.quads.includes(String(table === 'quads' ? ligne.id : table === 'cycles' ? '' : ligne.quad_id)) ||
        nommees.builds.includes(String(table === 'builds' ? ligne.id : ligne.build_id)) ||
        (table === 'piecesPerso' && nommees.pieces.includes(String(ligne.id)));
      if (!dite) autres = true;
    }
  }
  return { ...nommees, cycles: cycles.length, autres };
}

/** Met au hasard des batteries en stockage dans le fichier, avant ou après leur charge (BUG-042). */
function decharger(h: Hasard, d: Donnees) {
  for (const [i, batterie] of d.batteries.entries()) {
    if (!h.chance(0.4)) continue;
    batterie.chargee_depuis = null;
    const date = h.parmi(['2025-06-01T00:00:00.000Z', '2026-06-01T00:00:00.000Z', '2027-06-01T00:00:00.000Z']);
    if (h.chance(0.8)) d.evenementsBatteries.push({ id: `stockage-${i}`, batterie_id: batterie.id, date, type: 'stockage', valeur: null });
  }
}

/** Règle du 010, réécrite à part : dernier marquage « chargée », et aucun cycle compté après. */
function chargeSelonHistorique(d: Donnees, id: unknown) {
  const marquages = d.evenementsBatteries.filter((e) => e.batterie_id === id && e.type !== 'etat');
  const dernier = marquages.sort((a, b) => Date.parse(String(a.date)) - Date.parse(String(b.date))).at(-1);
  if (dernier?.type !== 'chargee') return null;
  return d.cycles.some((c) => c.batterie_id === id && c.annule === 0 && Date.parse(String(c.date)) > Date.parse(String(dernier.date))) ? null : dernier.date;
}

/** Du moins au plus prudent ; un état illisible n'y est pas. */
const PRUDENCE = ['bonne', 'a_surveiller', 'retiree', 'gonflee'];

it('400 téléphones et fichiers au hasard, trois imports de suite : jamais moins prudent, et pertes annoncées = pertes réelles', async () => {
  const h = creerHasard(31);
  const hCharge = creerHasard(42);
  const vus = { chargesGardees: 0, chargesGonfleesDuFichier: 0, chargesDuFichier: 0, gardes: 0, disparues: 0, nommees: 0, cycles: 0, sansPerte: 0, seulementAutres: 0, parCode: 0, nouvelles: 0, aVerifier: 0, illisiblesDisparues: 0, datees: 0, traces: 0 };
  for (let essai = 0; essai < 400; essai += 1) {
    const telephone = await creerTelephone(lireFichier(h.chance(0.1) ? () => {} : secouer(h, { abimer: false })));
    for (let tour = 0; tour < 3; tour += 1) {
      const changer = h.chance(0.1) ? () => {} : secouer(h, { abimer: true });
      const analyse = lireFichier((d) => {
        changer(d);
        decharger(hCharge, d);
      });
      if (h.chance(0.25)) {
        // Valeur que la base refuserait : état illisible sur ce téléphone.
        await telephone.base.executerScript(
          `PRAGMA ignore_check_constraints = ON; UPDATE batterie SET etat = 'Gonflée' WHERE rowid % 2 = ${h.parmi([0, 1])}; PRAGMA ignore_check_constraints = OFF`,
        );
      }
      const avant = await vider(telephone.base);
      const comparaison = comparerSauvegarde(await telephone.depots.sauvegarde.lireTout(), analyse);
      if (comparaison.situation === 'base_illisible') throw new Error('base illisible');
      const { etats, chargesGardees } = await importer(telephone, analyse);
      const apres = await vider(telephone.base);
      expect(etats).toEqual(comparaison.etats);

      // Sécurité : une gonflée d'ici reste gonflée, quel que soit le fichier (BUG-041), ou est signalée disparue.
      const disparues: string[] = [];
      const illisiblesDisparues: string[] = [];
      for (const ici of avant.batteries) {
        const memes = apres.batteries.filter((b) => memeBatterie(ici, b));
        if (ici.etat === 'gonflee' && memes.length === 0) disparues.push(String(ici.id));
        if (!ETATS.includes(String(ici.etat)) && memes.length === 0) illisiblesDisparues.push(String(ici.id));
        for (const b of memes) {
          expect(PRUDENCE.indexOf(String(b.etat))).toBeGreaterThanOrEqual(PRUDENCE.indexOf(String(ici.etat)));
          if (ici.id !== b.id) vus.parCode += 1;
        }
      }
      expect(ids(comparaison.etats.gonfleesDisparues)).toEqual(disparues);
      expect(ids(comparaison.etats.illisiblesDisparues)).toEqual(illisiblesDisparues);
      // Gonflée après l'import alors qu'aucune batterie d'ici ne l'était ; illisible ici, et rien d'autre à dire.
      const connues = apres.batteries.map((b) => ({ b, ici: avant.batteries.filter((a) => memeBatterie(a, b)) })).filter(({ ici }) => ici.length > 0);
      const nouvelles = connues.filter(({ b, ici }) => b.etat === 'gonflee' && !ici.some((a) => a.etat === 'gonflee')).map(({ b }) => b.id);
      expect(ids(comparaison.etats.gonfleesDuFichier)).toEqual(nouvelles);
      const aVerifier = connues.filter(({ b, ici }) => b.etat !== 'gonflee' && !ici.some((a) => ETATS.includes(String(a.etat)))).map(({ b }) => b.id);
      expect(ids(comparaison.etats.illisibles)).toEqual(aVerifier);
      // La date n'est notée que si le téléphone contient exactement un fichier complet.
      const date = apres.reglages.find((l) => l.cle === 'derniere_sauvegarde')?.valeur;
      // Trace « gonflée » (BUG-020) : une de plus si l'historique du fichier est muet, et le fichier n'est plus fidèle si elle vient d'ici.
      const { evenementsBatteries } = analyse.sauvegarde.donnees;
      const nombreDites = (evenements: readonly { batterie_id?: unknown; valeur?: unknown }[], id: unknown) =>
        evenements.filter((e) => e.batterie_id === id && e.valeur === 'gonflee').length;
      let traces = 0;
      for (const b of apres.batteries) {
        const memes = avant.batteries.filter((a) => memeBatterie(a, b));
        const gonfleeIci = memes.some((a) => a.etat === 'gonflee' || nombreDites(avant.evenementsBatteries, a.id) > 0);
        const duFichier = nombreDites(evenementsBatteries, b.id);
        const ajout = duFichier === 0 && (gonfleeIci || b.etat === 'gonflee');
        expect(nombreDites(apres.evenementsBatteries, b.id) - duFichier - (ajout ? 1 : 0)).toBe(
          duFichier > 0 && comparaison.etats.gardes.some(({ id, ici }) => id === b.id && ici === 'gonflee') ? 1 : 0,
        );
        if (ajout && gonfleeIci) traces += 1;
      }
      vus.traces += traces;
      // BUG-042 : gonflée après l'import et chargée ici, donc chargée ensuite, et son historique le dit. Sinon, la charge du fichier.
      const gardees: unknown[] = [];
      for (const b of apres.batteries) {
        const duFichier = analyse.sauvegarde.donnees.batteries.find(({ id }) => id === b.id)!;
        const memes = avant.batteries.filter((a) => memeBatterie(a, b));
        const encoreChargee = b.etat === 'gonflee' && memes.some((a) => a.chargee_depuis !== null);
        if (duFichier.chargee_depuis !== null || !encoreChargee) {
          expect(b.chargee_depuis).toBe(duFichier.chargee_depuis);
          vus.chargesDuFichier += 1;
          continue;
        }
        gardees.push(b.id);
        if (!memes.some((a) => a.etat === 'gonflee')) vus.chargesGonfleesDuFichier += 1;
        expect(b.chargee_depuis).not.toBeNull();
        expect(chargeSelonHistorique(apres, b.id)).toBe(b.chargee_depuis);
      }
      expect(chargesGardees).toEqual(gardees);
      vus.chargesGardees += gardees.length;
      const fidele = gardees.length + traces + comparaison.etats.gardes.length + analyse.dejaNotes.length + analyse.trouves.length === 0;
      expect(date).toBe(fidele ? reference.exporteLe : undefined);
      // Un état d'après l'import vient du fichier ou de ce téléphone, jamais d'ailleurs.
      for (const b of apres.batteries) {
        const duFichier = analyse.sauvegarde.donnees.batteries.find(({ id }) => id === b.id)!;
        const change = b.etat !== duFichier.etat;
        expect(comparaison.etats.gardes.some(({ id, ici }) => id === b.id && ici === b.etat)).toBe(change);
        if (change) expect(avant.batteries.some((ici) => memeBatterie(ici, b) && ici.etat === b.etat)).toBe(true);
      }

      const { pertes, situation } = comparaison;
      const annoncees = {
        // Gonflées et illisibles comprises : chacune une seule fois.
        batteries: [...ids(pertes.batteries), ...disparues, ...illisiblesDisparues].sort(), quads: ids(pertes.quads), builds: ids(pertes.builds),
        pieces: ids(pertes.pieces), cycles: pertes.cycles, autres: pertes.autres,
      };
      const reelles = pertesReelles(avant, apres);
      expect(annoncees).toEqual({ ...reelles, batteries: [...reelles.batteries].sort() });
      const nommees = reelles.batteries.length + reelles.quads.length + reelles.builds.length + reelles.pieces.length;
      const perte = nommees > 0 || reelles.cycles > 0 || reelles.autres;
      if (NOMS_TABLES.some((t) => t !== 'reglages' && avant[t].length > 0)) expect(situation).toBe(perte ? 'pertes' : 'aucune_perte');

      vus.gardes += comparaison.etats.gardes.length;
      vus.disparues += disparues.length;
      vus.nommees += nommees;
      vus.nouvelles += nouvelles.length;
      vus.aVerifier += aVerifier.length;
      vus.illisiblesDisparues += illisiblesDisparues.length;
      vus.datees += date === undefined ? 0 : 1;
      vus.cycles += reelles.cycles;
      vus.sansPerte += perte ? 0 : 1;
      vus.seulementAutres += reelles.autres && nommees === 0 && reelles.cycles === 0 ? 1 : 0;
    }
  }
  // Le tirage atteint bien chaque cas.
  for (const [cas, nombre] of Object.entries(vus)) expect([cas, nombre >= 10]).toEqual([cas, true]);
}, 120_000);

const gonflee = (d: Donnees) => void (d.batteries[0].etat = 'gonflee');
const bonnes = (d: Donnees) => void d.batteries.forEach((b) => (b.etat = 'bonne'));

it.each<[string, (d: Donnees) => void, string]>([
  ['bonne', bonnes, 'retiree'],
  ['gonflée (BUG-041)', gonflee, 'gonflee'],
])('%s ici, fichier « Retirée », puis fichier « Bonne » : elle ne redevient pas « Bonne »', async (_cas, depart, attendu) => {
  const telephone = await creerTelephone(lireFichier(depart));
  for (const suivant of [(d: Donnees) => void (d.batteries[0].etat = 'retiree'), bonnes]) {
    await importer(telephone, lireFichier(suivant));
    expect((await vider(telephone.base)).batteries[0].etat).toBe(attendu);
  }
});

it.each<[string, (d: Donnees) => void]>([
  ['même identifiant', (d) => void d.batteries.push({ ...d.batteries[0], etat: 'gonflee', code: 'HJKLMNP2' })],
  ['même code', (d) => void d.batteries.push({ ...d.batteries[0], etat: 'a_surveiller', id: 'double' })],
])('doublons contradictoires dans le fichier (%s) : la gonflée d’ici est signalée, jamais « Bonne »', async (_cas, doubler) => {
  const telephone = await creerTelephone(lireFichier(gonflee));
  const { etats } = await importer(telephone, lireFichier((d) => { bonnes(d); doubler(d); }));
  expect(etats?.gonfleesDisparues).toEqual([{ id: B.id, nom: B.numero }]);
  expect(noms((await vider(telephone.base)).batteries)).toEqual([AUTRE.id]);
});

it('panne à chaque étape d’un import qui garde un état : base identique à avant, puis import réussi', async () => {
  const moteur = await creerMoteurSqlJs();
  let reste = Infinity;
  const etape = () => {
    reste -= 1;
    if (reste === 0) throw new Error('panne');
  };
  const fragile: MoteurSql = {
    ...moteur,
    lire: async (sql, parametres) => { etape(); return moteur.lire(sql, parametres); },
    executer: async (sql, parametres) => { etape(); return moteur.executer(sql, parametres); },
  };
  const base = creerBaseSql(fragile);
  await base.executerScript('PRAGMA foreign_keys = ON');
  await appliquerMigrations(base);
  let n = 0;
  const depots = creerDepots({ base, nouvelId: () => `neuf-${++n}`, maintenant: () => '2026-12-25T18:00:00.000Z' });
  await importer({ depots }, lireFichier(gonflee));
  const avant = await vider(base);
  const analyse = lireFichier(bonnes);
  let pannes = 0;
  for (; pannes < 500; pannes += 1) {
    reste = pannes + 1;
    const erreur = await importer({ depots }, analyse).then(() => null, (e: Error) => e.message);
    reste = Infinity;
    if (erreur === null) break;
    expect(erreur).toBe('panne');
    expect(await vider(base)).toEqual(avant);
  }
  // Au moins la lecture, 12 effacements et une insertion par ligne.
  expect(pannes).toBeGreaterThan(13 + NOMS_TABLES.reduce((total, t) => total + reference.donnees[t].length, 0) - 1);
  expect((await vider(base)).batteries[0].etat).toBe('gonflee');
});

describe('BUG-041, revue : tous les états, avec les phrases affichées avant et après', () => {
  const NOMS: Record<string, string> = { bonne: 'Bonne', a_surveiller: 'À surveiller', retiree: 'Retirée', gonflee: 'Gonflée' };
  const ICI = [...ETATS, 'illisible'];
  const lire = (lignes: readonly { texte: string }[]) => lignes.map(({ texte }) => enEspacesSimples(texte));

  /** Phrases attendues, réécrites d'après les fiches 031 et BUG-041. `pire` : `null` si aucun état d'ici ne se lit. */
  function phrases(pire: string | null, fichier: string, ici: string, apres: string): [string[], string[]] {
    const f = NOMS[fichier];
    if (fichier === 'gonflee') {
      return pire === 'gonflee' ? [[], []] : [
        [`Batterie ${ici} : gonflée dans le fichier. Elle sera notée « Gonflée » après l'import. Ne la recharge pas.`],
        [`Batterie ${apres} : notée « Gonflée », comme dans le fichier. Ne la recharge pas.`],
      ];
    }
    if (pire === null) {
      return [
        [`Batterie ${ici} : l'appli n'arrive pas à lire son état ici. Après l'import, elle sera notée « ${f} », comme dans le fichier. Vérifie-la avant de la recharger.`],
        [`Batterie ${apres} : notée « ${f} », comme dans le fichier, car l'appli n'arrivait pas à lire son état d'avant. Vérifie-la avant de la recharger.`],
      ];
    }
    if (PRUDENCE.indexOf(pire) <= PRUDENCE.indexOf(fichier)) return [[], []];
    if (pire === 'gonflee') {
      return [
        [`Batterie ${ici} : gonflée ici, mais « ${f} » dans le fichier. Elle restera « Gonflée » après l'import. Ne la recharge pas.`],
        [`Batterie ${apres} : laissée « Gonflée », alors que le fichier la dit « ${f} ». Ne la recharge pas.`],
      ];
    }
    const p = NOMS[pire];
    return [
      [`Batterie ${ici} : « ${p} » ici, mais « ${f} » dans le fichier. Elle restera « ${p} » après l'import.`],
      [`Batterie ${apres} : laissée « ${p} », alors que le fichier la dit « ${f} ». Vérifie que c'est toujours juste.`],
    ];
  }

  /** `parId` et `parCode` : états d'ici des batteries B-01 (même identifiant) et B-02 (même code), `null` si absente. Fichier : B-03. */
  async function verifier(parId: string | null, parCode: string | null, fichier: string, inverse: boolean) {
    const ici = [{ numero: 'B-01', etat: parId }, { numero: 'B-02', etat: parCode }].filter(({ etat }) => etat !== null);
    const telephone = await creerTelephone(lireFichier((d) => {
      const [modele] = d.batteries;
      retirerBatterie(d, B.id);
      const deux = [
        { ...modele, id: B.id, code: 'HJKLMNP2', numero: 'B-01', etat: 'bonne' },
        { ...modele, id: 'autre-id', code: B.code, numero: 'B-02', etat: 'bonne' },
      ].filter(({ numero }) => ici.some((b) => b.numero === numero));
      d.batteries.push(...(inverse ? deux.reverse() : deux));
    }));
    await telephone.base.executerScript('PRAGMA ignore_check_constraints = ON');
    for (const { numero, etat } of ici) await telephone.base.executer('UPDATE batterie SET etat = ? WHERE numero = ?', [etat, numero]);
    await telephone.base.executerScript('PRAGMA ignore_check_constraints = OFF');
    const analyse = lireFichier((d) => void Object.assign(d.batteries[0], { etat: fichier, numero: 'B-03' }));

    // À gravité égale, celle qui a le même identifiant : son historique est celui du fichier.
    const lisibles = ici.filter(({ etat }) => etat !== 'illisible');
    const rang = Math.max(...lisibles.map(({ etat }) => PRUDENCE.indexOf(etat!)));
    const pire = lisibles.find(({ etat }) => PRUDENCE.indexOf(etat!) === rang);
    const [avant, apres] = phrases(pire?.etat ?? null, fichier, (pire ?? ici[0]).numero, 'B-03');

    const comparaison = comparerSauvegarde(await telephone.depots.sauvegarde.lireTout(), analyse);
    if (comparaison.situation === 'base_illisible') throw new Error('base illisible');
    const { etats } = await importer(telephone, analyse);
    const enBase = async () => {
      const { batteries, evenementsBatteries } = await vider(telephone.base);
      return { etat: batteries.find(({ id }) => id === B.id)?.etat, evenements: evenementsBatteries.length };
    };
    const premier = await enBase();
    expect({ avant: lire(lignesAvant(comparaison.etats, i18n.t)), apres: lire(lignesApres(etats!, i18n.t).presentes), etat: premier.etat }).toEqual({
      avant, apres, etat: PRUDENCE[Math.max(rang, PRUDENCE.indexOf(fichier))],
    });
    await importer(telephone, analyse);
    expect(await enBase()).toEqual(premier);
  }

  it.each(ETATS)('fichier « %s », une batterie d’ici, par l’identifiant ou par le code', async (fichier) => {
    for (const etat of ICI) {
      await verifier(etat, null, fichier, false);
      await verifier(null, etat, fichier, false);
    }
  });

  it.each(ETATS)('fichier « %s », deux batteries d’ici, dans les deux ordres d’enregistrement', async (fichier) => {
    for (const parId of ICI) for (const parCode of ICI) for (const inverse of [false, true]) await verifier(parId, parCode, fichier, inverse);
  }, 60_000);
});
