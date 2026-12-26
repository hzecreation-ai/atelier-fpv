/** Revue du 026 : gestes rapides, lectures croisées, sorties et caméra, dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions, Linking } from 'react-native';

import { noterCycle, retirerCycle } from '@/batteries/cycles';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli } from './lancer-appli';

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
/** Toutes les caméras allumées à cet instant, même sous un autre écran. */
const mockCameras = new Set<{ lire: (contenu: string) => void }>();
jest.mock('expo-camera', () => {
  const React = jest.requireActual('react');
  return {
    CameraView: ({ onBarcodeScanned }: { onBarcodeScanned: (lu: { data: string }) => void }) => {
      React.useEffect(() => {
        const camera = { lire: (data: string) => onBarcodeScanned({ data }) };
        mockCameras.add(camera);
        return () => void mockCameras.delete(camera);
      });
      return null;
    },
    useCameraPermissions: () => [{ status: 'granted', granted: true }, async () => {}, async () => {}],
  };
});

const { bat, commun } = fr;
const { fiche } = bat;
const SCANNER = '/batteries/scanner';
const PLUS = /^Ajouter un cycle/;
const MINUTES = `${fiche.duree}, ${fiche['duree.minutes']}`;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
/** Deux appuis avant que l'écran ait pu changer. */
const doubler = async (nom: string | RegExp) => {
  const vise = await bouton(nom);
  await act(async () => {
    vise.props.onClick();
    vise.props.onClick();
  });
};
const creer = async (numero = 'B-03', code = 'ABCD2345') =>
  (await donnees.depots.batteries.creer({ numero, code, s: 6, capacite_mah: 1300 })).id;
const cycles = async (id: string) => donnees.depots.cycles.compter(id);
const passer = (ms: number) => jest.setSystemTime(Date.now() + ms);
const laisserFaire = () =>
  act(async () => {
    for (let n = 0; n < 80; n += 1) await Promise.resolve();
  });
const lireParToutes = (contenu: string) => act(async () => [...mockCameras].forEach((camera) => camera.lire(contenu)));

prechargerAppli('/batteries', SCANNER, '/batteries/x', '/batteries/x/etat', '/batteries/ajouter');
beforeEach(async () => {
  mockStockage.clear();
  mockCameras.clear();
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('caméra', () => {
  it('« Scanner » touché deux fois : une seule caméra, éteinte sur la fiche et sur la liste', async () => {
    await creer();
    await lancerAppli();
    await doubler(bat.liste.scanner);
    await waitFor(() => expect(mockCameras.size).toBeGreaterThan(0));
    expect(mockCameras.size).toBe(1);
    await lireParToutes('AFPV:B:ABCD2345');
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
    expect(mockCameras.size).toBe(0);
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
    expect(mockCameras.size).toBe(0);
  });

  it('« Scanner la suivante » touché deux fois : une seule caméra', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 1 noté/);
    await doubler(bat.scan.suivante);
    await screen.findByText(bat.scan.viser);
    await laisserFaire();
    expect(mockCameras.size).toBe(1);
  });

  it('« Fermer » pendant la lecture de la base : la fiche ne s’ouvre pas après coup', async () => {
    await creer();
    await lancerAppli();
    await appuyer(bat.liste.scanner);
    await waitFor(() => expect(mockCameras.size).toBe(1));
    const vraie = donnees.depots.batteries.trouverParCode;
    let liberer = () => {};
    jest.spyOn(donnees.depots.batteries, 'trouverParCode').mockImplementation(async (code) => {
      await new Promise<void>((fini) => (liberer = fini));
      return vraie(code);
    });
    await lireParToutes('AFPV:B:ABCD2345');
    await appuyer(commun.fermer);
    await act(async () => liberer());
    await laisserFaire();
    expect(screen.getByText(bat.avertissement.general)).toBeTruthy();
    expect(screen.queryByText(fiche.bouton_cycle)).toBeNull();
    expect(mockCameras.size).toBe(0);
  });

  it('deux étiquettes lues coup sur coup : seule la première s’ouvre', async () => {
    await creer();
    await creer('B-04', 'EFGH2345');
    await ouvrirEcran(SCANNER);
    await waitFor(() => expect(mockCameras.size).toBe(1));
    const [camera] = [...mockCameras];
    await act(async () => {
      camera.lire('AFPV:B:ABCD2345');
      camera.lire('AFPV:B:EFGH2345');
    });
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  });
});

