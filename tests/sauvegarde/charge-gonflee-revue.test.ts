/**
 * Revue du BUG-042 : la même batterie vit sur deux téléphones, avec des actions au hasard et une horloge parfois fausse,
 * puis l'un importe la sauvegarde de l'autre. Règle réécrite d'après la fiche, sans le code de l'import.
 */
import { dureeDeCharge } from '@/domaine/batteries/liste';
import { MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';
import { ETATS_BATTERIE } from '@/domaine/modele/batterie';
import { creerDepots } from '@/donnees/depots';
import { appliquerMigrations } from '@/donnees/migrations';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde } from '@/sauvegarde/import';

import { creerBaseVide } from '../baseSqlJs';
import { importer, vider } from '../jeux/sauvegardes';

const UTC: Fuseau = {
  versLocal: (ms) => ({ jour: Math.floor(ms / MS_PAR_JOUR), heure_ms: ms - Math.floor(ms / MS_PAR_JOUR) * MS_PAR_JOUR }),
  versInstant: ({ jour, heure_ms }) => jour * MS_PAR_JOUR + heure_ms,
};
const MAINTENANT_MS = Date.parse('2026-12-26T08:00:00.000Z');

let graine = 42;
const hasard = (max: number) => (graine = (graine * 48271) % 2147483647) % max;

async function creerAppareil(prefixe: string) {
  const base = await creerBaseVide();
  await appliquerMigrations(base);
  const horloge = { ms: MAINTENANT_MS - 30 * MS_PAR_JOUR };
  let ids = 0;
  const depots = creerDepots({ base, nouvelId: () => `${prefixe}-${++ids}`, maintenant: () => new Date(horloge.ms).toISOString() });
  return { base, depots, horloge };
}
type Appareil = Awaited<ReturnType<typeof creerAppareil>>;

async function agir({ depots, horloge }: Appareil, id: string) {
  // Parfois la même milliseconde ; parfois une horloge en avance de 40 jours, ou en retard.
  horloge.ms = MAINTENANT_MS + [0, -1, -5, -20, 40][hasard(5)] * MS_PAR_JOUR + hasard(2);
  const { batteries, cycles } = depots;
  const geste = hasard(8);
  if (geste === 0) await batteries.marquerEnStockage(id);
  else if (geste === 1) await cycles.ajouter(id);
  else if (geste === 2) await cycles.annulerDernier(id);
  else if (geste <= 4) {
    const etat = ETATS_BATTERIE[hasard(ETATS_BATTERIE.length)];
    const question = await batteries.changerEtat(id, etat);
    if (question !== null) await batteries.changerEtat(id, etat, question);
  } else await batteries.marquerChargee(id);
}

async function sauver({ depots }: Appareil) {
  const { contenu } = await exporterSauvegarde(depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: new Date(MAINTENANT_MS).toISOString(), momentLocal: { jour: 20_812, heure_ms: 0 }, photos: new Map(),
  });
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  return analyse;
}

const contenuDe = async ({ base }: Appareil) => ({ ...(await vider(base)), reglages: [] });

