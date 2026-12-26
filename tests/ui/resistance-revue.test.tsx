/** Revue du 028 : ordre, calculs refaits à part, état changé pendant la saisie, sauvegarde, aucun jugement. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions } from 'react-native';

import { ajouterMesure } from '@/batteries/resistances';
import { fuseauDuTelephone, MS_PAR_HEURE } from '@/domaine/batteries/fuseau';
import { dateDeMesure, sommeElements } from '@/domaine/batteries/resistances';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { exporterSauvegarde } from '@/sauvegarde/export';
import { analyserSauvegarde, importerSauvegarde } from '@/sauvegarde/import';
import { ecrireJour } from '@/ui/nombres';

import { creerDepotsDeTest } from '../baseSqlJs';
import { remplirAtelier } from '../jeux/atelier';
import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { bat, commun } = fr;
const { ri } = bat;
let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const creer = async (s = 6) =>
  (await donnees.depots.batteries.creer({ numero: 'B-07', code: 'ABCD2345', s, capacite_mah: 1300 })).id;
const mesurer = (id: string, valeur: number, date: string, elements?: number[]) =>
  donnees.depots.resistancesInternes.ajouter({
    batterie_id: id, valeur_totale_mohm: valeur, date, valeurs_par_element_mohm: elements,
  });
const enBase = async (id: string) => (await donnees.depots.resistancesInternes.lister(id)).lignes;
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const mesures = () =>
  screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel as string)).filter((nom) => nom.includes('milliohms'));
const laisserFaire = () => act(async () => { for (let n = 0; n < 80; n += 1) await Promise.resolve(); });

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/x/resistance', '/batteries/x/resistance/ajouter');
beforeEach(async () => {
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('état changé pendant la saisie', () => {
  /** De la fiche à la saisie, comme le pilote. */
  const allerSaisir = async (id: string) => {
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(ri.titre);
    await appuyer(ri.ajouter);
    await fireEvent.changeText(await screen.findByLabelText(`${ri.total}, milliohms`), '20');
  };

  const refuser = async (etat: 'gonflee' | 'retiree') => {
    const id = await creer();
    await allerSaisir(id);
    await donnees.depots.batteries.changerEtat(id, etat);
    await appuyer(ri.enregistrer);
    await screen.findByText(bat.etat[`${etat}.badge`]);
    return id;
  };

  it.each(['gonflee', 'retiree'] as const)('%s : rien d’enregistré', async (etat) => {
    expect(await enBase(await refuser(etat))).toEqual([]);
  });

  it.each(['gonflee', 'retiree'] as const)('%s : un seul retour mène à la fiche', async (etat) => {
    await refuser(etat);
    await appuyer('B-07');
    expect(await screen.findByText(bat.fiche.caracteristiques)).toBeTruthy();
  });

  it('illisible : rien d’enregistré, choix de l’état', async () => {
    const id = await creer();
    await allerSaisir(id);
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await donnees.base.executer("UPDATE batterie SET etat = '???' WHERE id = ?", [id]);
    await appuyer(ri.enregistrer);
    expect(await screen.findByRole('radio', { name: bat.etat.gonflee })).toBeTruthy();
    expect(await donnees.base.lire('SELECT id FROM resistance_interne')).toEqual([]);
  });

  it('supprimée : retour à la liste, rien d’enregistré', async () => {
    const id = await creer();
    await allerSaisir(id);
    await donnees.depots.batteries.supprimer(id);
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(await donnees.base.lire('SELECT id FROM resistance_interne')).toEqual([]);
  });
});

