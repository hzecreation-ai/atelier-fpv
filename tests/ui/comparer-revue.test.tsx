/** Revue du ticket 018 : vraies pièces au hasard, la comparaison face à l'écran des résultats ; navigation et changements entre-temps. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import { CATEGORIES } from '@/catalogue/schema';
import type { StyleVol } from '@/domaine/parametres';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { saisirPoussee } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build: textes, cal, commun } = fr;
const RESERVE = enEspacesSimples(cal.poussee.saisie_a_verifier_court);
const STYLES: readonly StyleVol[] = ['calme', 'freestyle', 'course'];
const { pieces } = chargerCatalogue();

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let graine = 18;
/** Mulberry32. */
const hasard = (n: number) => {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return Math.floor((((x ^ (x >>> 14)) >>> 0) / 2 ** 32) * n);
};
const parmi = <T,>(liste: readonly T[]) => liste[hasard(liste.length)];

const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lignes = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const lectures = () => screen.queryAllByLabelText(/./).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
const appuyer = async (name: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name }));
const titre = (name: string) => screen.findByRole('header', { name });
const poser = (id: string, role: Role, ref_id: string, quantite = 1) =>
  donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite });

/** Un châssis, puis des pièces : souvent complet, parfois troué, introuvable, lourd, à deux batteries, à la poussée saisie. */
async function tirer(nom: string, style: StyleVol) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: style });
  const absents = hasard(3) === 0 ? 5 : 0;
  for (const role of CATEGORIES) {
    if (hasard(20) < absents) continue;
    const quantite = role === 'batterie' && hasard(8) === 0 ? 2 : 1;
    await poser(id, role as Role, hasard(30) === 0 ? 'disparue' : parmi(pieces.filter((p) => p.categorie === role)).id, quantite);
  }
  if (hasard(3) === 0) await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'Lest', poids_divers_g: 20 + hasard(3000), quantite: 1 });
  if (hasard(2) === 0) await saisirPoussee(donnees.depots, id, 50 + hasard(2000)).catch(() => {});
  // Une pièce changée après la saisie : le moteur, l'hélice, la batterie (même S ou non), ou une autre, sans effet.
  if (hasard(2) === 0) {
    const role = parmi(['moteur', 'helice', 'batterie', 'camera'] as const);
    await poser(id, role, parmi(pieces.filter((p) => p.categorie === role)).id);
  }
  return id;
}

const base = async () => JSON.stringify([await donnees.depots.builds.lister(), await donnees.depots.builds.listerToutesPieces()]);

/** Ce que dit l'écran des résultats, lu tel quel : aucune préparation de l'appli n'est rappelée ici. */
async function lireResultats(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
  await screen.findByText(cal.alertes.titre);
  const [l, lus] = [lignes(), lectures()];
  const apres = (libelle: string) => l[l.indexOf(libelle) + 1];
  const poids = lus.find((x) => x.startsWith(cal.poids.titre))!;
  const prix = lus.find((x) => x.startsWith(cal.prix.titre))!;
  const compatibilite = l.slice(l.lastIndexOf(cal.alertes.titre));
  const nombre = (motif: RegExp) => Number(compatibilite.map((x) => motif.exec(x)?.[1]).find(Boolean) ?? 0);
  const seuls = (mot: string) => compatibilite.filter((x) => x === mot).length;
  const [rouges, oranges] = [seuls(cal.niveau.rouge), seuls(cal.niveau.orange)];
  const gris = seuls(cal.niveau.non_verifie) + nombre(/^(\d+) contrôles? non vérifiés?$/);
  const s = (n: number) => (n > 1 ? 's' : '');
  const comptes = [
    ...(rouges > 0 ? [`${rouges} bloquant${s(rouges)} probable${s(rouges)}`] : oranges > 0 ? [`${oranges} à vérifier`] : []),
    ...(gris > 0 ? [`${gris} non vérifié${s(gris)}`] : []),
  ];
  const lu = {
    // L'avis complet des résultats, attendu en court ailleurs dès qu'un rapport est affiché.
    aVerifier: l.includes(enEspacesSimples(cal.poussee.saisie_a_verifier)) && lus.some((x) => x.startsWith('Poussée sur poids')),
    rapport: lus.find((x) => x.startsWith('Poussée sur poids')) ?? `Poussée / poids, ${commun.donnee_manquante}`,
    temps: lus.find((x) => x.startsWith('Temps de vol : ')) ?? (apres(cal.temps.titre) === commun.donnee_manquante ? commun.donnee_manquante : 'Non calculé'),
    // « Poids total, 532,2 g, estimation, avec batterie… »
    poids: /^Poids total, ([\d ,]+ g), ([^,]+)/.exec(poids)?.slice(1) ?? [commun.donnee_manquante],
    nonComptes: l.filter((x) => x.startsWith(cal.poids.non_comptes)),
    prix: [prix.replace(`${cal.prix.titre}, `, '')],
    comptes: comptes.length > 0 ? comptes : [`${nombre(/^(\d+) contrôles? OK$/)} contrôles OK`],
  };
  await screen.unmount();
  return lu;
}

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});

