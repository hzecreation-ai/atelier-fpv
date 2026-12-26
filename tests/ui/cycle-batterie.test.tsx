/** « +1 cycle », « -1 », « Annuler » et lignes facultatives de la fiche (ticket 026), sur une vraie base. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, BackHandler, Dimensions, ScrollView, type AppStateStatus } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { numeroInsecable } from '@/ui/textes';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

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
const HIER = new Date(Date.now() - 24 * 3_600_000).toISOString();
const MINUTES = `${fiche.duree}, ${fiche['duree.minutes']}`;
const SECONDES = `${fiche.duree}, ${fiche['duree.secondes']}`;
const TENSION = `${fiche.tension_repos}, ${fiche['tension_repos.unite']}`;
const PLUS = /^Ajouter un cycle/;
const MOINS = fiche['moins_un.a11y'];
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let replanifier: jest.SpyInstance;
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
const dernier = async (id: string) => (await donnees.depots.cycles.lister(id)).at(-1)!;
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
const noter = async () => {
  await appuyer(PLUS);
  await screen.findByText(/^Cycle \d+ noté/);
  passer(1500);
};

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/scanner');
beforeEach(async () => {
  mockStockage.clear();
  mockVibrer.mockClear();
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  replanifier = jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('« +1 cycle »', () => {
  it.each(['Annuler', '-1'])('42 cycles, chargée depuis hier : 43, puis « %s » remet 42 et la charge d’hier', async (retour) => {
    const id = await creer();
    await ajouterCycles(id, 42);
    await donnees.depots.batteries.marquerChargee(id, HIER);
    await ouvrir(id);
    const plus = await bouton('Ajouter un cycle. Batterie B-07, 42 cycles.');
    expect(styleDe(plus).minHeight).toBe(112);
    expect(screen.queryByText(fiche.quad)).toBeNull();
    expect(screen.queryByText(fiche.duree)).toBeNull();
    expect(screen.queryByRole('button', { name: bat.scan.suivante })).toBeNull();
    await fireEvent.press(plus);
    expect(await screen.findByText(texte(fiche.cycle_note_plus_chargee, 43))).toBeTruthy();
    expect(screen.getByLabelText('43 cycles')).toBeTruthy();
    expect(screen.queryByText(/^Chargée/)).toBeNull();
    expect(screen.getByRole('header', { name: texte(fiche.cycle_facultatif, 43) })).toBeTruthy();
    expect(mockVibrer).toHaveBeenCalledTimes(1);

    passer(1000);
    await appuyer(retour === 'Annuler' ? commun.annuler : MOINS);
    expect(await screen.findByText(fiche.cycle_retire_chargee)).toBeTruthy();
    expect(screen.getByLabelText('42 cycles')).toBeTruthy();
    expect(screen.getByText('Chargée depuis 1 jour')).toBeTruthy();
    expect(screen.queryByText(fiche.duree)).toBeNull();
    expect(await lire(id)).toMatchObject({ nombre_cycles: 42, chargee_depuis: HIER });
    expect(replanifier).toHaveBeenCalledTimes(2);
  });

  it('deux appuis en moins d’une seconde : un cycle ; un autre après une seconde : deux', async () => {
    const id = await creer();
    await ouvrir(id);
    const plus = await bouton(PLUS);
    await act(async () => {
      plus.props.onClick();
      plus.props.onClick();
    });
    await screen.findByText(texte(fiche.cycle_note, 1));
    passer(999);
    await appuyer(PLUS);
    expect((await lire(id)).nombre_cycles).toBe(1);
    passer(1);
    await appuyer(PLUS);
    expect(await screen.findByText(texte(fiche.cycle_note, 2))).toBeTruthy();
    expect((await lire(id)).nombre_cycles).toBe(2);
  });

  it.each([
    [PLUS, 'ajouter', [3, 4]],
    [MOINS, 'annulerDernier', [1, 0]],
  ] as const)('écriture de 1,2 s, %s : ignoré jusqu’à une seconde après la confirmation, puis compté (BUG-028)', async (nom, ecriture, [un, deux]) => {
    const id = await creer();
    await ajouterCycles(id, 2);
    await ouvrir(id);
    const { cycles } = donnees.depots;
    const vraie = cycles[ecriture] as (batterieId: string) => Promise<unknown>;
    jest.spyOn(cycles, ecriture).mockImplementation((async (batterieId: string) => {
      passer(1200);
      return vraie(batterieId);
    }) as never);
    await appuyer(nom);
    await laisserEcrire();
    passer(999);
    await appuyer(nom);
    await laisserEcrire();
    expect((await lire(id)).nombre_cycles).toBe(un);
    passer(1);
    await appuyer(nom);
    await laisserEcrire();
    expect((await lire(id)).nombre_cycles).toBe(deux);
  });

  it.each([
    [PLUS, 'ajouter', fiche.erreur_cycle, 3],
    [MOINS, 'annulerDernier', fiche.erreur_retrait, 1],
  ] as const)('écriture lente en échec, %s : un nouvel essai marche aussitôt', async (nom, ecriture, erreur, attendu) => {
    const id = await creer();
    await ajouterCycles(id, 2);
    await ouvrir(id);
    jest.spyOn(donnees.depots.cycles, ecriture).mockImplementationOnce(async () => {
      passer(1200);
      throw new Error('panne');
    });
    await appuyer(nom);
    await screen.findByText(erreur);
    await appuyer(nom);
    await laisserEcrire();
    expect((await lire(id)).nombre_cycles).toBe(attendu);
  });

  it('double appui à l’endroit d’« Annuler » : le cycle et la confirmation restent ; après une seconde, « Annuler » marche', async () => {
    const id = await creer();
    await ouvrir(id);
    await appuyer(PLUS);
    await screen.findByText(texte(fiche.cycle_note, 1));
    passer(999);
    await appuyer(commun.annuler);
    await laisserEcrire();
    expect(screen.getByText(texte(fiche.cycle_note, 1))).toBeTruthy();
    expect((await lire(id)).nombre_cycles).toBe(1);
    passer(1);
    await appuyer(commun.annuler);
    expect(await screen.findByText(fiche.cycle_retire)).toBeTruthy();
    expect((await lire(id)).nombre_cycles).toBe(0);
  });

  it('heure du téléphone reculée : le bouton répond encore', async () => {
    const id = await creer();
    await ouvrir(id);
    await noter();
    passer(-3_600_000);
    await appuyer(PLUS);
    expect(await screen.findByText(texte(fiche.cycle_note, 2))).toBeTruthy();
  });

  it('échec : le compteur garde sa valeur, le dit, et un nouvel essai marche aussitôt', async () => {
    const id = await creer();
    await ouvrir(id);
    mettreEnPanne();
    await appuyer(PLUS);
    expect(await screen.findByText(fiche.erreur_cycle)).toBeTruthy();
    expect(screen.getByLabelText('0 cycle')).toBeTruthy();
    expect(mockVibrer).not.toHaveBeenCalled();
    mettreEnPanne(false);
    await appuyer(PLUS);
    expect(await screen.findByText(texte(fiche.cycle_note, 1))).toBeTruthy();
  });

  it('rappels en panne : le cycle est noté quand même', async () => {
    replanifier.mockRejectedValue(new Error('téléphone'));
    const id = await creer();
    await ouvrir(id);
    await noter();
    expect((await lire(id)).nombre_cycles).toBe(1);
  });

  it('devenue gonflée depuis l’affichage : l’avertissement, aucun cycle', async () => {
    const id = await creer();
    await ouvrir(id);
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await appuyer(PLUS);
    expect(await screen.findByText(bat.scan.gonflee.resume)).toBeTruthy();
    expect((await lire(id)).nombre_cycles).toBe(0);
    expect(mockVibrer).not.toHaveBeenCalled();
  });

  it('police × 2 à 320 : « +1 cycle » avant le nom et les caractéristiques', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    const rendu = await ouvrir(await creer(undefined, { nom: 'Verte' }));
    const ordre = JSON.stringify(rendu.toJSON());
    expect(ordre.indexOf('+1 cycle')).toBeLessThan(ordre.indexOf('Verte'));
    await rendu.unmount();
  });
});

describe('numéro long', () => {
  const LONG = 'Grande batterie longue distance 01';
  const titre = () => screen.getAllByRole('header')[0];
  const petitEcran = () => Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });

  it('police × 2 à 320 : une ligne, coupée au milieu ; entier au lecteur d’écran et sous les boutons', async () => {
    petitEcran();
    const rendu = await ouvrir(await creer('a_surveiller', { numero: LONG }));
    expect(titre().props).toMatchObject({ numberOfLines: 1, accessibilityLabel: LONG });
    expect(enEspacesSimples(titre().props.children)).toMatch(/^G.*…\s?.*01$/);
    const ordre = JSON.stringify(rendu.toJSON()).replace(`"accessibilityLabel":"${LONG}"`, '');
    expect(ordre.lastIndexOf(LONG)).toBeGreaterThan(ordre.indexOf('+1 cycle'));
    expect(screen.queryByText(LONG)).toBeNull();
    expect(screen.getByText(LONG, { includeHiddenElements: true })).toBeTruthy();
  });

  it('police × 2, « B-07 » : pas coupé, pas répété', async () => {
    petitEcran();
    await ouvrir(await creer());
    expect(screen.getAllByText('B-07', { includeHiddenElements: true })).toHaveLength(1);
  });

  it.each(['gonflee', 'retiree'] as const)('police × 2, %s : entier en haut, sans coupure', async (etat) => {
    petitEcran();
    await ouvrir(await creer(etat, { numero: LONG }));
    const numero = screen.getAllByText(LONG, { includeHiddenElements: true });
    expect(numero).toHaveLength(1);
    expect(numero[0].props.accessibilityRole).toBe('header');
    expect(numero[0].props.numberOfLines).toBeUndefined();
  });

  it('police normale : entier', async () => {
    await ouvrir(await creer(undefined, { numero: LONG }));
    expect(titre().props.children).toBe(LONG);
    expect(titre().props.numberOfLines).toBeUndefined();
  });
});

describe('« -1 »', () => {
  it('0 cycle : désactivé, avec la raison', async () => {
    await ouvrir(await creer());
    expect(await bouton(MOINS)).toBeDisabled();
    expect(screen.getByText(fiche['moins_un.aucun'])).toBeTruthy();
  });

  it('échec de « -1 », puis de « Annuler » : le compteur ne bouge pas, le dit', async () => {
    const id = await creer();
    await ouvrir(id);
    await noter();
    mettreEnPanne();
    await appuyer(MOINS);
    expect(await screen.findByText(fiche.erreur_retrait)).toBeTruthy();
    mettreEnPanne(false);
    await noter();
    mettreEnPanne();
    await appuyer(commun.annuler);
    expect(await screen.findByText(fiche.erreur_retrait)).toBeTruthy();
    expect(screen.getByLabelText('2 cycles')).toBeTruthy();
  });

  it('deux appuis rapprochés : un seul cycle retiré', async () => {
    const id = await creer();
    await ajouterCycles(id, 5);
    await ouvrir(id);
    const moins = await bouton(MOINS);
    await act(async () => {
      moins.props.onClick();
      moins.props.onClick();
    });
    await screen.findByText(fiche.cycle_retire);
    await appuyer(MOINS);
    expect((await lire(id)).nombre_cycles).toBe(4);
  });
});

describe('gonflée ou retirée', () => {
  it.each([['gonflee', bat.scan.gonflee.resume], ['retiree', bat.scan.retiree.resume]] as const)(
    '%s et chargée : « Noter un vol déjà fait » sans changer l’état ni rien de facultatif',
    async (etat, resume) => {
      const id = await creer(etat);
      await donnees.depots.batteries.marquerChargee(id, HIER);
      await ouvrir(id);
      expect(await screen.findByText(resume)).toBeTruthy();
      expect(screen.queryByText(fiche.bouton_cycle)).toBeNull();
      expect(screen.getByText(fiche[`vol_deja_fait.aide_${etat}`])).toBeTruthy();
      expect(styleDe(await bouton(fiche.vol_deja_fait)).minHeight).toBe(56);
      await appuyer(fiche.vol_deja_fait);
      expect(await screen.findByText(texte(fiche.cycle_note_plus_chargee, 1))).toBeTruthy();
      expect(screen.queryByText(fiche.duree)).toBeNull();
      expect(await lire(id)).toMatchObject({ etat, nombre_cycles: 1, chargee_depuis: null });
      passer(1000);
      await appuyer(commun.annuler);
      expect(await screen.findByText(fiche.cycle_retire_chargee)).toBeTruthy();
      expect(await lire(id)).toMatchObject({ etat, nombre_cycles: 0, chargee_depuis: HIER });
    },
  );
});

describe('lignes facultatives', () => {
  it('durée du cycle 43 tapée, puis « Scanner la suivante » : dans le cycle 43', async () => {
    const id = await creer();
    await ajouterCycles(id, 42);
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '4');
    await taper(SECONDES, '30');
    await appuyer(bat.scan.suivante);
    expect(await screen.findByText(bat.scan.viser)).toBeTruthy();
    const cycles = await donnees.depots.cycles.lister(id);
    expect(cycles.filter((c) => c.duree_vol_s !== null)).toEqual([expect.objectContaining({ duree_vol_s: 270 })]);
    expect((await dernier(id)).duree_vol_s).toBe(270);
  });

  it('durée tapée, puis « +1 cycle » : elle reste dans le cycle d’avant, et le suivant est vide', async () => {
    const id = await creer();
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '4');
    await appuyer(PLUS);
    await screen.findByText(texte(fiche.cycle_note, 2));
    expect((await donnees.depots.cycles.lister(id)).map((c) => c.duree_vol_s)).toEqual([240, null]);
    expect(await bouton(`${fiche.duree}, ${commun.ajouter}`)).toBeTruthy();
  });

  it.each(['4,6', '25,2'])('tension « %s » : refusée, la fiche reste, le cycle aussi', async (valeur) => {
    const defiler = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockClear().mockImplementation((() => {}) as never);
    const id = await creer();
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.tension_repos);
    expect(screen.getByText(fiche['tension_repos.aide'])).toBeTruthy();
    await taper(TENSION, valeur);
    expect(screen.queryByText(fiche['tension_repos.erreur'])).toBeNull();
    for (const sortie of [bat.scan.suivante, bat.liste.titre, fiche.caracteristiques]) {
      await appuyer(sortie);
      expect(await screen.findByText(fiche['tension_repos.erreur'])).toBeTruthy();
      expect(screen.getByRole('header', { name: 'B-07' })).toBeTruthy();
    }
    expect(defiler).toHaveBeenCalledTimes(3);
    expect(await dernier(id)).toMatchObject({ annule: 0, tension_repos_mv_par_element: null });
    await taper(TENSION, '4,5');
    await appuyer(bat.scan.suivante);
    expect(await screen.findByText(bat.scan.viser)).toBeTruthy();
    expect((await dernier(id)).tension_repos_mv_par_element).toBe(4500);
  });

  describe('« +1 cycle » avec une valeur refusée', () => {
    const refus = (modele: string, n: number) => texte(modele, n).replace('{{precedent}}', String(n - 1));
    /** Cycle 43, durée 4 min 75. « 4 » s'enregistre en passant aux secondes, comme sur le téléphone. */
    const taperDureeRefusee = async () => {
      const id = await creer();
      await ajouterCycles(id, 42);
      await ouvrir(id);
      await noter();
      const cycle43 = (await dernier(id)).id;
      await ouvrirLigne(fiche.duree);
      await taper(MINUTES, '4');
      await fireEvent(screen.getByLabelText(MINUTES), 'blur');
      await laisserEcrire();
      expect((await dernier(id)).duree_vol_s).toBe(240);
      await taper(SECONDES, '75');
      const lireCycle43 = async () => (await donnees.depots.cycles.lister(id)).find((c) => c.id === cycle43)!;
      return { id, lireCycle43 };
    };

    it('le cycle passe, la confirmation dit ce qui manque, « Annuler » garde la tension du cycle 43', async () => {
      const { id, lireCycle43 } = await taperDureeRefusee();
      await ouvrirLigne(fiche.tension_repos);
      await taper(TENSION, '3,8');
      mockVibrer.mockClear();
      await appuyer(PLUS);
      expect(await screen.findByText(refus(fiche.cycle_note_refus, 44))).toBeTruthy();
      expect(screen.getByLabelText('44 cycles')).toBeTruthy();
      expect(mockVibrer).toHaveBeenCalledTimes(1);
      expect(await bouton(`${fiche.duree}, ${commun.ajouter}`)).toBeTruthy();
      expect(await bouton(`${fiche.tension_repos}, ${commun.ajouter}`)).toBeTruthy();
      expect(await lireCycle43()).toMatchObject({ duree_vol_s: null, tension_repos_mv_par_element: 3800 });
      expect((await donnees.depots.cycles.lister(id)).filter((c) => c.duree_vol_s !== null)).toEqual([]);
      passer(1000);
      await appuyer(commun.annuler);
      expect(await screen.findByText(fiche.cycle_retire)).toBeTruthy();
      expect(screen.getByLabelText('43 cycles')).toBeTruthy();
      expect(await lireCycle43()).toMatchObject({ annule: 0, tension_repos_mv_par_element: 3800 });
    });

    it('rechargée entre-temps : le texte dit aussi qu’elle n’est plus marquée chargée', async () => {
      const { id } = await taperDureeRefusee();
      await donnees.depots.batteries.marquerChargee(id);
      await appuyer(PLUS);
      expect(await screen.findByText(refus(fiche.cycle_note_refus_plus_chargee, 44))).toBeTruthy();
    });

    const passerEnRetiree = async () => {
      await appuyer(fiche['menu.a11y']);
      await appuyer(bat.supprimer);
      await appuyer(bat.supprimer);
      await appuyer(bat['supprimer.retirer']);
    };

    it('« Passer en Retirée » : la tension valable est gardée, la durée refusée ne bloque pas', async () => {
      const { id } = await taperDureeRefusee();
      await ouvrirLigne(fiche.tension_repos);
      await taper(TENSION, '3,8');
      await passerEnRetiree();
      expect(await screen.findByText(bat.scan.retiree.resume)).toBeTruthy();
      expect(await lire(id)).toMatchObject({ etat: 'retiree', nombre_cycles: 43 });
      expect(await dernier(id)).toMatchObject({ duree_vol_s: null, tension_repos_mv_par_element: 3800 });
      const perdue = await screen.findByText(texte(fiche.valeur_refusee_perdue, 43));
      expect(perdue.props.accessibilityLiveRegion).toBeUndefined();
      // Dans la page, entre la consigne et le numéro. « Cycle 43 noté » finit son temps ; elle reste.
      const ordre = screen.getAllByText(/./).map(({ props }) => props.children);
      const rang = ordre.indexOf(perdue.props.children);
      expect(rang).toBeGreaterThan(ordre.indexOf(bat.scan.retiree.resume));
      expect(rang).toBeLessThan(ordre.indexOf(numeroInsecable('B-07')));
      await act(async () => jest.advanceTimersByTime(10_000));
      expect(screen.queryByText(texte(fiche.cycle_note, 43))).toBeNull();
      expect(screen.getByText(texte(fiche.valeur_refusee_perdue, 43))).toBeTruthy();
      expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalledWith(texte(fiche.valeur_refusee_perdue, 43));
      await appuyer(MOINS);
      expect(await screen.findByText(fiche.cycle_retire)).toBeTruthy();
      expect((await lire(id)).nombre_cycles).toBe(42);
      expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
    });

    it('« Passer en Retirée », puis un autre vol noté : la perte du cycle 43 disparaît', async () => {
      const { id } = await taperDureeRefusee();
      await passerEnRetiree();
      await screen.findByText(texte(fiche.valeur_refusee_perdue, 43));
      passer(1500);
      await appuyer(fiche.vol_deja_fait);
      await screen.findByText(texte(fiche.cycle_note, 44));
      expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
      expect((await lire(id)).nombre_cycles).toBe(44);
    });

    it('« Passer en Retirée » : la fiche défilée remonte au bloc de sécurité', async () => {
      await taperDureeRefusee();
      const defiler = jest.spyOn(ScrollView.prototype as never, 'scrollTo' as never).mockClear().mockImplementation((() => {}) as never);
      await passerEnRetiree();
      await screen.findByText(bat.scan.retiree.resume);
      expect(defiler.mock.calls).toEqual([[{ y: 0, animated: false }]]);
    });

    it.each(['', '4'])('« Passer en Retirée », durée « %s » : rien de refusé, aucun texte', async (minutes) => {
      const id = await creer();
      await ouvrir(id);
      await noter();
      await ouvrirLigne(fiche.duree);
      await taper(MINUTES, minutes);
      await passerEnRetiree();
      await screen.findByText(bat.scan.retiree.resume);
      await laisserEcrire();
      expect(screen.queryByText(/^Cycle 1\s:/)).toBeNull();
    });

    it('« Passer en Retirée » en échec : son message seul, saisie gardée, rien de perdu', async () => {
      const { id } = await taperDureeRefusee();
      jest.spyOn(donnees.depots.batteries, 'changerEtat').mockRejectedValue(new Error('panne'));
      await passerEnRetiree();
      expect(await screen.findByText(bat.etat.echec.replace('{{numero}}', 'B-07').replace('{{etat}}', bat.etat.bonne))).toBeTruthy();
      await laisserEcrire();
      expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
      expect(screen.getByLabelText(SECONDES).props.value).toBe('75');
      expect((await lire(id)).etat).toBe('bonne');
    });

    it.each(['gonflee', 'retiree', 'a_surveiller'] as const)('état changé ailleurs (%s), puis « +1 cycle » : rien de perdu sans le dire', async (etat) => {
      const { id } = await taperDureeRefusee();
      await donnees.depots.batteries.changerEtat(id, etat);
      passer(1500);
      await appuyer(PLUS);
      await laisserEcrire();
      expect(await lire(id)).toMatchObject({ etat, nombre_cycles: 43 });
      const perdue = screen.queryByText(texte(fiche.valeur_refusee_perdue, 43));
      if (etat === 'a_surveiller') {
        expect(perdue).toBeNull();
        expect(screen.getByLabelText(SECONDES).props.value).toBe('75');
      } else expect(perdue).toBeTruthy();
    });

    describe('« État » s’ouvre toujours (BUG-024)', () => {
      const choisirEtat = async (etat: string) => fireEvent.press(await screen.findByRole('radio', { name: etat }));
      const ouvrirEtat = async () => {
        await appuyer(new RegExp(`^${bat.etat.titre}, `));
        await screen.findByRole('radio', { name: bat.etat.gonflee });
      };
      const revenir = () => appuyer('B-07');

      it.each([[bat.etat.gonflee, bat.scan.gonflee.resume, 'gonflee'], [bat.etat.retiree, bat.scan.retiree.resume, 'retiree']] as const)(
        'durée refusée, tension valable, puis « %s » : dit dans la page au retour',
        async (libelle, resume, etat) => {
          const { id } = await taperDureeRefusee();
          await ouvrirLigne(fiche.tension_repos);
          await taper(TENSION, '3,8');
          await ouvrirEtat();
          expect(await dernier(id)).toMatchObject({ duree_vol_s: null, tension_repos_mv_par_element: 3800 });
          await choisirEtat(libelle);
          await laisserEcrire();
          passer(1500);
          await revenir();
          expect(await screen.findByText(texte(fiche.valeur_refusee_perdue, 43))).toBeTruthy();
          expect(screen.getByText(resume)).toBeTruthy();
          expect(screen.queryByRole('button', { name: commun.annuler })).toBeNull();
          expect(await lire(id)).toMatchObject({ etat, nombre_cycles: 43 });
          expect(await dernier(id)).toMatchObject({ duree_vol_s: null, tension_repos_mv_par_element: 3800 });
          // Redevenue bonne : des lignes vides feraient croire la tension perdue.
          await donnees.depots.batteries.changerEtat(id, 'bonne', etat === 'gonflee' ? 'bat.etat.quitter_gonflee' : undefined);
          await act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecouter]) => ecouter('active' as AppStateStatus)));
          await bouton(PLUS);
          expect(screen.queryByText(fiche.duree)).toBeNull();
          expect((await dernier(id)).tension_repos_mv_par_element).toBe(3800);
          // Le cycle suivant a ses lignes, vides.
          await noter();
          expect(await bouton(`${fiche.duree}, ${commun.ajouter}`)).toBeTruthy();
          expect(await bouton(`${fiche.tension_repos}, ${commun.ajouter}`)).toBeTruthy();
        },
      );

      it.each([null, bat.etat.a_surveiller])('retour sans l’écarter (%s) : saisie et erreur toujours là, rien d’enregistré', async (libelle) => {
        const { id } = await taperDureeRefusee();
        await ouvrirEtat();
        if (libelle) await choisirEtat(libelle);
        await laisserEcrire();
        passer(1500);
        await revenir();
        expect(await screen.findByText(fiche['duree.erreur'])).toBeTruthy();
        expect(screen.getByLabelText(MINUTES).props.value).toBe('4');
        expect(screen.getByLabelText(SECONDES).props.value).toBe('75');
        expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
        expect((await dernier(id)).duree_vol_s).toBeNull();
        // Corrigée ensuite, puis retirée : c'est la dernière saisie qui compte.
        await taper(SECONDES, '30');
        await passerEnRetiree();
        await screen.findByText(bat.scan.retiree.resume);
        await laisserEcrire();
        expect((await dernier(id)).duree_vol_s).toBe(270);
        expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
      });

      it('valeur valable impossible à écrire : « État » s’ouvre, elle est écrite au retour', async () => {
        const { id } = await taperDureeRefusee();
        await ouvrirLigne(fiche.tension_repos);
        await taper(TENSION, '3,8');
        const completer = jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
        await ouvrirEtat();
        await choisirEtat(bat.etat.gonflee);
        await laisserEcrire();
        completer.mockRestore();
        passer(1500);
        await revenir();
        expect(await screen.findByText(texte(fiche.valeur_refusee_perdue, 43))).toBeTruthy();
        expect((await dernier(id)).tension_repos_mv_par_element).toBe(3800);
      });

      it('toujours impossible à écrire au retour : le dit', async () => {
        await taperDureeRefusee();
        await ouvrirLigne(fiche.tension_repos);
        await taper(TENSION, '3,8');
        jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
        await ouvrirEtat();
        await choisirEtat(bat.etat.gonflee);
        await laisserEcrire();
        passer(1500);
        await revenir();
        expect(await screen.findByText(texte(fiche.valeurs_non_enregistrees, 43))).toBeTruthy();
        expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
        expect(screen.queryByRole('button', { name: commun.annuler })).toBeNull();
      });

      it('cycle retiré par « -1 », puis « Retirée » : aucun bandeau pour un cycle qui n’existe plus', async () => {
        await taperDureeRefusee();
        await appuyer(MOINS);
        await screen.findByText(fiche.cycle_retire);
        await passerEnRetiree();
        await screen.findByText(bat.scan.retiree.resume);
        await laisserEcrire();
        expect(screen.queryByText(texte(fiche.valeur_refusee_perdue, 43))).toBeNull();
      });

      it('« Caractéristiques » reste bloqué par une valeur refusée', async () => {
        await taperDureeRefusee();
        await appuyer(fiche.caracteristiques);
        expect(await screen.findByText(fiche['duree.erreur'])).toBeTruthy();
        expect(screen.getByRole('button', { name: PLUS })).toBeTruthy();
      });
    });

    it('« Passer en Retirée », écriture de la valeur en panne : le dit, l’état ne change pas', async () => {
      const { id } = await taperDureeRefusee();
      await ouvrirLigne(fiche.tension_repos);
      await taper(TENSION, '3,8');
      jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
      await passerEnRetiree();
      expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
      expect((await lire(id)).etat).toBe('bonne');
      expect(screen.getByLabelText(TENSION).props.value).toBe('3,8');
    });

    it.each([bat.etat.titre, fiche.caracteristiques])('« %s » : la tension valable est enregistrée avant d’ouvrir', async (libelle) => {
      const id = await creer();
      await ouvrir(id);
      await noter();
      await ouvrirLigne(fiche.tension_repos);
      await taper(TENSION, '3,8');
      await appuyer(new RegExp(`^${libelle}`));
      await laisserEcrire();
      expect((await dernier(id)).tension_repos_mv_par_element).toBe(3800);
      expect(screen.queryByRole('button', { name: PLUS })).toBeNull();
    });

    it('« Scanner la suivante » reste bloqué ; champs vidés, il s’ouvre', async () => {
      await taperDureeRefusee();
      await appuyer(bat.scan.suivante);
      expect(await screen.findByText(fiche['duree.erreur'])).toBeTruthy();
      expect(screen.getByRole('header', { name: 'B-07' })).toBeTruthy();
      await taper(MINUTES, '');
      await taper(SECONDES, '');
      await appuyer(bat.scan.suivante);
      expect(await screen.findByText(bat.scan.viser)).toBeTruthy();
    });

    it('valeur valable impossible à écrire : aucun cycle, saisie gardée', async () => {
      const { id } = await taperDureeRefusee();
      await ouvrirLigne(fiche.tension_repos);
      await taper(TENSION, '3,8');
      const completer = jest.spyOn(donnees.depots.cycles, 'completer').mockRejectedValue(new Error('panne'));
      await appuyer(PLUS);
      expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
      expect((await lire(id)).nombre_cycles).toBe(43);
      expect(screen.getByLabelText(TENSION).props.value).toBe('3,8');
      expect(screen.getByLabelText(SECONDES).props.value).toBe('75');
      completer.mockRestore();
      await appuyer(PLUS);
      expect(await screen.findByText(refus(fiche.cycle_note_refus, 44))).toBeTruthy();
    });
  });

  it('tension basse : enregistrée en quittant le champ, sans aucun message', async () => {
    const id = await creer();
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.tension_repos);
    const avant = screen.queryAllByTestId('icone').length;
    await taper(TENSION, '3,2');
    await fireEvent(screen.getByLabelText(TENSION), 'blur');
    await laisserEcrire();
    expect((await dernier(id)).tension_repos_mv_par_element).toBe(3200);
    expect(screen.queryAllByTestId('icone')).toHaveLength(avant);
  });

  it('bouton retour du téléphone et passage en arrière-plan : enregistré', async () => {
    const retours: ((evenement: never) => boolean | null | undefined)[] = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, ecouter) => {
      retours.push(ecouter);
      return { remove: () => void retours.splice(retours.indexOf(ecouter), 1) } as never;
    });
    const id = await creer();
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '5');
    await act(async () => jest.mocked(AppState.addEventListener).mock.calls.at(-1)![1]('background' as AppStateStatus));
    await laisserEcrire();
    expect((await dernier(id)).duree_vol_s).toBe(300);
    await taper(MINUTES, '6');
    await act(async () => void expect(retours.at(-1)!({} as never)).toBe(true));
    expect(await screen.findByText(bat.avertissement.general)).toBeTruthy();
    expect((await dernier(id)).duree_vol_s).toBe(360);
  });

  it('enregistrement impossible : le dit, garde la fiche et la saisie', async () => {
    const id = await creer();
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '4');
    mettreEnPanne();
    await appuyer(bat.scan.suivante);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(MINUTES).props.value).toBe('4');
    mettreEnPanne(false);
    await appuyer(bat.scan.suivante);
    expect(await screen.findByText(bat.scan.viser)).toBeTruthy();
    expect((await dernier(id)).duree_vol_s).toBe(240);
  });

  it('un quad : choisi et enregistré ; aucun : pas de ligne', async () => {
    const id = await creer();
    const quad = await donnees.depots.quads.creer({ nom: 'Vapor' }, []);
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.quad);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Vapor' }));
    expect(await bouton(`${fiche.quad}, Vapor`)).toBeTruthy();
    await laisserEcrire();
    expect((await dernier(id)).quad_id).toBe((quad as { id: string }).id);
  });

  it('« Aucun » : en tête, coché au départ ; enlève le quad sans toucher à la durée', async () => {
    const id = await creer();
    await donnees.depots.quads.creer({ nom: 'Vapor' }, []);
    await ouvrir(id);
    await noter();
    await ouvrirLigne(fiche.duree);
    await taper(MINUTES, '4');
    await ouvrirLigne(fiche.quad);
    const choix = await screen.findAllByRole('radio');
    expect(choix.map((c) => c.props.accessibilityLabel)).toEqual([fiche['quad.aucun'], 'Vapor']);
    expect(choix[0]).toBeChecked();
    await fireEvent.press(choix[0]);
    expect(screen.queryAllByRole('radio')).toEqual([]);
    await ouvrirLigne(fiche.quad);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Vapor' }));
    await fireEvent(screen.getByLabelText(MINUTES), 'blur');
    await laisserEcrire();
    expect(await dernier(id)).toMatchObject({ quad_id: expect.any(String), duree_vol_s: 240 });
    await appuyer(`${fiche.quad}, Vapor`);
    await fireEvent.press(await screen.findByRole('radio', { name: fiche['quad.aucun'] }));
    await laisserEcrire();
    expect(await bouton(`${fiche.quad}, ${commun.ajouter}`)).toBeTruthy();
    expect(await dernier(id)).toMatchObject({ quad_id: null, duree_vol_s: 240 });
  });

  it('aucun quad : pas de ligne « Quad utilisé »', async () => {
    await ouvrir(await creer());
    await noter();
    expect(screen.getByText(fiche.duree)).toBeTruthy();
    expect(screen.queryByText(fiche.quad)).toBeNull();
  });
});

it('lecteur d’écran : la confirmation est annoncée et « Annuler » reste', async () => {
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true);
  const id = await creer();
  await ouvrir(id);
  await appuyer(PLUS);
  await screen.findByText(texte(fiche.cycle_note, 1));
  await waitFor(() =>
    expect(jest.mocked(AccessibilityInfo.announceForAccessibility).mock.calls.map(([dit]) => enEspacesSimples(dit))).toContain('Cycle 1 noté'),
  );
  expect(await bouton(commun.annuler)).toBeTruthy();
});
