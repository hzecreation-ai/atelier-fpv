/** Revue du 057 : D37 dans tous les textes, « Scanner » qui suit la liste (import, onglets, relecture), boutons de la fiche assez grands et séparés. */
import { act, fireEvent, screen } from 'expo-router/testing-library';
import { AppState, Dimensions, type AppStateStatus } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { ESPACES } from '@/ui/theme';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {}, getAllKeysSync: () => [] },
}));

const { bat, commun } = fr;
type Donnees = Awaited<ReturnType<typeof nouvelleBase>>;
let donnees: Donnees;
let ecoutes: jest.SpyInstance;

const calmer = () =>
  act(async () => {
    for (let n = 0; n < 200; n += 1) await Promise.resolve();
  });
const revenir = async () => {
  await act(async () => ecoutes.mock.calls.slice().forEach(([, ecouter]) => (ecouter as (e: AppStateStatus) => void)('active')));
  await calmer();
};
const scanner = () => screen.queryAllByRole('button', { name: bat.liste.scanner }).length;
const ajouter = () => screen.queryAllByRole('button', { name: commun.ajouter }).length;
const visible = (texte: string) => screen.queryAllByText(texte).length > 0;
const creer = async (depots: Donnees['depots'], etat?: EtatBatterie) => {
  const { id } = await depots.batteries.creer({ numero: 'B-01', code: 'ABCD2345', s: 6, capacite_mah: 1300 });
  if (etat) await depots.batteries.changerEtat(id, etat);
  return id;
};
const importer = async (contenu: string) => {
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  await importerSauvegarde(donnees.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T11:00:00.000Z' });
};
const exporter = async () =>
  (
    await exporterSauvegarde(donnees.depots, {
      versionAppli: '0.1.0', versionCatalogue: 'x', exporteLe: '2026-12-26T10:00:00.000Z', photos: new Map(), momentLocal: { jour: 20_813, heure_ms: 0 },
    })
  ).contenu;

prechargerAppli('/batteries', '/atelier');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
  ecoutes = jest.spyOn(AppState, 'addEventListener').mockClear().mockImplementation(() => ({ remove: () => {} }) as never);
});
afterEach(() => jest.restoreAllMocks());

describe('D37 : aucun texte ne propose le stockage sans parler du gonflement', () => {
  /** Boutons, titres, confirmations et réglages : ils nomment ou notent, sans rien conseiller. */
  const SANS_CONSEIL = [
    'bat.lot.stocker', 'bat.lot.stocker_aide', 'bat.lot.valider_stocker_one', 'bat.lot.valider_stocker_other', 'bat.lot.stockees_one',
    'bat.lot.stockees_other', 'bat.lot.vide_stockage', 'bat.stockage.notif.titre', 'bat.stockage.marquee_stockage', 'bat.stockage.note',
    'bat.stockage.erreur', 'bat.rappel.reglage', 'sauvegarde.apres.notifications',
    // Ils disent de ne pas remettre celle-ci sur le chargeur.
    'bat.rappel.erreur_ecartee', 'bat.fiche.charge_gonflee.aide',
  ];
  const aPlat = (objet: object, debut = ''): [string, string][] =>
    Object.entries(objet).flatMap(([cle, valeur]) => (typeof valeur === 'string' ? [[debut + cle, valeur] as [string, string]] : aPlat(valeur, `${debut}${cle}.`)));
  const textes = aPlat(fr).filter(([, texte]) => /stockage/i.test(texte));
  const HISTORIQUE = 'sauvegarde.manque.historique_batterie';

  it('la liste des textes sans conseil est à jour', () => {
    expect(SANS_CONSEIL.filter((cle) => !textes.some(([autre]) => autre === cle))).toEqual([]);
  });
  it('tous les autres parlent du gonflement', () => {
    const oublis = textes.filter(([cle, texte]) => !SANS_CONSEIL.includes(cle) && !/gonfl/i.test(texte)).map(([cle]) => cle);
    expect(oublis.filter((cle) => cle !== HISTORIQUE)).toEqual([]);
  });
  // Revue du 057, remarque 1.
  it('historique d’une batterie incomplet après un import', () => {
    expect(textes.find(([cle]) => cle === HISTORIQUE)![1]).toMatch(/gonfl/);
  });
});