it('40 paires au hasard : mêmes valeurs, mots et comptes que les résultats, au style du premier ; rien d’écrit', async () => {
  // Des prix sur une pièce sur trois : le catalogue n'en a pas.
  for (const { id, categorie, nom } of pieces.filter((_, i) => i % 3 === 0)) {
    await donnees.depots.piecesPerso.enregistrerCorrection({
      id_catalogue_origine: id, categorie, nom, prix_centimes: 100 + hasard(9000), poids_g: null, caracteristiques: {},
    } as never);
  }
  const vus = { temps: 0, nonCalcule: 0, manquant: 0, insuffisant: 0, prix: 0, reserve: 0, gris: 0, uneSeule: 0, aVerifier: 0 };
  for (let i = 0; i < 40; i += 1) {
    const style = parmi(STYLES);
    const [a, b] = [await tirer('Alpha', parmi(STYLES)), await tirer('Bravo', parmi(STYLES))];
    const avant = await base();
    await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${b}` });
    await titre(textes['comparer.titre']);
    const choix = screen.queryByRole('radio', { name: cal.style_vol[style] });
    if (choix) await fireEvent.press(choix);
    const [ecrit, lus] = [lignes(), lectures()];
    await screen.unmount();
    expect(await base()).toBe(avant);

    let temps = 0;
    let reserves = 0;
    for (const [id, nom] of [[a, 'Alpha'], [b, 'Bravo']]) {
      await donnees.depots.builds.modifier(id, { style_vol: style });
      const attendu = await lireResultats(id);
      const cases = lus.filter((x) => new RegExp(`(^|, )${nom}, (?!changer)`).test(x));
      expect(cases).toHaveLength(5);
      const [rapport, tempsLu, poids, prix, comptes] = cases;
      expect(rapport).toBe(attendu.rapport.startsWith('Poussée sur') ? `${nom}, ${attendu.rapport}${attendu.aVerifier ? `, ${RESERVE}` : ''}` : attendu.rapport.replace(', ', `, ${nom}, `));
      reserves += Number(attendu.aVerifier);
      // Sous les pièces : la même réserve, dans les mêmes cas.
      await ouvrirEcran(`/build/${id}`);
      await screen.findByRole('button', { name: textes.resultats });
      expect(lignes().filter((x) => x === RESERVE)).toHaveLength(attendu.aVerifier ? 1 : 0);
      await screen.unmount();
      const avecTemps = attendu.temps.startsWith('Temps de vol');
      expect(tempsLu).toBe(avecTemps ? `${nom}, ${attendu.temps}` : `Temps de vol, ${nom}, ${attendu.temps}`);
      expect(poids.replace(/ grammes?/, ' g')).toBe(['Poids total, avec batterie', nom, ...attendu.poids, ...attendu.nonComptes].join(', '));
      expect(prix.replace(/, À choisir : .*$/, '')).toBe(['Prix total', nom, ...attendu.prix].join(', '));
      expect(comptes).toBe([cal.alertes.titre, nom, ...attendu.comptes].join(', '));
      for (const ligne of attendu.nonComptes) expect(ecrit).toContain(ligne);
      temps += Number(avecTemps);
      vus.nonCalcule += Number(attendu.temps === 'Non calculé');
      vus.manquant += Number(attendu.temps === commun.donnee_manquante);
      vus.insuffisant += Number(/Insuffisant/.test(rapport));
      vus.prix += Number(/€/.test(prix));
      vus.reserve += Number(/À choisir/.test(prix));
      vus.gris += Number(/non vérifié/.test(comptes));
    }
    // La phrase de sécurité, une fois, dès qu'un temps est montré.
    expect(ecrit.filter((x) => x === enEspacesSimples(cal.temps_vol.securite))).toHaveLength(temps > 0 ? 1 : 0);
    expect(ecrit.filter((x) => x === RESERVE)).toHaveLength(reserves);
    vus.aVerifier += reserves;
    vus.temps += temps;
    vus.uneSeule += Number(temps === 1);
    for (const id of [a, b]) await donnees.depots.builds.supprimer(id);
  }
  // Le tirage doit avoir montré chaque cas, sinon il ne prouve rien.
  expect(Object.entries(vus).filter(([, nombre]) => nombre === 0)).toEqual([]);
}, 240_000);

const COMPLET: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
async function creer(nom: string, choix = COMPLET) {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: 'freestyle' });
  for (const [role, ref] of Object.entries(choix)) await poser(id, role as Role, ref);
  return id;
}
const enTete = () => screen.getAllByRole('button', { name: /changer de build/ }).map((e) => String(e.props.accessibilityLabel).split(',')[0]);

it('même build des deux côtés impossible : le nom de l’autre colonne n’est jamais proposé, d’un côté comme de l’autre', async () => {
  const a = await creer('Alpha');
  const b = await creer('Bravo');
  await creer('Charlie');
  await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${b}` });
  await titre(textes['comparer.titre']);
  for (let i = 0; i < 12; i += 1) {
    const cote = hasard(2);
    const [avant, reste] = [enTete()[cote], enTete()[1 - cote]];
    await appuyer(`${avant}, changer de build`);
    await titre(textes['comparer.choix']);
    expect(screen.queryByRole('button', { name: new RegExp(`^${reste}, `) })).toBeNull();
    const choisi = parmi(['Alpha', 'Bravo', 'Charlie'].filter((nom) => nom !== reste));
    await appuyer(new RegExp(`^${choisi}, `));
    await titre(textes['comparer.titre']);
    expect(enTete()[cote]).toBe(choisi);
    expect(enTete()[1 - cote]).toBe(reste);
  }
  await act(async () => router.back());
  await waitFor(() => expect(screen.queryByRole('header', { name: textes['comparer.titre'] })).toBeNull());
  expect(screen.queryByRole('header', { name: textes['comparer.choix'] })).toBeNull();
}, 30_000);