it.each([
  ['vide', ''],
  ['espaces', '   '],
  ['très long', `AFPV:B:ABCD2345${'A'.repeat(4000)}`],
  ['retour à la ligne', 'AFPV:B:ABCD2345\n'],
  ['espace devant', ' AFPV:B:ABCD2345'],
  ['adresse de l’appli', 'atelierfpv://batteries/ajouter?code=ABCD2345'],
  ['code piégé', "AFPV:B:'OR 1=1"],
  ['emoji de deux unités', 'AFPV:B:ABCD23\u{1F50B}'],
])('QR %s : refusé, aucun lien suivi, le scanner continue', async (_, contenu) => {
  const url = jest.spyOn(Linking, 'openURL');
  await creer();
  await ouvrirEcran(SCANNER);
  await waitFor(() => expect(mockCameras.size).toBe(1));
  await lireParToutes(contenu);
  expect(await screen.findByText(bat.scan.autre_code)).toBeTruthy();
  expect(url).not.toHaveBeenCalled();
  await lireParToutes('AFPV:B:ABCD2345');
  expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
});

describe('un geste, un cycle', () => {
  it('écriture de plus d’une seconde, bouton touché de nouveau : un cycle', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    const vraie = donnees.depots.cycles.ajouter;
    const enAttente: (() => void)[] = [];
    jest.spyOn(donnees.depots.cycles, 'ajouter').mockImplementation(async (...arguments_) => {
      await new Promise<void>((fini) => void enAttente.push(fini));
      return vraie(...arguments_);
    });
    await appuyer(PLUS);
    await laisserFaire();
    passer(1500);
    await appuyer(PLUS);
    await laisserFaire();
    await act(async () => enAttente.forEach((finir) => finir()));
    await laisserFaire();
    await screen.findByText(/^Cycle 1 noté/);
    expect(await cycles(id)).toBe(1);
  });

  it('retour aussitôt après « +1 » : un cycle, annoncé sur la liste, et « Annuler » le retire', async () => {
    const id = await creer();
    await lancerAppli();
    await fireEvent.press(await bouton(/^Batterie B-03/));
    const plus = await bouton(PLUS);
    const retour = await bouton(bat.liste.titre);
    await act(async () => {
      plus.props.onClick();
      retour.props.onClick();
    });
    expect(await screen.findByText(/^Cycle 1 noté/)).toBeTruthy();
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
    expect(await cycles(id)).toBe(1);
    passer(1500);
    await appuyer(commun.annuler);
    await screen.findByText(fiche.cycle_retire);
    expect(await cycles(id)).toBe(0);
  });

  it('même batterie scannée deux fois, sans rien toucher : aucun cycle', async () => {
    const id = await creer();
    for (let n = 0; n < 2; n += 1) {
      const rendu = await ouvrirEcran(SCANNER);
      await waitFor(() => expect(mockCameras.size).toBe(1));
      await lireParToutes('AFPV:B:ABCD2345');
      await screen.findByRole('header', { name: 'B-03' });
      await rendu.unmount();
    }
    expect(await cycles(id)).toBe(0);
  });

  it('300 gestes au hasard : compteur et charge toujours ceux du modèle, jamais sous zéro', async () => {
    const { depots } = donnees;
    const id = await creer();
    let graine = 26;
    const tirer = (n: number) => {
      graine = (graine + 0x6d2b79f5) | 0;
      let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) % n;
    };
    const affichee = async () => (await depots.batteries.lister()).lignes[0];
    let notes: string[] = [];
    const vus = new Map<string, number>();
    for (let pas = 0; pas < 300; pas += 1) {
      passer(60_000);
      const geste = (['+1', '+1', '-1', '-1', 'annuler', 'annuler deux fois'] as const)[tirer(6)];
      vus.set(geste, (vus.get(geste) ?? 0) + 1);
      if (geste === '+1') notes.push((await noterCycle(depots, await affichee()))!.id);
      else if (geste === '-1') {
        await retirerCycle(depots, id);
        notes = notes.slice(0, -1);
      } else if (notes.length > 0) {
        const vise = notes[tirer(notes.length)];
        await retirerCycle(depots, id, vise);
        if (geste === 'annuler deux fois') await retirerCycle(depots, id, vise);
        notes = notes.filter((note) => note !== vise);
      }
      const restants = (await depots.cycles.lister(id)).filter((cycle) => cycle.annule === 0).map((cycle) => cycle.id);
      expect(restants).toEqual(notes);
      expect((await affichee()).nombre_cycles).toBe(notes.length);
    }
    expect(Math.min(...vus.values())).toBeGreaterThan(20);
    expect(vus.size).toBe(4);
  });

  it('devenue illisible depuis l’affichage : choix de l’état, aucun cycle', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(PLUS);
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await donnees.base.executer("UPDATE batterie SET etat = 'neuve' WHERE id = ?", [id]);
    await appuyer(PLUS);
    expect(await screen.findByText(bat.illisible.texte)).toBeTruthy();
    expect(await cycles(id)).toBe(0);
  });

  it('supprimée depuis l’affichage : retour à la liste, aucun cycle', async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await bouton(PLUS);
    await donnees.depots.batteries.supprimer(id);
    await appuyer(PLUS);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
  });
});

