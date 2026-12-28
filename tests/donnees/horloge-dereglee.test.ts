/**
 * Horloge du téléphone déréglée (ticket 037, revue + QA) : une batterie marquée chargée est toujours
 * rappelée dans un délai borné. Le temps réel et l'heure du téléphone sont simulés à part.
 */
import { creerDepots } from '@/donnees/depots';
import type { Fuseau } from '@/domaine/batteries/fuseau';
import { planifierRappels, type BatterieARappeler } from '@/domaine/batteries/rappels';

import { creerDepotsDeTest } from '../baseSqlJs';

const MINUTE_MS = 60_000;
const HEURE_MS = 60 * MINUTE_MS;
const JOUR_MS = 24 * HEURE_MS;
/** Un lundi à 0 h. */
const LUNDI = Date.UTC(2026, 11, 21);
const iso = (ms: number) => new Date(ms).toISOString();

const fuseauFixe = (decalage_h: number): Fuseau => ({
  versLocal(ms) {
    const local = ms + decalage_h * HEURE_MS;
    const jour = Math.floor(local / JOUR_MS);
    return { jour, heure_ms: local - jour * JOUR_MS };
  },
  versInstant: ({ jour, heure_ms }) => jour * JOUR_MS + heure_ms - decalage_h * HEURE_MS,
});
const UTC = fuseauFixe(0);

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
    entre: (min: number, max: number) => Math.floor(min + reel() * (max - min)),
    parmi: <T>(liste: readonly T[]): T => liste[Math.floor(reel() * liste.length)]!,
  };
}

const planifier = (b: BatterieARappeler, maintenant: number, joursAvantRappel: number, fuseau = UTC) =>
  planifierRappels({ batteries: [b], maintenant: new Date(maintenant), joursAvantRappel, fuseau });

/**
 * Rappels réellement émis : chaque ouverture annule ce qui n'est pas encore parti et replanifie tout.
 * `ouvertures` et résultat sont donnés à l'heure du téléphone, qui ne change plus.
 */
function emis(b: BatterieARappeler, ouvertures: number[], reglage: number, fuseau = UTC): number[] {
  return ouvertures.flatMap((ouverture, i) =>
    planifier(b, ouverture, reglage, fuseau)
      .map((r) => Date.parse(r.moment))
      .filter((moment) => moment <= (ouvertures[i + 1] ?? Infinity)),
  );
}

const enBonEtat = (depuis: number): BatterieARappeler => ({ id: 'a', etat: 'bonne', chargee_depuis: iso(depuis) });