it('build changé pendant qu’on regarde ses pièces : la comparaison revient à jour ; supprimé : la liste', async () => {
  const [a, b] = [await creer('Alpha'), await creer('Bravo')];
  await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${b}` });
  await titre(textes['comparer.titre']);
  const poids = () => lectures().find((x) => x.startsWith('Poids total, avec batterie, Bravo'));
  const avant = poids();
  await appuyer('Voir les résultats de Bravo');
  await titre('Bravo');
  await donnees.depots.builds.poserPiece(b, { role: 'divers', libelle_divers: 'Lest', poids_divers_g: 100, quantite: 1 });
  await donnees.depots.builds.modifier(b, { nom: 'Delta' });
  await act(async () => router.back());
  await waitFor(() => expect(enTete()).toEqual(['Alpha', 'Delta']));
  expect(avant).toContain('532,2 grammes');
  expect(lectures().find((x) => x.startsWith('Poids total, avec batterie, Delta'))).toContain('632,2 grammes');
  await appuyer('Voir les résultats de Delta');
  await titre('Delta');
  await donnees.depots.builds.supprimer(b);
  await act(async () => router.back());
  await titre(cal.liste.titre);
});

it('double appui sur « Pièces », « Builds » et un build proposé : une seule navigation', async () => {
  const a = await creer('Alpha');
  await creer('Bravo');
  await ouvrirEcran('/builds');
  await appuyer(/^Alpha, /);
  await appuyer(textes.resultats);
  await appuyer(textes.comparer);
  const bravo = await screen.findByRole('button', { name: /^Bravo, / });
  await fireEvent.press(bravo);
  await fireEvent.press(bravo);
  await titre(textes['comparer.titre']);
  await act(async () => router.back());
  await titre('Alpha');
  const versPieces = screen.getByRole('button', { name: cal.nav.pieces });
  await fireEvent.press(versPieces);
  await fireEvent.press(versPieces);
  await screen.findByRole('button', { name: textes.menu.a11y });
  const versBuilds = screen.getByRole('button', { name: cal.liste.titre });
  await fireEvent.press(versBuilds);
  await fireEvent.press(versBuilds);
  await titre(cal.liste.titre);
  expect((await donnees.depots.builds.lire(a))!.nom).toBe('Alpha');
});

it('poussée saisie pour un autre moteur : à vérifier dans les résultats, donc aussi dans la comparaison', async () => {
  const a = await creer('Alpha');
  await saisirPoussee(donnees.depots, a, 1500);
  // Le geste que propose l'écran : dupliquer, puis changer une pièce de la copie. La poussée saisie suit.
  const copie = (await donnees.depots.builds.dupliquer(a, 'Bravo')).id;
  await poser(copie, 'moteur', 'moteur-t-motor-f1404-2900kv');
  await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${copie}` });
  await titre(textes['comparer.titre']);
  const rapport = lectures().find((x) => x.startsWith('Bravo, Poussée sur poids'));
  expect(rapport).toMatch(/vérifier/i);
});

it('« La garder », touché dans les résultats : la réserve quitte la comparaison et le résumé sous les pièces', async () => {
  const a = await creer('Alpha');
  await saisirPoussee(donnees.depots, a, 1500);
  const copie = (await donnees.depots.builds.dupliquer(a, 'Bravo')).id;
  await poser(copie, 'moteur', 'moteur-t-motor-f1404-2900kv');
  const reserves = () => lignes().filter((x) => x === RESERVE).length;
  await ouvrirEcran(`/build/${copie}`);
  await screen.findByRole('button', { name: textes.resultats });
  expect(reserves()).toBe(1);
  await appuyer(textes.menu.a11y);
  await appuyer(textes.comparer);
  await appuyer(/^Alpha, /);
  await titre(textes['comparer.titre']);
  expect(reserves()).toBe(1);
  await appuyer('Voir les résultats de Bravo');
  await appuyer(cal.poussee.garder);
  await waitFor(() => expect(screen.queryByText(cal.poussee.saisie_a_verifier)).toBeNull());
  await act(async () => router.back());
  await titre(textes['comparer.titre']);
  await waitFor(() => expect(reserves()).toBe(0));
  await act(async () => router.back());
  await screen.findByRole('button', { name: textes.menu.a11y });
  await waitFor(() => expect(reserves()).toBe(0));
});