it('lecteur d’écran : « Annuler » sans effet la première seconde, toujours là, puis il retire le cycle', async () => {
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
  const id = await creer();
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(PLUS);
  await screen.findByText(/^Cycle 1 noté/);
  passer(900);
  await appuyer(commun.annuler);
  await laisserFaire();
  expect(await cycles(id)).toBe(1);
  passer(100);
  await appuyer(commun.annuler);
  await screen.findByText(fiche.cycle_retire);
  expect(await cycles(id)).toBe(0);
});

it('liste : le menu et « Scanner » ensemble, le menu fermé rend « Scanner »', async () => {
  await creer();
  await lancerAppli();
  await appuyer(bat.liste['menu.a11y']);
  await bouton(bat.planche.titre);
  await appuyer(commun.annuler);
  await appuyer(bat.liste.scanner);
  await waitFor(() => expect(mockCameras.size).toBe(1));
});

describe('sorties de la fiche', () => {
  const saisir = async (minutes: string) => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 1 noté/);
    passer(1500);
    await appuyer(`${fiche.duree}, ${commun.ajouter}`);
    await fireEvent.changeText(screen.getByLabelText(MINUTES), minutes);
    return id;
  };

  it('valeur refusée : vider le champ suffit pour partir', async () => {
    await saisir('0');
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(fiche['duree.erreur'])).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText(MINUTES), '');
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
  });

  it('valeur refusée, puis « +1 cycle » : seule la confirmation en parle, pas une seconde annonce', async () => {
    const id = await saisir('0');
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 2 noté/);
    expect(await cycles(id)).toBe(2);
    expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalledWith(fiche['duree.erreur']);
  });

  it('base en panne : vider le champ suffit pour partir', async () => {
    await saisir('4');
    mettreEnPanne();
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText(MINUTES), '');
    await appuyer(bat.liste.titre);
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    expect(screen.queryByText(fiche.duree)).toBeNull();
  });

  it('« Passer en Retirée » du menu : la durée en cours de saisie est enregistrée', async () => {
    const id = await saisir('4');
    await appuyer(fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    await appuyer(bat.supprimer);
    await appuyer(bat['supprimer.retirer']);
    await screen.findByText(bat.scan.retiree.resume);
    await laisserFaire();
    expect((await donnees.depots.cycles.lister(id))[0].duree_vol_s).toBe(240);
  });
});