describe('calculs refaits à part', () => {
  it('2 000 sommes au hasard : exactes, demi-dixième vers le haut', () => {
    let graine = 28;
    const tirer = (n: number) => {
      graine = (graine + 0x6d2b79f5) | 0;
      let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) % n;
    };
    let demis = 0;
    for (let essai = 0; essai < 2000; essai += 1) {
      // Texte décimal, additionné en entiers exacts.
      const decimales = 1 + tirer(3);
      const entiers = Array.from({ length: 1 + tirer(12) }, () => 1 + tirer(20 * 10 ** decimales));
      const valeurs = entiers.map((n) => Number(`${Math.floor(n / 10 ** decimales)}.${String(n % 10 ** decimales).padStart(decimales, '0')}`));
      const total = entiers.reduce((somme, n) => somme + BigInt(n) * BigInt(10 ** (3 - decimales)), 0n);
      if (total % 100n === 50n) demis += 1;
      expect(sommeElements(valeurs)).toBe(Number(`${(total + 50n) / 1000n}.${((total + 50n) % 1000n) / 100n}`));
    }
    expect(demis).toBeGreaterThan(5);
  });

  const tracer = async (points: [string, number][]) => {
    const id = await creer();
    for (const [jour, valeur] of points) await mesurer(id, valeur, `${jour}T12:00:00.000Z`);
    await ouvrirEcran(`/batteries/${id}/resistance`);
    await screen.findByText(ri.limite);
    const trace = screen.getByTestId('courbe-trace', { includeHiddenElements: true }).props.d as string;
    return trace.slice(1).split('L').map((point) => point.split(' ').map(Number));
  };

  it('courbe : dates très écartées et valeurs extrêmes, à leur place depuis zéro', async () => {
    const points: [string, number][] = [['1990-01-01', 0.001], ['2020-02-29', 500_000], ['2026-12-01', 1_000_000], ['2026-12-20', 23.1]];
    const premier = Date.parse(points[0][0]);
    const duree = Date.parse(points[3][0]) - premier;
    const lus = await tracer(points);
    expect(lus).toHaveLength(4);
    points.forEach(([jour, valeur], rang) => {
      expect(lus[rang][0]).toBeCloseTo(12 + (296 * (Date.parse(jour) - premier)) / duree, 3);
      expect(lus[rang][1]).toBeCloseTo(100 - (90 * valeur) / 1_000_000, 3);
    });
  });
});

describe('ordre', () => {
  it('trois le même jour, celle du milieu supprimée puis « Annuler » : même place, même détail', async () => {
    const id = await creer(2);
    await mesurer(id, 10, '2026-06-12T10:00:00.000Z');
    await mesurer(id, 11, '2026-06-12T10:00:00.001Z', [5.25, 5.75]);
    await mesurer(id, 12, '2026-06-12T10:00:00.002Z');
    const avant = await enBase(id);
    await ouvrirEcran(`/batteries/${id}/resistance`);
    const noms = [12, 11, 10].map((n) => `${n} milliohms, le 12 juin 2026`);
    await waitFor(() => expect(mesures()).toEqual(noms));
    await appuyer(/^11 milliohms/);
    await appuyer(ri.supprimer);
    await screen.findByText(ri.supprimee);
    jest.setSystemTime(Date.now() + 1000);
    await appuyer(commun.annuler);
    await waitFor(() => expect(mesures()).toEqual(noms));
    expect(await enBase(id)).toEqual(avant);
  });

  it('chaque jour de deux ans, changements d’heure compris : enregistré à midi ce jour-là, jamais la veille', () => {
    const maintenant = Date.parse('2027-12-31T18:00:00.000Z');
    for (let jour = Date.UTC(2026, 0, 1) / (24 * MS_PAR_HEURE); jour < Date.UTC(2027, 11, 31) / (24 * MS_PAR_HEURE); jour += 1) {
      const attendu = new Date(jour * 24 * MS_PAR_HEURE).toISOString().slice(0, 10);
      const date = new Date(dateDeMesure(jour, [], maintenant, fuseauDuTelephone));
      expect([ecrireJour(date), date.getHours()]).toEqual([attendu, 12]);
      const suivante = new Date(dateDeMesure(jour, [date.toISOString()], maintenant, fuseauDuTelephone));
      expect(suivante.getTime() - date.getTime()).toBe(1);
    }
  });
});

it('export puis import : mêmes mesures, même ordre, même détail ; les abîmées ne cassent rien', async () => {
  const id = await creer(4);
  await mesurer(id, 15.3, '2026-06-12T10:00:00.000Z', [3.8, 3.84, 3.81, 3.85]);
  await mesurer(id, 14, '2026-06-12T10:00:00.001Z');
  await mesurer(id, 0.001, '2025-01-01T11:00:00.000Z');
  const { id: abimee } = await mesurer(id, 99, '2026-07-01T10:00:00.000Z');
  await donnees.base.executer("UPDATE resistance_interne SET date = 'hier' WHERE id = ?", [abimee]);
  const avant = await enBase(id);
  expect(avant.map((m) => m.valeur_totale_mohm)).toEqual([14, 15.3, 0.001]);
  const { contenu, manques } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-26T08:00:00.000Z',
    momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
  });
  expect(manques).toHaveLength(1);
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const cible = await creerDepotsDeTest();
  await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T09:00:00.000Z' });
  expect((await cible.depots.resistancesInternes.lister(id)).lignes).toEqual(avant);
});

