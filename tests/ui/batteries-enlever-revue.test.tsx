/** Revue du 056 et du BUG-030 : jamais d'ajout d'une batterie à écarter, rien d'autre que le lien ne change, et un état périmé est toujours signalé. */
import { router } from 'expo-router';
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { quad: textes, bat, commun } = fr;
type Etat = EtatBatterie | 'illisible';
const ECARTEES: Etat[] = ['gonflee', 'retiree', 'illisible'];
const CODES = 'ABCDEFGHJK';
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let id: string;
let autre: string;
let ecoutes: jest.SpyInstance;

const visible = (texte: string | RegExp) => screen.queryAllByText(texte).length > 0;
const calmer = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const revenir = async () => {
  await act(async () => ecoutes.mock.calls.slice().forEach(([, ecouter]) => (ecouter as (e: AppStateStatus) => void)('active')));
  await calmer();
};
const creer = async (n: number) =>
  (await donnees.depots.batteries.creer({ numero: `B-0${n}`, code: `BATTAAA${CODES[n]}`, s: 6, capacite_mah: 1300, chimie: 'lipo' })).id;
const lier = (batterie: string, quad = id) => donnees.depots.batteriesQuads.associer(batterie, quad);
/** Écrit l'état sans passer par l'appli : comme un changement fait ailleurs. */
const forcerEtat = async (batterie: string, etat: Etat) => {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer('UPDATE batterie SET etat = ? WHERE id = ?', [etat === 'illisible' ? 'bizarre' : etat, batterie]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
};
const liees = async (quad = id) => [...(await donnees.depots.batteriesQuads.idsDuQuad(quad))].sort();
const caseDe = (n: number) => screen.queryAllByRole('checkbox', { name: new RegExp(`^Batterie B-0${n},`) }).at(-1);
const cochee = (n: number) => caseDe(n)?.props.accessibilityState?.checked as boolean | undefined;
const cocher = async (n: number) => {
  await fireEvent.press(caseDe(n)!);
  await calmer();
};
const ouvrirChoix = async (quad = id) => {
  await ouvrirEcran(`/quad/${quad}/batteries/choisir`);
  await screen.findByRole('header', { name: textes.batteries.choisir });
};
/** Toute la base, sauf les liens. */
const toutSaufLiens = async () => {
  const tables = await donnees.base.lire<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name <> 'batterie_quad' ORDER BY name");
  expect(tables.length).toBeGreaterThan(5);
  const contenu: Record<string, unknown> = {};
  for (const { name } of tables) contenu[name] = await donnees.base.lire(`SELECT * FROM "${name}"`);
  return JSON.stringify(contenu);
};

prechargerAppli('/atelier', '/batteries');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
  ecoutes = jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  id = (await donnees.depots.quads.creer({ nom: 'Hibou' })).id;
  autre = (await donnees.depots.quads.creer({ nom: 'Chouette' })).id;
});
afterEach(() => jest.restoreAllMocks());

describe('enlever ne touche que le lien', () => {
  it.each(ECARTEES)('%s : le reste de la base est identique, l’autre quad garde la batterie', async (etat) => {
    const batterie = await creer(1);
    await lier(batterie);
    await lier(batterie, autre);
    await donnees.depots.cycles.ajouter(batterie);
    await forcerEtat(batterie, etat);
    const avant = await toutSaufLiens();
    await ouvrirChoix();
    await cocher(1);
    expect(await liees()).toEqual([]);
    expect(await toutSaufLiens()).toBe(avant);
    await cocher(1);
    expect(await liees()).toEqual([batterie]);
    expect(await toutSaufLiens()).toBe(avant);
    expect(await liees(autre)).toEqual([batterie]);
  });
});