describe('délai avant le rappel, au hasard', () => {
  it('600 suites d’actions et de sauts d’heure : rappel en moins de (réglage + 2) jours, « -1 » exact, rien de réécrit', async () => {
    const hasard = creerHasard(37);
    let horloge = LUNDI;
    const ouvrir = async () => {
      const { base, contexte } = await creerDepotsDeTest();
      return { base, depots: creerDepots({ ...contexte, maintenant: () => iso(horloge) }) };
    };
    let { base, depots } = await ouvrir();
    const historique = async (id: string) => ({
      cycles: await base.lire<{ id: string; date: string }>(
        'SELECT id, date FROM cycle WHERE batterie_id = ? ORDER BY rowid', [id]),
      evenements: await base.lire<{ id: string; date: string }>(
        'SELECT id, date, type FROM evenement_batterie WHERE batterie_id = ? ORDER BY rowid', [id]),
    });
    const sauter = () => {
      const ampleur = hasard.parmi([0, 0, 1, HEURE_MS, 2 * JOUR_MS, 2 * JOUR_MS, 15 * JOUR_MS, 1_800 * JOUR_MS]);
      horloge += hasard.entre(-ampleur, ampleur + 1);
    };
    const pire = { quotidien: new Map<number, number>(), unique: new Map<number, number>() };
    let nonFiables = 0;

    for (let n = 0; n < 600; n += 1) {
      // Base neuve toutes les 50 suites : `lister` relit tout le parc, et 600 batteries ne prouvent rien de plus (BUG-010).
      if (n > 0 && n % 50 === 0) ({ base, depots } = await ouvrir());
      horloge = LUNDI + hasard.entre(0, JOUR_MS);
      const code = `T${String(n).padStart(7, '0')}`;
      const { id } = await depots.batteries.creer({ code, numero: code, s: 6, capacite_mah: 1100 });
      const marque = async () => (await depots.batteries.lire(id))!.chargee_depuis;

      for (let i = hasard.entre(0, 10); i >= 0; i -= 1) {
        sauter();
        const avant = await historique(id);
        const action = i === 0 ? 'chargee' : hasard.parmi(['chargee', 'stockage', '+1', '-1'] as const);
        if (action === 'chargee') await depots.batteries.marquerChargee(id);
        else if (action === 'stockage') await depots.batteries.marquerEnStockage(id);
        else if (action === '+1') await depots.cycles.ajouter(id);
        else await depots.cycles.annulerDernier(id);
        if (action === 'chargee') expect(await marque()).not.toBeNull();
        if (action === 'stockage' || action === '+1') expect(await marque()).toBeNull();
        const apres = await historique(id);
        for (const table of ['cycles', 'evenements'] as const) {
          const debut = apres[table].slice(0, avant[table].length);
          // Textes et `null` seulement : JSON compare aussi bien que `toEqual`, bien plus vite.
          if (JSON.stringify(debut) !== JSON.stringify(avant[table])) expect(debut).toEqual(avant[table]);
        }
      }

      // « +1 » puis « -1 », avec des sauts d'heure entre les deux.
      const origine = await marque();
      sauter();
      await depots.cycles.ajouter(id);
      expect(await marque()).toBeNull();
      sauter();
      await depots.cycles.annulerDernier(id);
      expect(await marque()).toBe(origine);

      for (let i = hasard.entre(0, 4); i > 0; i -= 1) sauter();
      const { lignes } = await depots.batteries.lister();
      const batterie = lignes.find((b) => b.id === id)!;
      const reglage = hasard.parmi([1, 2, 7]);
      const fuseau = fuseauFixe(hasard.parmi([-8, 0, 1, 5.5, 13]));
      if (Date.parse(origine!) > horloge + JOUR_MS) nonFiables += 1;

      // Une ouverture par jour, à une heure quelconque ; ou une seule.
      const ouvertures = Array.from({ length: 12 }, (_, j) => horloge + j * JOUR_MS + (j && hasard.entre(0, JOUR_MS)));
      for (const [mode, liste] of [['quotidien', ouvertures], ['unique', [horloge]]] as const) {
        const [premier] = emis(batterie, [...liste], reglage, fuseau);
        const delai = premier! - horloge;
        expect([n, mode, delai > 0 && delai < (reglage + 2) * JOUR_MS]).toEqual([n, mode, true]);
        pire[mode].set(reglage, Math.max(pire[mode].get(reglage) ?? 0, delai));
      }

      const moments = (etat: string) =>
        planifier({ ...batterie, etat: etat as typeof batterie.etat }, horloge, reglage, fuseau).map((r) => [r.type, r.moment]);
      expect(moments('bonne')).toHaveLength(7);
      // Gonflée : au prochain 18 h, quelle que soit la date de charge (BUG-040).
      const local = fuseau.versLocal(horloge);
      const jour = local.heure_ms < 18 * HEURE_MS ? local.jour : local.jour + 1;
      expect(moments('gonflee')).toEqual([['gonflee', iso(fuseau.versInstant({ jour, heure_ms: 18 * HEURE_MS }))]]);
      for (const etat of ['retiree', 'inconnu', '']) expect(moments(etat)).toEqual([]);
    }
    // Le tirage passe bien par des dates non fiables et par des dates normales.
    expect(nonFiables).toBeGreaterThan(100);
    expect(nonFiables).toBeLessThan(500);
    // Délai long : tirage au hasard, environ 3 s seul, plus du double sur un poste chargé.
  }, 60_000);
});

