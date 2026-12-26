/** Revue de BUG-028 : « +1 cycle », « Noter un vol déjà fait », « -1 » et « Annuler » quand l'écriture dure, échoue ou que l'heure change. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';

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
const mockVibrer = jest.fn();
jest.mock('expo-haptics', () => ({ ImpactFeedbackStyle: { Medium: 'medium' }, impactAsync: async () => mockVibrer() }));
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ status: 'granted', granted: true }, async () => {}, async () => {}],
}));

const { bat, commun } = fr;
const { fiche } = bat;
const MINUTES = `${fiche.duree}, ${fiche['duree.minutes']}`;
const SECONDES = `${fiche.duree}, ${fiche['duree.secondes']}`;
const PLUS = /^Ajouter un cycle/;
const MOINS = fiche['moins_un.a11y'];
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const creer = async (etat?: EtatBatterie, plus: Partial<NouvelleBatterie> = {}) => {
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-07', code: 'CODEAAAA', s: 6, capacite_mah: 1300, ...plus });
  if (etat) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const ajouterCycles = async (id: string, nombre: number) => {
  for (let n = 0; n < nombre; n += 1) {
    await donnees.base.executer('INSERT INTO cycle (id, batterie_id, date) VALUES (?, ?, ?)', [`${id}-${n}`, id, '2026-01-01T00:00:00.000Z']);
  }
};
const lire = async (id: string) => (await donnees.depots.batteries.lister()).lignes.find((b) => b.id === id)!;
const actifs = async (id: string) => (await donnees.depots.cycles.lister(id)).filter((c) => c.annule === 0);
const ouvrir = (id: string) => ouvrirEcran(`/batteries/${id}`);
const texte = (modele: string, n: number) => modele.replace('{{n}}', String(n));
/** `renderRouter` fige les minuteries et l’heure : il faut l’avancer à la main. */
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const taper = (libelle: string, valeur: string) => fireEvent.changeText(screen.getByLabelText(libelle), valeur);
const ouvrirLigne = (libelle: string) => appuyer(`${libelle}, ${commun.ajouter}`);
/** Laisse finir une écriture que rien n'annonce à l'écran. */
const laisserEcrire = () =>
  act(async () => {
    for (let n = 0; n < 50; n += 1) await Promise.resolve();
  });
prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/scanner');
beforeEach(async () => {
  mockStockage.clear();
  mockVibrer.mockClear();
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

const VOL = fiche.vol_deja_fait;
type Ecriture = 'ajouter' | 'annulerDernier' | 'annuler';
/** Écriture que le test termine lui-même ; l'heure avance de 1,2 s entre-temps. */
function retenir(ecriture: Ecriture) {
  const { cycles } = donnees.depots;
  const vraie = cycles[ecriture] as (id: string) => Promise<unknown>;
  let liberer = () => {};
  const appels = jest.spyOn(cycles, ecriture).mockImplementationOnce((async (id: string) => {
    await new Promise<void>((ok) => (liberer = ok));
    return vraie(id);
  }) as never);
  const finir = async () => {
    passer(1200);
    liberer();
    await laisserEcrire();
  };
  return { appels, finir };
}
const nombre = async (id: string) => (await lire(id)).nombre_cycles;
const appuyerEtLaisser = async (nom: string | RegExp) => {
  await appuyer(nom);
  await laisserEcrire();
};

describe.each([
  ['« +1 cycle »', undefined, PLUS],
  ['gonflée, « Noter un vol déjà fait »', 'gonflee', VOL],
  ['retirée, « Noter un vol déjà fait »', 'retiree', VOL],
] as const)('%s, écriture lente', (_nom, etat, bouton1) => {
  it('appuis pendant l’écriture perdus, sans file d’attente ; le suivant compte une seconde après la confirmation', async () => {
    const id = await creer(etat);
    await ouvrir(id);
    const { appels, finir } = retenir('ajouter');
    await appuyerEtLaisser(bouton1);
    for (let n = 0; n < 3; n += 1) {
      passer(1100);
      await appuyerEtLaisser(bouton1);
    }
    expect(screen.queryByText(texte(fiche.cycle_note, 1))).toBeNull();
    await finir();
    expect(screen.getByText(texte(fiche.cycle_note, 1))).toBeTruthy();
    expect(appels).toHaveBeenCalledTimes(1);
    passer(999);
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(1);
    passer(1);
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(2);
    expect(mockVibrer).toHaveBeenCalledTimes(2);
  });

  it('échec : le dit, aucun cycle ; nouvel essai aussitôt, un seul cycle même en double appui', async () => {
    const id = await creer(etat);
    await ouvrir(id);
    jest.spyOn(donnees.depots.cycles, 'ajouter').mockImplementationOnce(async () => {
      passer(1200);
      throw new Error('panne');
    });
    await appuyerEtLaisser(bouton1);
    expect(screen.getByText(fiche.erreur_cycle)).toBeTruthy();
    expect(await nombre(id)).toBe(0);
    await appuyerEtLaisser(bouton1);
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(1);
  });

  it('« Annuler » ne défait que ce cycle, même en double appui et si l’annulation est lente', async () => {
    const id = await creer(etat);
    await ajouterCycles(id, 2);
    await ouvrir(id);
    const { finir } = retenir('ajouter');
    await appuyerEtLaisser(bouton1);
    await finir();
    expect(await nombre(id)).toBe(3);
    const annuler = await bouton(commun.annuler);
    await fireEvent.press(annuler); // trop tôt : sans effet
    await laisserEcrire();
    expect(await nombre(id)).toBe(3);
    passer(1000);
    const annulation = retenir('annuler');
    await act(async () => {
      annuler.props.onClick();
      annuler.props.onClick();
    });
    await annulation.finir();
    expect(screen.getByText(fiche.cycle_retire)).toBeTruthy();
    expect((await actifs(id)).map((c) => c.id)).toEqual([`${id}-0`, `${id}-1`]);
  });

  it('batterie supprimée pendant l’écriture : aucun cycle, retour à la liste', async () => {
    const id = await creer(etat);
    await ouvrir(id);
    jest.spyOn(donnees.depots.batteries, 'lire').mockImplementationOnce(async () => {
      passer(1200);
      await donnees.depots.batteries.supprimer(id);
      return null;
    });
    await appuyerEtLaisser(bouton1);
    expect(await screen.findByRole('header', { name: bat.liste.titre })).toBeTruthy();
    expect(screen.queryByText(/^Cycle \d+ noté/)).toBeNull();
    expect(await donnees.base.lire('SELECT id FROM cycle')).toEqual([]);
  });

  it.each([-3_600_000, 3_600_000])('heure changée de %i ms après la confirmation : le bouton répond', async (ecart) => {
    const id = await creer(etat);
    await ouvrir(id);
    await appuyerEtLaisser(bouton1);
    passer(ecart);
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(2);
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(2);
  });

  it.each([-3_600_000, 3_600_000])('heure changée de %i ms pendant l’écriture : un second appui ne compte pas', async (ecart) => {
    const id = await creer(etat);
    await ouvrir(id);
    const { finir } = retenir('ajouter');
    await appuyerEtLaisser(bouton1);
    passer(ecart);
    await finir();
    await appuyerEtLaisser(bouton1);
    expect(await nombre(id)).toBe(1);
  });

  it('puis « -1 » aussitôt, et l’inverse : chaque geste compte une fois', async () => {
    const id = await creer(etat);
    await ajouterCycles(id, 2);
    await ouvrir(id);
    const ajout = retenir('ajouter');
    await appuyerEtLaisser(bouton1);
    await appuyerEtLaisser(MOINS); // pendant l'écriture : perdu
    await ajout.finir();
    expect(await nombre(id)).toBe(3);
    const retrait = retenir('annulerDernier');
    await appuyerEtLaisser(MOINS);
    await retrait.finir();
    await appuyerEtLaisser(MOINS);
    expect(await nombre(id)).toBe(2);
    await appuyerEtLaisser(bouton1); // 1,2 s après la confirmation du premier ajout
    expect(await nombre(id)).toBe(3);
  });
});

it('devenue gonflée pendant l’écriture : un second appui ne note pas de « vol déjà fait »', async () => {
  const id = await creer();
  await ouvrir(id);
  const vraie = donnees.depots.batteries.lire;
  jest.spyOn(donnees.depots.batteries, 'lire').mockImplementationOnce(async (lu) => {
    passer(1200);
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    return vraie(lu);
  });
  await appuyerEtLaisser(PLUS);
  await appuyerEtLaisser(VOL);
  expect(await nombre(id)).toBe(0);
  passer(1000);
  await appuyerEtLaisser(VOL);
  expect(await nombre(id)).toBe(1);
});

describe('durée tapée, puis « +1 cycle » avec une écriture lente', () => {
  const preparer = async (secondes: string) => {
    const id = await creer();
    await ouvrir(id);
    await appuyerEtLaisser(PLUS);
    passer(1500);
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '4');
    await taper(SECONDES, secondes);
    return id;
  };

  it('valeur refusée : le cycle passe, un second appui ne compte pas', async () => {
    const id = await preparer('75');
    const { finir } = retenir('ajouter');
    await appuyerEtLaisser(PLUS);
    await finir();
    expect(screen.getByText(fiche.cycle_note_refus.replace('{{n}}', '2').replace('{{precedent}}', '1'))).toBeTruthy();
    await appuyerEtLaisser(PLUS);
    expect((await actifs(id)).map((c) => c.duree_vol_s)).toEqual([null, null]);
  });

  it('valeur impossible à écrire : aucun cycle ; nouvel essai aussitôt, un seul', async () => {
    const id = await preparer('30');
    jest.spyOn(donnees.depots.cycles, 'completer').mockImplementationOnce(async () => {
      passer(1200);
      throw new Error('panne');
    });
    await appuyerEtLaisser(PLUS);
    expect(await nombre(id)).toBe(1);
    await appuyerEtLaisser(PLUS);
    await appuyerEtLaisser(PLUS);
    expect((await actifs(id)).map((c) => c.duree_vol_s)).toEqual([270, null]);
  });
});