describe('jamais d’ajout', () => {
  /** Tirage à graine fixe (mulberry32). */
  const tirage = (graine: number) => () => {
    graine = (graine + 0x6d2b79f5) | 0;
    let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };

  const compte = { ajoutRefuse: 0, remise: 0 };
  it.each([1, 2, 3, 4, 5, 6])('gestes au hasard, graine %i : une batterie à écarter n’est remise que dans l’état où cet écran l’a enlevée', async (graine) => {
    const hasard = tirage(graine);
    const parmi = <T,>(choix: readonly T[]) => choix[Math.floor(hasard() * choix.length)];
    const ids = [await creer(0), await creer(1), await creer(2), await creer(3)];
    for (const batterie of ids.slice(0, 2)) await lier(batterie);
    const etats = new Map<string, Etat>(ids.map((batterie) => [batterie, 'bonne']));
    const changer = async (n: number, etat: Etat) => {
      etats.set(ids[n], etat);
      await forcerEtat(ids[n], etat);
    };
    await changer(1, parmi(ECARTEES));
    await changer(3, parmi(ECARTEES));
    await ouvrirChoix();
    /** Modèle : état de chaque batterie quand cet écran l'a enlevée, oublié dès qu'elle est recochée. */
    const enlevees = new Map<string, Etat>();
    const remettable = (batterie: string) => enlevees.get(batterie) === etats.get(batterie);
    /** Changée sans relecture : le geste suivant la vise. */
    let perimee: number | undefined;
    for (let geste = 0; geste < 40; geste += 1) {
      const n: number = perimee ?? Math.floor(hasard() * ids.length);
      const sorte = perimee === undefined ? hasard() : 1;
      perimee = undefined;
      if (sorte < 0.3) {
        await changer(n, parmi<Etat>(['bonne', 'a_surveiller', ...ECARTEES]));
        // Une fois sur deux, l'écran garde l'ancien état.
        if (hasard() < 0.5) {
          perimee = n;
          continue;
        }
      } else if (sorte < 0.36) {
        await screen.unmount();
        await ouvrirChoix();
        enlevees.clear();
      } else if (sorte < 0.44) {
        // Lien enlevé ou remis par un autre chemin, écran ouvert.
        if ((await liees()).includes(ids[n])) await donnees.depots.batteriesQuads.dissocier(ids[n], id);
        else await lier(ids[n]);
      } else if (caseDe(n)) {
        const avant = await liees();
        const ajout = !cochee(n);
        await cocher(n);
        const apres = await liees();
        // Les autres liens ne bougent pas.
        expect(apres.filter((batterie) => batterie !== ids[n])).toEqual(avant.filter((batterie) => batterie !== ids[n]));
        if (!ajout) {
          expect(apres).not.toContain(ids[n]);
          if (avant.includes(ids[n])) enlevees.set(ids[n], etats.get(ids[n])!);
        }
        else if (ECARTEES.includes(etats.get(ids[n])!)) {
          if (!apres.includes(ids[n])) compte.ajoutRefuse += 1;
          else {
            compte.remise += 1;
            expect(avant.includes(ids[n]) || remettable(ids[n])).toBe(true);
          }
        } else expect(apres).toContain(ids[n]);
        expect(cochee(n) ?? false).toBe(apres.includes(ids[n]));
        if (ajout) enlevees.delete(ids[n]);
      }
      // À écarter : montrée si elle est sur ce quad, ou remettable ; jamais sinon.
      await revenir();
      const surLeQuad = await liees();
      for (const [i, batterie] of ids.entries()) {
        if (ECARTEES.includes(etats.get(batterie)!)) expect(caseDe(i) !== undefined).toBe(surLeQuad.includes(batterie) || remettable(batterie));
      }
    }
  });

  it('les tirages ont bien essayé d’ajouter et de remettre une batterie à écarter', () => {
    expect(compte.ajoutRefuse).toBeGreaterThan(0);
    expect(compte.remise).toBeGreaterThan(0);
  });

  it.each(ECARTEES)('%s : appuis rapides sans attendre, puis écran rouvert : jamais proposée si elle a été enlevée', async (etat) => {
    const [a, b] = [await creer(1), await creer(2)];
    await lier(a);
    await forcerEtat(a, etat);
    await ouvrirChoix();
    await act(async () => {
      for (let n = 0; n < 5; n += 1) (caseDe(1)!.props.onClick as (e?: unknown) => void)({ stopPropagation: () => {} });
    });
    await calmer();
    // Cinq appuis sur la même case cochée : cinq fois « enlever ».
    expect(await liees()).toEqual([]);
    expect(cochee(1)).toBe(false);
    await screen.unmount();
    await ouvrirChoix();
    expect(caseDe(1)).toBeUndefined();
    expect(cochee(2)).toBe(false);
    expect(await liees()).not.toContain(b);
  });

  it('affichée « Bonne » alors qu’elle est gonflée : l’appui ne l’ajoute pas, et la relecture ratée est dite', async () => {
    const batterie = await creer(1);
    await ouvrirChoix();
    await forcerEtat(batterie, 'gonflee');
    jest.spyOn(donnees.depots, 'enTransaction').mockRejectedValue(new Error('lecture impossible'));
    await cocher(1);
    expect(await liees()).toEqual([]);
    expect(cochee(1)).toBe(false);
    expect(visible(textes.pas_a_jour)).toBe(true);
    jest.mocked(donnees.depots.enTransaction).mockRestore();
    await fireEvent.press(screen.getAllByRole('button', { name: commun.reessayer }).at(-1)!);
    await calmer();
    expect(caseDe(1)).toBeUndefined();
    expect(visible(textes.pas_a_jour)).toBe(false);
  });

  it.each<[string, () => void]>([
    ['lien vers l’autre quad (navigate)', () => router.navigate(`/quad/${autre}/batteries/choisir`)],
    ['lien vers l’autre quad (push)', () => router.push(`/quad/${autre}/batteries/choisir`)],
    ['lien vers l’autre quad (replace)', () => router.replace(`/quad/${autre}/batteries/choisir`)],
  ])('enlevée d’un quad, puis choix d’un autre quad, %s : elle n’y est pas proposée', async (_nom, aller) => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await act(async () => aller());
    await calmer();
    expect(await screen.findAllByText('Chouette')).not.toHaveLength(0);
    expect(caseDe(1)).toBeUndefined();
    expect(await liees(autre)).toEqual([]);
  });

  // Revue du 056, remarque 2.
  it('même écran, adresse changée pour un autre quad : elle n’y est pas proposée', async () => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await act(async () => router.setParams({ id: autre }));
    await calmer();
    expect(caseDe(1) === undefined).toBe(true);
  });

  // Revue du 056, remarque 1.
  it('enlevée gonflée, redevenue bonne, cochée puis décochée, de nouveau gonflée : plus proposée', async () => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await forcerEtat(batterie, 'bonne');
    await revenir();
    await cocher(1);
    expect(await liees()).toEqual([batterie]);
    await cocher(1);
    expect(await liees()).toEqual([]);
    await forcerEtat(batterie, 'gonflee');
    await revenir();
    expect(caseDe(1) === undefined).toBe(true);
  });
});