it('export puis import d’un atelier entier : quads, cycles et résistances reviennent ensemble, ligne par ligne', async () => {
  const { b1 } = await remplirAtelier(donnees.depots);
  for (const [i, total_mohm] of [15, 16, 17].entries()) {
    const jour = Date.UTC(2026, 10, 3) / (24 * MS_PAR_HEURE);
    const elements_mohm = i === 1 ? [2.5, 2.6, 2.7, 2.7, 2.7, 2.8] : null;
    expect(await ajouterMesure(donnees.depots, b1.id, { jour, total_mohm, elements_mohm }, new Date(), fuseauDuTelephone)).toBe(true);
  }
  const { contenu, manques } = await exporterSauvegarde(donnees.depots, {
    versionAppli: '0.1.0', versionCatalogue: '2026.12.1', exporteLe: '2026-12-26T08:00:00.000Z',
    momentLocal: { jour: 20813, heure_ms: 0 }, photos: new Map(),
  });
  expect(manques.map(({ table }) => table)).toEqual(['quads']); // sa photo, non fournie ici
  const analyse = analyserSauvegarde(contenu);
  if (!analyse.valide) throw new Error(analyse.refus);
  const cible = await creerDepotsDeTest();
  await importerSauvegarde(cible.depots, analyse, { cheminsPhotos: new Map(), maintenant: '2026-12-26T09:00:00.000Z' });
  for (const table of ['cycle', 'batterie', 'batterie_quad', 'quad_piece', 'quad_historique', 'resistance_interne', 'evenement_batterie']) {
    const lire = ({ base }: Pick<typeof donnees, 'base'>) => base.lire(`SELECT * FROM ${table} ORDER BY rowid`);
    const attendues = await lire(donnees);
    expect(attendues.length).toBeGreaterThan(0);
    expect(await lire(cible)).toEqual(attendues);
  }
  const lues = async ({ depots }: Pick<typeof donnees, 'depots'>) => (await depots.resistancesInternes.lister(b1.id)).lignes;
  expect(await lues(cible)).toEqual(await lues(donnees));
  expect((await lues(cible)).map((m) => m.valeur_totale_mohm).filter((v) => v > 14)).toEqual([17, 16, 15]);
});

it('aucun jugement : stable, doublée ou en baisse, tout l’écran est le même, lecteur d’écran compris ; seul le tracé change', async () => {
  const ecran = async (valeurs: number[]) => {
    donnees = await nouvelleBase();
    const id = await creer();
    for (const [i, valeur] of valeurs.entries()) await mesurer(id, valeur, `2026-0${i + 1}-10T10:00:00.000Z`);
    const { toJSON, unmount } = await ouvrirEcran(`/batteries/${id}/resistance`);
    await screen.findByText(ri.limite);
    await laisserFaire();
    const arbre = JSON.stringify(toJSON(), (cle, valeur) => (['d', 'cy', 'id', 'nativeID'].includes(cle) ? undefined : valeur));
    await unmount();
    return arbre.replace(/\b\d\d(?= mΩ|\u00A0mΩ| milliohms)/g, 'n');
  };
  const stable = await ecran([20, 20, 20]);
  expect(stable).toContain('n milliohms');
  expect(await ecran([20, 30, 40])).toBe(stable);
  expect(await ecran([90, 50, 10])).toBe(stable);
});

it('« Total » enregistré alors que des éléments sont tapés, un refusé : le total seul, sans détail', async () => {
  const id = await creer(2);
  await ouvrirEcran(`/batteries/${id}/resistance/ajouter`);
  await fireEvent.press(await screen.findByRole('radio', { name: ri.par_element }));
  await fireEvent.changeText(await screen.findByLabelText('Élément 1, milliohms'), 'abc');
  await appuyer(ri.enregistrer);
  await screen.findAllByText(fr.perso.valeur.invalide);
  await fireEvent.press(screen.getByRole('radio', { name: ri.total }));
  await fireEvent.changeText(await screen.findByLabelText(`${ri.total}, milliohms`), '7.5');
  await appuyer(ri.enregistrer);
  await screen.findByText(ri.limite);
  expect(await enBase(id)).toMatchObject([{ valeur_totale_mohm: 7.5, valeurs_par_element_mohm: null }]);
});
