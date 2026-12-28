/** Revue du 027b : échecs jamais muets, panneau à sa place, délai changé vite, suites de gestes au hasard. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import { noterCharge } from '@/batteries/charge';
import { noterCycle, retirerCycle } from '@/batteries/cycles';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { replanifierRappels } from '@/rappels';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
    getAllKeysSync: jest.fn(() => [...mockStockage.keys()]),
  },
}));
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => {} }));
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [null, async () => {}, async () => {}] }));

interface Prevue {
  identifier: string;
  content: { title: string; body: string };
}
/** Téléphone : autorisation, canal des rappels et notifications en attente. */
const mockTelephone = {
  granted: false,
  canAskAgain: true,
  canalCoupe: false,
  /** Réponse du pilote à la question du téléphone. */
  accepte: true,
  demandes: 0,
  enPanne: false,
  /** Le téléphone garde les rappels qu'on lui demande d'annuler. */
  refuseAnnuler: false,
  /** Il ne dit pas si les notifications sont autorisées. */
  autorisationIllisible: false,
  prevues: new Map<string, Prevue>(),
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { NONE: 2, HIGH: 6 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  getPermissionsAsync: async () => {
    if (mockTelephone.autorisationIllisible) throw new Error('téléphone');
    return { granted: mockTelephone.granted, canAskAgain: mockTelephone.canAskAgain };
  },
  requestPermissionsAsync: async () => {
    mockTelephone.demandes += 1;
    mockTelephone.granted = mockTelephone.accepte;
    mockTelephone.canAskAgain = mockTelephone.accepte;
  },
  setNotificationChannelAsync: async () => ({ importance: mockTelephone.canalCoupe ? 2 : 6 }),
  getAllScheduledNotificationsAsync: async () => {
    if (mockTelephone.enPanne) throw new Error('téléphone');
    return [...mockTelephone.prevues.values()];
  },
  cancelScheduledNotificationAsync: async (id: string) => {
    if (mockTelephone.refuseAnnuler) throw new Error('téléphone');
    mockTelephone.prevues.delete(id);
  },
  scheduleNotificationAsync: async (prevue: Prevue) => void mockTelephone.prevues.set(prevue.identifier, prevue),
}));

const { bat } = fr;
const { stockage, rappel } = bat;
const JOUR_MS = 24 * 3_600_000;
const PLUS = /^\+1 cycle/;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let ecouteurs: ((etat: AppStateStatus) => void)[];
let creees = 0;

const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const creer = async (etat?: EtatBatterie, chargee?: string) => {
  creees += 1;
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-07', code: `CODE${'ABCDEFGH'[creees % 8]}AAA`, s: 6, capacite_mah: 1300 });
  if (chargee) await donnees.depots.batteries.marquerChargee(id, chargee);
  if (etat) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const ilYA = (jours: number) => new Date(Date.now() - jours * JOUR_MS).toISOString();
const chargeDe = async (id: string) => (await donnees.depots.batteries.lire(id))!.chargee_depuis;
const marquages = async (id: string) => (await donnees.depots.batteries.listerEvenements(id)).filter(({ type }) => type !== 'etat').map(({ type }) => type);
const delaiEnBase = () => donnees.depots.reglages.lire('jours_rappel_stockage');
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
/** Laisse finir ce que rien n'annonce à l'écran. */
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
/** De la plus proche à la plus lointaine : l'identifiant finit par le moment. */
const prevues = (type: 'stockage' | 'gonflee') =>
  [...mockTelephone.prevues.values()]
    .filter(({ identifier }) => identifier.includes(`:${type}:`))
    .sort((a, b) => a.identifier.localeCompare(b.identifier))
    .map(({ content }) => ({ title: enEspacesSimples(content.title), body: enEspacesSimples(content.body) }));
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/plus/rappel');
beforeEach(async () => {
  mockStockage.clear();
  Object.assign(mockTelephone, { granted: false, canAskAgain: true, canalCoupe: false, accepte: true, demandes: 0, enPanne: false });
  Object.assign(mockTelephone, { refuseAnnuler: false, autorisationIllisible: false });
  mockTelephone.prevues.clear();
  // Heure fixe : une batterie chargée après 21 h est rappelée un jour plus tard (027), et les durées attendues changent.
  jest.setSystemTime(new Date(2026, 11, 26, 15));
  donnees = await nouvelleBase({ vraieHeure: true });
  ecouteurs = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, ecouter: (etat: AppStateStatus) => void) => {
    ecouteurs.push(ecouter);
    return { remove: () => void (ecouteurs = ecouteurs.filter((e) => e !== ecouter)) };
  }) as never);
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