describe('remise refusée par la base', () => {
  it('enlevée gonflée, redevenue bonne, lien remis ailleurs, décochée ici, de nouveau gonflée : seul le dernier retrait compte', async () => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await forcerEtat(batterie, 'bonne');
    await lier(batterie);
    await revenir();
    expect(cochee(1)).toBe(true);
    await cocher(1);
    expect(await liees()).toEqual([]);
    await forcerEtat(batterie, 'gonflee');
    await revenir();
    expect(caseDe(1) === undefined).toBe(true);
  });

  it.each(['bonne', 'a_surveiller', ...ECARTEES] as Etat[])('base : enlevée dans l’état %s, remise selon chaque état actuel', async (enleveeEn) => {
    const { dissocier, remettre } = donnees.depots.batteriesQuads;
    const batterie = await creer(1);
    for (const actuel of ['bonne', 'a_surveiller', ...ECARTEES] as Etat[]) {
      await forcerEtat(batterie, 'bonne');
      await lier(batterie);
      await forcerEtat(batterie, enleveeEn);
      const retrait = (await dissocier(batterie, id))!;
      await forcerEtat(batterie, actuel);
      const permise = !ECARTEES.includes(actuel) || actuel === enleveeEn;
      expect(await remettre(retrait)).toBe(permise ? 'remise' : 'refusee');
      expect(await liees()).toEqual(permise ? [batterie] : []);
      expect(await liees(autre)).toEqual([]);
    }
  });

  it('enlevée gonflée, devenue retirée sans relecture : l’appui ne la remet pas, elle disparaît', async () => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await forcerEtat(batterie, 'retiree');
    await cocher(1);
    expect(await liees()).toEqual([]);
    expect(caseDe(1) === undefined).toBe(true);
  });

  it('enlevée gonflée, redevenue bonne puis cochée, lien enlevé ailleurs, de nouveau gonflée : plus proposée', async () => {
    const batterie = await creer(1);
    await lier(batterie);
    await forcerEtat(batterie, 'gonflee');
    await ouvrirChoix();
    await cocher(1);
    await forcerEtat(batterie, 'bonne');
    await revenir();
    await cocher(1);
    await donnees.depots.batteriesQuads.dissocier(batterie, id);
    await forcerEtat(batterie, 'gonflee');
    await revenir();
    expect(caseDe(1) === undefined).toBe(true);
  });
});

describe('état périmé : toujours signalé', () => {
  it.each<[string, () => string]>([
    ['fiche du quad', () => `/quad/${id}`],
    ['toutes ses batteries', () => `/quad/${id}/batteries`],
    ['choix', () => `/quad/${id}/batteries/choisir`],
  ])('%s : gonflée entre-temps, relecture ratée, avis ; relecture réussie, badge et plus d’avis', async (_nom, adresse) => {
    const batterie = await creer(1);
    await lier(batterie);
    await ouvrirEcran(adresse());
    expect((await screen.findAllByLabelText(/^Batterie B-01,/)).length).toBeGreaterThan(0);
    await forcerEtat(batterie, 'gonflee');
    mettreEnPanne();
    await revenir();
    expect(visible(bat.etat['gonflee.badge'])).toBe(false);
    expect(visible(textes.pas_a_jour)).toBe(true);
    mettreEnPanne(false);
    await revenir();
    expect(visible(bat.etat['gonflee.badge'])).toBe(true);
    expect(visible(textes.pas_a_jour)).toBe(false);
  });

  it.each<[string, (batterie: string) => string]>([
    ['onglet Batteries', () => '/batteries'],
    ['fiche de la batterie', (batterie) => `/batteries/${batterie}`],
    ['son état', (batterie) => `/batteries/${batterie}/etat`],
    ['marquage d’un lot', () => '/batteries/marquer/charger'],
    ['planche', () => '/batteries/planche'],
  ])('%s : relecture ratée, soit l’erreur, soit rien de périmé montré sans avis', async (_nom, adresse) => {
    const batterie = await creer(1);
    await ouvrirEcran(adresse(batterie));
    await calmer();
    expect(visible(/B-01/)).toBe(true);
    await forcerEtat(batterie, 'gonflee');
    mettreEnPanne();
    await revenir();
    expect(visible(/B-01/)).toBe(false);
  });
});