it('300 paires de téléphones au hasard : règle suivie, aucun cycle inventé, export et réimport stables, date jamais absurde', async () => {
  const vus = { gardees: 0, gonfleesDuFichier: 0, duFichier: 0, futures: 0 };
  for (let essai = 0; essai < 300; essai += 1) {
    const ici = await creerAppareil('ici');
    const { id } = await ici.depots.batteries.creer({ code: 'ABCDEFG2', numero: 'B-01', s: 6, capacite_mah: 1300 });
    for (let n = hasard(4); n > 0; n -= 1) await agir(ici, id);
    const autre = await creerAppareil('autre');
    await importer(autre, await sauver(ici));
    for (let n = hasard(5); n > 0; n -= 1) await agir(autre, id);
    // Rare au hasard : gonflée dans le fichier seulement.
    if (essai % 4 === 0) await autre.depots.batteries.changerEtat(id, 'gonflee');
    for (let n = hasard(5); n > 0; n -= 1) await agir(ici, id);

    const fichier = await contenuDe(autre);
    const [avant] = (await contenuDe(ici)).batteries;
    const { chargesGardees } = await importer(ici, await sauver(autre));
    const apres = await contenuDe(ici);
    const [obtenue] = apres.batteries;
    const [duFichier] = fichier.batteries;

    // Rien d'inventé : cycles, et tout marquage du fichier, dans le même ordre.
    expect(apres.cycles).toEqual(fichier.cycles);
    const marquages = (d: typeof apres) => d.evenementsBatteries.filter(({ type }) => type !== 'etat');
    const ajoutes = marquages(apres).slice(marquages(fichier).length);
    expect(marquages(apres).slice(0, marquages(fichier).length)).toEqual(marquages(fichier));

    const garder = obtenue.etat === 'gonflee' && avant.chargee_depuis !== null && duFichier.chargee_depuis === null;
    expect({ essai, chargesGardees }).toEqual({ essai, chargesGardees: garder ? [id] : [] });
    if (garder) {
      vus.gardees += 1;
      if (avant.etat !== 'gonflee') vus.gonfleesDuFichier += 1;
      expect(ajoutes).toMatchObject([{ type: 'chargee', date: obtenue.chargee_depuis }]);
      // Jamais avant la vraie charge ; plus tard seulement d'1 ms après une action du fichier.
      const instant = Date.parse(String(obtenue.chargee_depuis));
      const actions = [...marquages(fichier), ...fichier.cycles.filter(({ annule }) => annule === 0)].map(({ date }) => Date.parse(String(date)));
      expect(instant).toBe(Math.max(Date.parse(String(avant.chargee_depuis)), ...actions.map((ms) => ms + 1)));
    } else {
      vus.duFichier += 1;
      expect(ajoutes).toEqual([]);
      expect(obtenue.chargee_depuis).toBe(duFichier.chargee_depuis);
      // Même état des deux côtés : la ligne est celle du fichier, date de modification comprise.
      if (obtenue.etat === duFichier.etat) expect(obtenue).toEqual(duFichier);
    }
    const duree = dureeDeCharge(obtenue.chargee_depuis as string | null, new Date(MAINTENANT_MS), UTC);
    if (duree?.jours === null) vus.futures += 1;
    if (duree && duree.jours !== null) expect(duree.jours).toBeGreaterThanOrEqual(0);

    // Export, puis réimport ici et sur un téléphone vide : rien ne bouge, plus rien à garder.
    const copie = await sauver(ici);
    expect([copie.dejaNotes, copie.trouves]).toEqual([[], []]);
    const neuf = await creerAppareil('neuf');
    for (const appareil of [ici, neuf]) {
      expect(await importer(appareil, copie)).toMatchObject({ chargesGardees: [], infosGardees: false });
      expect(await contenuDe(appareil)).toEqual(apres);
    }

    // « +1 », « -1 » : la marque part puis revient, à la même date, et le compte de cycles aussi.
    if (garder) {
      const { batteries, cycles } = ici.depots;
      const nombre = await cycles.compter(id);
      await cycles.ajouter(id);
      expect((await batteries.lire(id))!.chargee_depuis).toBeNull();
      await cycles.annulerDernier(id);
      expect((await batteries.lire(id))!.chargee_depuis).toBe(obtenue.chargee_depuis);
      // Puis « -1 » sur chaque ancien cycle du fichier : elle reste chargée.
      for (let n = nombre; n > 0; n -= 1) await cycles.annulerDernier(id);
      expect((await batteries.lire(id))!.chargee_depuis).toBe(obtenue.chargee_depuis);
      await batteries.marquerEnStockage(id);
      expect((await batteries.lire(id))!.chargee_depuis).toBeNull();
    }
  }
  for (const [cas, nombre] of Object.entries(vus)) expect([cas, nombre >= 10]).toEqual([cas, true]);
}, 120_000);