const choisirEtat = async (etat: EtatBatterie) => fireEvent.press(await screen.findByRole('radio', { name: bat.etat[etat] }));

describe('échec des rappels, dit une seule fois sur chaque écran', () => {
  beforeEach(() => void (mockTelephone.granted = true));
  /** Nombre de messages d'échec visibles, bandeau et lignes confondus. */
  const dits = () => [rappel.erreur, rappel.erreur_ecartee, rappel.erreur_liste].flatMap((texte) => screen.queryAllByText(texte)).length;
  const passerDe = async (de: EtatBatterie, vers: EtatBatterie) => {
    const id = await creer(de, ilYA(1));
    await ouvrirEcran(`/batteries/${id}`);
    await laisserFaire();
    mockTelephone.enPanne = true;
    await appuyer(/^État, /);
    await choisirEtat(vers);
    await laisserFaire();
    const changer = screen.queryByRole('button', { name: bat.etat.changer });
    if (changer) await fireEvent.press(changer);
    await laisserFaire();
    expect((await donnees.depots.batteries.lire(id))!.etat).toBe(vers);
    const lus = [dits()];
    for (const retour of ['B-07', bat.liste.titre]) {
      await appuyer(retour);
      await laisserFaire();
      lus.push(dits());
    }
    return lus;
  };

  it.each([
    ['bonne', 'a_surveiller'],
    ['a_surveiller', 'bonne'],
    ['bonne', 'gonflee'],
    ['a_surveiller', 'retiree'],
    ['gonflee', 'retiree'],
    ['retiree', 'gonflee'],
  ] as const)('de %s à %s : dans « État », la fiche, puis la liste', async (de, vers) => {
    expect(await passerDe(de, vers)).toEqual([1, 1, 1]);
  });

  it.each([
    ['gonflee', 'bonne'],
    ['gonflee', 'a_surveiller'],
    ['retiree', 'bonne'],
    ['retiree', 'a_surveiller'],
  ] as const)('de %s à %s : dans « État », la fiche, puis la liste', async (de, vers) => {
    expect(await passerDe(de, vers)).toEqual([1, 1, 1]);
  });
});

describe('panneau', () => {
  it.each(['a_demander', 'gonflee'])('autorisation lente, « État » ouvert entre-temps (%s) : le panneau ne se pose pas dessus', async (cas) => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await laisserFaire();
    const notifications = jest.requireMock<{ getPermissionsAsync: () => Promise<unknown> }>('expo-notifications');
    const reponses: ((r: unknown) => void)[] = [];
    const lent = jest.spyOn(notifications, 'getPermissionsAsync').mockImplementation(() => new Promise((r) => void reponses.push(r)));
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.notee);
    await appuyer(/^État, /);
    if (cas === 'gonflee') await choisirEtat('gonflee');
    await screen.findByRole('radio', { name: bat.etat.bonne });
    lent.mockRestore();
    for (let n = 0; n < 4; n += 1) {
      await act(async () => reponses.splice(0).forEach((r) => r({ granted: false, canAskAgain: true })));
      await laisserFaire();
    }
    // Une fenêtre du téléphone passe devant tout, même ouverte par l'écran caché dessous.
    expect(screen.queryAllByText(rappel['demande.titre'], { includeHiddenElements: true })).toHaveLength(0);
  });
});

describe('bouton de charge, base et écriture', () => {
  it('passée « À surveiller » ailleurs, fiche encore ouverte : rien n’est marqué, le nouvel état s’affiche', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(stockage.marquer);
    await donnees.depots.batteries.changerEtat(id, 'a_surveiller');
    await appuyer(stockage.marquer);
    expect(await screen.findByRole('button', { name: `${bat.etat.titre}, ${bat.etat.a_surveiller}` })).toBeTruthy();
    expect(await marquages(id)).toEqual([]);
  });

  it('l’écriture dure plus d’une seconde : un appui juste après le changement du bouton n’efface pas la charge', async () => {
    mockTelephone.granted = true;
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    const vraie = donnees.depots.batteries.marquerChargee;
    jest.spyOn(donnees.depots.batteries, 'marquerChargee').mockImplementation(async (...args) => {
      passer(1200);
      await vraie(...args);
    });
    await appuyer(stockage.marquer);
    await screen.findByText(bat.charge.notee);
    await appuyer(stockage.marquee_stockage);
    await laisserFaire();
    expect(await marquages(id)).toEqual(['chargee']);
  });
});