describe('« Scanner » suit la liste', () => {
  it.each([1, 1.29, 1.3, 2])('police × %s : liste vide, remplie par un import, vidée par un autre ; un seul « Ajouter »', async (fontScale) => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } });
    const vide = await exporter();
    const id = await creer(donnees.depots, 'gonflee');
    const pleine = await exporter();
    await donnees.depots.batteries.supprimer(id);
    await ouvrirEcran('/batteries');
    await calmer();
    expect([visible(bat.liste.vide), scanner(), ajouter()]).toEqual([true, 0, 1]);
    // L'import se fait dans un autre onglet.
    await fireEvent.press(screen.getAllByRole('tab')[3]);
    await calmer();
    await importer(pleine);
    await fireEvent.press(screen.getAllByRole('tab')[0]);
    await calmer();
    expect([visible(bat.liste.vide), scanner()]).toEqual([false, 1]);
    await fireEvent.press(screen.getAllByRole('tab')[3]);
    await calmer();
    await importer(vide);
    await fireEvent.press(screen.getAllByRole('tab')[0]);
    await calmer();
    expect([visible(bat.liste.vide), scanner(), ajouter()]).toEqual([true, 0, 1]);
  });

  it('vide, relecture en panne, puis réparée : là pendant l’erreur, caché ensuite', async () => {
    await ouvrirEcran('/batteries');
    await calmer();
    expect(scanner()).toBe(0);
    mettreEnPanne();
    await revenir();
    expect([visible(bat.liste.erreur), scanner()]).toEqual([true, 1]);
    mettreEnPanne(false);
    await fireEvent.press(screen.getByRole('button', { name: commun.reessayer }));
    await calmer();
    expect([visible(bat.liste.vide), scanner()]).toEqual([true, 0]);
  });
});

describe('fiche d’une batterie chargée : trois gestes séparés', () => {
  const bouton = (nom: string | RegExp) => screen.getByRole('button', { name: nom });
  type Element = ReturnType<typeof bouton>;
  const parents = (element: Element): Element[] => (element.parent ? [element.parent, ...parents(element.parent)] : []);

  it.each([
    [412, 1], [360, 1], [320, 1], [320, 1.29], [412, 1.3], [320, 2],
  ])('largeur %s, police × %s : au moins 48 de haut et de large, 12 entre eux ; chacun fait son geste', async (width, fontScale) => {
    Dimensions.set({ window: { width, height: 915, scale: 2, fontScale } });
    const id = await creer(donnees.depots);
    await donnees.depots.cycles.ajouter(id);
    await donnees.depots.batteries.marquerChargee(id);
    await ouvrirEcran(`/batteries/${id}`);
    await calmer();
    const [moins, charge, plus] = [bouton(bat.fiche['moins_un.a11y']), bouton(bat.stockage.marquee_stockage), bouton(/cycle.*B-01|B-01.*cycle/i)];
    for (const element of [moins, charge, plus]) expect(styleDe(element).minHeight).toBeGreaterThanOrEqual(48);
    const duo = parents(charge).find((parent) => parents(moins).includes(parent))!;
    const bloc = parents(plus).find((parent) => parents(moins).includes(parent))!;
    expect(styleDe(duo).gap).toBe(ESPACES.esp3);
    expect(styleDe(bloc).gap).toBe(ESPACES.esp3);
    if (styleDe(duo).flexDirection === 'row') {
      const part = (element: Element) => styleDe(parents(element)[parents(element).indexOf(duo) - 1]).flex as number;
      const libre = width - 2 * ESPACES.esp5 - ESPACES.esp3;
      expect((libre * part(moins)) / (part(moins) + part(charge))).toBeGreaterThanOrEqual(48);
      expect(part(charge)).toBeGreaterThan(part(moins));
    } else expect(fontScale).toBeGreaterThanOrEqual(1.3);
    const etat = async () => {
      const lue = (await donnees.depots.batteries.lister()).lignes[0];
      return [lue.nombre_cycles, lue.chargee_depuis !== null];
    };
    expect(await etat()).toEqual([1, true]);
    await fireEvent.press(charge);
    await calmer();
    expect(await etat()).toEqual([1, false]);
    // La ligne « Chargée » a disparu : une seconde sans effet (BUG-037).
    jest.setSystemTime(Date.now() + 1000);
    await fireEvent.press(bouton(bat.fiche['moins_un.a11y']));
    await calmer();
    expect((await etat())[0]).toBe(0);
  });
});