describe('limite acceptée par le PO : pause quand une date fausse repasse sous 24 h', () => {
  it.each([1, 2, 7])('réglage à %i jour(s) : toutes les avances de 0 à 4 jours, à toute heure d’ouverture', (reglage) => {
    let delaiMax = 0;
    let ecartMax = 0;
    let pauseMax = 0;
    // Date de nouveau plausible au plus tard au 4e jour, puis rappel en moins de (réglage + 2) jours, deux fois :
    // les ouvertures suivantes ne font que répéter le même rythme (BUG-010).
    const jours = Math.min(16, 4 + 2 * (reglage + 2));
    for (let heure = 0; heure < 24; heure += 1) {
      const debut = LUNDI + heure * HEURE_MS + MINUTE_MS;
      const ouvertures = Array.from({ length: jours }, (_, j) => debut + j * JOUR_MS);
      for (let avance = 0; avance <= 4 * JOUR_MS; avance += 30 * MINUTE_MS) {
        const moments = emis(enBonEtat(debut + avance), ouvertures, reglage);
        delaiMax = Math.max(delaiMax, moments[0]! - debut);
        // La pause commence à l'ouverture où la date redevient plausible.
        const reprise = ouvertures.find((o) => debut + avance <= o + JOUR_MS)!;
        pauseMax = Math.max(pauseMax, moments.find((m) => m > reprise)! - reprise);
        for (let i = 1; i < moments.length; i += 1) ecartMax = Math.max(ecartMax, moments[i]! - moments[i - 1]!);
      }
    }
    expect(delaiMax).toBeLessThan((reglage + 2) * JOUR_MS);
    expect(pauseMax).toBeLessThan((reglage + 2) * JOUR_MS);
    // De notification à notification, l'écart atteint la borne : il y a (réglage + 1) jours sans rappel.
    expect(ecartMax).toBe((reglage + 2) * JOUR_MS);
  });

  it('ouvertures irrégulières : la pause peut précéder le tout premier rappel, toujours en moins de 4 jours', () => {
    // Heure corrigée lundi à 18 h 01, date de charge mardi à 22 h ; appli rouverte mardi à 10 h, avant le rappel prévu.
    const corrigee = LUNDI + 18 * HEURE_MS + MINUTE_MS;
    const batterie = enBonEtat(LUNDI + JOUR_MS + 22 * HEURE_MS);
    expect(planifier(batterie, corrigee, 2)[0]!.moment).toBe(iso(LUNDI + JOUR_MS + 18 * HEURE_MS));
    const [premier] = emis(batterie, [corrigee, LUNDI + JOUR_MS + 10 * HEURE_MS], 2);
    expect(iso(premier!)).toBe(iso(LUNDI + 4 * JOUR_MS + 18 * HEURE_MS));
    expect(premier! - corrigee).toBeLessThan(4 * JOUR_MS);
  });

  it.each(['stockage', '+1'] as const)(
    '10 jours dans le futur, appli rouverte chaque jour : rappels, 3 jours sans rappel, puis reprise jusqu’à « %s »',
    async (fin) => {
      const { contexte } = await creerDepotsDeTest();
      const debut = LUNDI + 8 * HEURE_MS;
      let horloge = debut + 10 * JOUR_MS;
      const depots = creerDepots({ ...contexte, maintenant: () => iso(horloge) });
      const { id } = await depots.batteries.creer({ code: 'T0000001', numero: 'B-01', s: 6, capacite_mah: 1100 });
      await depots.batteries.marquerChargee(id);

      const ouvertures = Array.from({ length: 21 }, (_, j) => debut + j * JOUR_MS);
      const moments = emis((await depots.batteries.lire(id))!, ouvertures, 2);
      const a18h = (jour: number) => iso(LUNDI + jour * JOUR_MS + 18 * HEURE_MS);
      expect(moments.map(iso).slice(0, 18)).toEqual(
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(a18h),
      );

      horloge = debut + 20 * JOUR_MS;
      if (fin === 'stockage') await depots.batteries.marquerEnStockage(id);
      else await depots.cycles.ajouter(id);
      expect(planifier((await depots.batteries.lire(id))!, horloge, 2)).toEqual([]);
    },
  );
});

// Règle du PO (2026-12-25) : au-delà de 60 jours, texte sans durée. Avant : « depuis 2546 jours ».
it('BUG-005 : charge datée de 2020 par une horloge en retard, texte sans durée', () => {
  const [premier] = planifier(enBonEtat(Date.UTC(2020, 0, 1, 10)), LUNDI + 10 * HEURE_MS, 2);
  expect(premier).toMatchObject({ moment: iso(LUNDI + 18 * HEURE_MS), cleCorps: 'bat.stockage.notif.une_sans_date' });
});