// BUG-028 : la seconde part de la fin de l'écriture, pas de l'appui.
describe('« +1 cycle » et « -1 », écriture lente (BUG-028)', () => {
  it.each([
    [PLUS, 'ajouter', 3],
    [/^-1, retirer/, 'annulerDernier', 1],
  ] as const)('%s : un second appui juste après la confirmation ne compte pas', async (nom, ecriture, attendu) => {
    mockTelephone.granted = true;
    const id = await creer();
    await donnees.depots.cycles.ajouter(id);
    await donnees.depots.cycles.ajouter(id);
    await ouvrirEcran(`/batteries/${id}`);
    const { cycles } = donnees.depots;
    const vraie = cycles[ecriture] as (batterieId: string) => Promise<unknown>;
    jest.spyOn(cycles, ecriture).mockImplementation((async (batterieId: string) => {
      passer(1200);
      return vraie(batterieId);
    }) as never);
    await appuyer(nom);
    await screen.findByText(attendu === 3 ? 'Cycle 3 noté' : bat.fiche.cycle_retire);
    await laisserFaire();
    await appuyer(nom);
    await laisserFaire();
    expect(await cycles.compter(id)).toBe(attendu);
  });
});

describe('délai, une batterie chargée', () => {
  beforeEach(() => void (mockTelephone.granted = true));
  const plus = () => screen.getByRole('button', { name: rappel['reglage.plus.a11y'] });

  it('cinq appuis rapides : 7 en base, et un seul jeu de sept rappels à partir du septième jour', async () => {
    const id = await creer(undefined, ilYA(0));
    await ouvrirEcran('/plus/rappel');
    await screen.findByText(/^2.jours$/);
    for (let n = 0; n < 5; n += 1) await fireEvent.press(plus());
    await laisserFaire();
    expect(await delaiEnBase()).toBe('7');
    expect(prevues('stockage')).toHaveLength(7);
    const premier = [...mockTelephone.prevues.keys()].sort()[0].replace(/^.*?:stockage:/, '');
    const jours = (Date.parse(premier) - Date.parse((await chargeDe(id))!)) / JOUR_MS;
    expect(jours).toBeGreaterThanOrEqual(7 - 1 / 24);
    expect(jours).toBeLessThan(8.1);
    expect(plus()).toBeDisabled();
  });

  it('panne à la seconde écriture : l’écran montre ce qui est en base, et les rappels le suivent', async () => {
    await creer(undefined, ilYA(0));
    await ouvrirEcran('/plus/rappel');
    await screen.findByText(/^2.jours$/);
    const vraie = donnees.depots.reglages.ecrire;
    let finir = () => {};
    jest
      .spyOn(donnees.depots.reglages, 'ecrire')
      .mockImplementationOnce(async (...args) => {
        await new Promise<void>((r) => void (finir = r));
        return vraie(...args);
      })
      .mockRejectedValue(new Error('panne'));
    await fireEvent.press(plus());
    await fireEvent.press(plus());
    await laisserFaire();
    await act(async () => finir());
    await laisserFaire();
    expect(await delaiEnBase()).toBe('3');
    expect(screen.getByText(/^3.jours$/)).toBeTruthy();
    expect(visible(rappel['reglage.erreur_ecriture'])).toBe(true);
    expect(prevues('stockage')[0].body).toContain('depuis 3 jours');
  });
});

/** Tirage reproductible. */
const tirage = (graine: number) => (n: number) => (graine = (graine * 48271) % 2147483647) % n;

/** Réglage absent, illisible ou hors de 1 à 7 jours : 2 jours. */
const delaiAttendu = (reglage: string | null) => (/^\d+$/.test(reglage ?? '') && Number(reglage) >= 1 && Number(reglage) <= 7 ? Number(reglage) : 2);
/** Recalculé à part. Une batterie peut n'être due qu'après le dernier des sept rappels prévus : elle n'y est pas. */
const jourDeRappel = (chargee: string, delai: number) => {
  const c = new Date(chargee);
  const apres21h = c.getHours() * 3_600_000 + c.getMinutes() * 60_000 + c.getSeconds() * 1000 + c.getMilliseconds() > 21 * 3_600_000;
  const j = new Date(Date.UTC(c.getFullYear(), c.getMonth(), c.getDate() + delai + (apres21h ? 1 : 0)));
  return j.toISOString().slice(0, 10);
};