describe('« État » avec une valeur refusée (BUG-024)', () => {
  /** Cycle 1, quelle que soit l'espace avant les deux-points. */
  const enTexte = (modele: string) => new RegExp(`^${modele.replace('{{n}}', '1').replace(/\s/g, '\\s')}$`);
  const PERDUE = enTexte(fiche.valeur_refusee_perdue);
  const NON_ENREGISTREES = enTexte(fiche.valeurs_non_enregistrees);
  const TENSION = new RegExp(`^${fiche.tension_repos}, (?!${commun.ajouter})`);
  const ETAT = new RegExp(`^${bat.etat.titre}, `);
  /** Cycle 1, durée « 0 » refusée et tension 3,8 valable. */
  const saisir = async () => {
    const id = await creer();
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(PLUS);
    await screen.findByText(/^Cycle 1 noté/);
    passer(1500);
    await appuyer(`${fiche.duree}, ${commun.ajouter}`);
    await fireEvent.changeText(screen.getByLabelText(MINUTES), '0');
    await appuyer(`${fiche.tension_repos}, ${commun.ajouter}`);
    await fireEvent.changeText(screen.getByLabelText(TENSION), '3,8');
    return id;
  };
  const gonfler = async () => fireEvent.press(await screen.findByRole('radio', { name: bat.etat.gonflee }));
  const revenir = async () => {
    await laisserFaire();
    passer(1500);
    await appuyer('B-03');
    await screen.findByText(bat.scan.gonflee.resume);
    await laisserFaire();
  };

  it('base fermée : « État » s’ouvre ; base revenue, « Gonflée » est notée et la tension écrite au retour', async () => {
    const id = await saisir();
    mettreEnPanne();
    await appuyer(ETAT);
    await screen.findByText(bat.liste.erreur);
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    await gonfler();
    await revenir();
    expect(screen.getByText(PERDUE)).toBeTruthy();
    expect((await donnees.depots.batteries.lister()).lignes[0]).toMatchObject({ etat: 'gonflee', nombre_cycles: 1 });
    expect((await donnees.depots.cycles.lister(id))[0]).toMatchObject({ duree_vol_s: null, tension_repos_mv_par_element: 3800 });
  });

  it('« État » touché deux fois : un seul écran ; bandeau au premier retour, jamais au second', async () => {
    const id = await saisir();
    await doubler(ETAT);
    await gonfler();
    await revenir();
    expect(screen.getByText(PERDUE)).toBeTruthy();
    passer(1500);
    await appuyer(ETAT);
    await screen.findByRole('radio', { name: bat.etat.gonflee });
    await laisserFaire();
    expect(screen.queryByText(PERDUE)).toBeNull();
    await revenir();
    expect(screen.queryByText(PERDUE)).toBeNull();
    expect(await cycles(id)).toBe(1);
  });

  it('redevenue bonne, puis de nouveau gonflée : le bandeau du premier passage ne revient pas', async () => {
    const id = await saisir();
    await appuyer(ETAT);
    await gonfler();
    await revenir();
    expect(screen.getByText(PERDUE)).toBeTruthy();
    const relire = () =>
      act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecouter]) => ecouter('active')));
    await donnees.depots.batteries.changerEtat(id, 'bonne', 'bat.etat.quitter_gonflee');
    await relire();
    await bouton(PLUS);
    passer(1500);
    await appuyer(ETAT);
    await gonfler();
    await revenir();
    expect(screen.queryByText(PERDUE)).toBeNull();
  });

  it('écriture encore en panne au retour : le dit avec le cycle, une fois ; jamais « Tes saisies sont toujours là »', async () => {
    await saisir();
    jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
    await appuyer(ETAT);
    await gonfler();
    await revenir();
    expect(screen.queryByLabelText(TENSION)).toBeNull();
    expect(screen.getByText(NON_ENREGISTREES)).toBeTruthy();
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
    expect(screen.queryByText(PERDUE)).toBeNull();
    passer(1500);
    await appuyer(ETAT);
    await screen.findByRole('radio', { name: bat.etat.gonflee });
    await revenir();
    expect(screen.queryByText(NON_ENREGISTREES)).toBeNull();
  });

  it('panne à l’ouverture, écriture réussie au retour, rien de refusé : aucun bandeau', async () => {
    const id = await saisir();
    await fireEvent.changeText(screen.getByLabelText(MINUTES), '4');
    const completer = jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
    await appuyer(ETAT);
    await gonfler();
    completer.mockRestore();
    await revenir();
    expect(screen.queryByText(PERDUE)).toBeNull();
    expect(screen.queryByText(NON_ENREGISTREES)).toBeNull();
    expect((await donnees.depots.cycles.lister(id))[0]).toMatchObject({ duree_vol_s: 240, tension_repos_mv_par_element: 3800 });
  });
});

it('liste de 100 batteries et 30 000 cycles : dates lues par l’index', async () => {
  await donnees.base.executerScript(`
    WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 99)
    INSERT INTO batterie (id, numero, code, s, capacite_mah, etat, cree_le, modifie_le)
      SELECT 'b' || i, 'B-' || i, 'CODE' || (1000 + i), 6, 1300, 'bonne', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z' FROM n;
    WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 29999)
    INSERT INTO cycle (id, batterie_id, date) SELECT 'c' || i, 'b' || (i % 100), '2026-01-01T00:00:00.000Z' FROM n;`);
  const plan = await donnees.base.lire<{ detail: string }>(
    'EXPLAIN QUERY PLAN SELECT (SELECT MAX(date) FROM cycle WHERE batterie_id = batterie.id AND annule = 0) FROM batterie',
  );
  expect(plan.map(({ detail }) => detail).join()).toContain('idx_cycle_batterie');
  const { lignes } = await donnees.depots.batteries.lister();
  expect(lignes.every((ligne) => ligne.nombre_cycles === 300 && ligne.dernier_cycle_le !== null)).toBe(true);
});