it('gestes au hasard, export et import compris : jamais une gonflée ni une retirée dans un rappel de stockage', async () => {
  mockTelephone.granted = true;
  const hasard = tirage(2027);
  // Départ fixe : parti de l'heure réelle, le tirage donnait un résultat différent selon le moment de la journée.
  jest.setSystemTime(new Date(2026, 11, 26, 8));
  const vus = { stockage: 0, gonflee: 0, ecartees: 0, imports: 0 };
  for (let suite = 0; suite < 25; suite += 1) {
    donnees = await nouvelleBase({ vraieHeure: true });
    mockTelephone.prevues.clear();
    const ids = [await creer(), await creer(), await creer()];
    for (let geste = 0; geste < 30; geste += 1) {
      const { batteries, reglages } = donnees.depots;
      const id = ids[hasard(3)];
      const lue = await batteries.lire(id);
      const etat = (['bonne', 'a_surveiller', 'gonflee', 'retiree'] as const)[hasard(4)];
      const affichee = lue && { ...lue, nombre_cycles: 0, dernier_cycle_le: null };
      switch (hasard(9)) {
        case 0:
        case 1:
        case 2:
          if (lue) await noterCharge(donnees.depots, lue);
          break;
        case 3:
        case 4:
          if (lue) {
            const question = await batteries.changerEtat(id, etat);
            if (question) await batteries.changerEtat(id, etat, question);
          }
          break;
        case 5: {
          const note = affichee && (await noterCycle(donnees.depots, affichee as never));
          if (note && hasard(2)) await retirerCycle(donnees.depots, id, note.id);
          break;
        }
        case 6:
          if (lue) await retirerCycle(donnees.depots, id);
          break;
        case 7:
          await reglages.ecrire('jours_rappel_stockage', ['1', '3', '7', 'abc', '30'][hasard(5)]);
          break;
        default:
          if (hasard(3)) await batteries.supprimer(ids[2]).catch(() => {});
          else {
            const { contenu } = await exporterSauvegarde(donnees.depots, {
              versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: new Date().toISOString(),
              momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
            });
            const analyse = analyserSauvegarde(contenu);
            if (!analyse.valide) throw new Error(analyse.refus);
            await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: new Date().toISOString() });
            vus.imports += 1;
          }
      }
      passer(hasard(20) * 3_600_000);
      await replanifierRappels();

      const { lignes } = await donnees.depots.batteries.lister();
      const chargees = lignes.filter(({ chargee_depuis }) => chargee_depuis !== null);
      const bonnes = chargees.filter(({ etat: e }) => e === 'bonne' || e === 'a_surveiller').length;
      const gonflees = chargees.filter(({ etat: e }) => e === 'gonflee').length;
      const nombre = ({ body }: { body: string }) => Number(/^\d+/.exec(body)![0]);
      const [auStockage, enGonflee] = [prevues('stockage'), prevues('gonflee')];
      expect(auStockage).toHaveLength(bonnes ? 7 : 0);
      expect(enGonflee).toHaveLength(gonflees ? 1 : 0);
      for (const annonce of enGonflee) expect(nombre(annonce)).toBe(gonflees);
      const delai = delaiAttendu(await delaiEnBase());
      for (const { identifier, content } of mockTelephone.prevues.values()) {
        // Répété chaque jour, sans date ni délai (BUG-040) : son nombre est vérifié juste au-dessus.
        if (identifier.includes(':gonflee:')) continue;
        const jour = /\d{4}-\d{2}-\d{2}/.exec(identifier)![0];
        const echues = chargees.filter((b) => ['bonne', 'a_surveiller'].includes(b.etat) && jourDeRappel(b.chargee_depuis!, delai) <= jour);
        expect({ jour, n: nombre(content) }).toEqual({ jour, n: echues.length });
      }
      for (const { body } of enGonflee) expect(body).not.toMatch(/stockage|3,8/);
      const jours = [...mockTelephone.prevues.keys()].map((cle) => cle.slice(0, cle.indexOf('T')));
      expect(new Set(jours).size).toBe(jours.length);
      vus.stockage += bonnes ? 1 : 0;
      vus.gonflee += gonflees ? 1 : 0;
      vus.ecartees += chargees.length > bonnes && bonnes > 0 ? 1 : 0;
    }
  }
  expect(Math.min(...Object.values(vus))).toBeGreaterThan(20);
});
