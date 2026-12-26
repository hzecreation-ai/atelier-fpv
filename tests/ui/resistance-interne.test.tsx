/** Résistance interne d'une batterie (ticket 028), dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, BackHandler, Dimensions } from 'react-native';

import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { ecrireJour } from '@/ui/nombres';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));
jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: (props: object) => jest.requireActual('react').createElement(View, { testID: 'calendrier', ...props }),
    DateTimePickerAndroid: { open: jest.fn() },
  };
});

const { bat, perso, commun } = fr;
const { ri } = bat;
const JOUR_MS = 24 * 3_600_000;
const SIX = ['3,8', '3.7', '3,9', '3,8', '4,1', '3,8'];

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const creer = async (etat: EtatBatterie = 'bonne', s = 6) => {
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-07', code: 'CODEAAAA', s, capacite_mah: 1300 });
  if (etat !== 'bonne') await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
const mesurer = (id: string, valeur: number, jour = '2026-06-12', elements?: number[]) =>
  donnees.depots.resistancesInternes.ajouter({
    batterie_id: id, valeur_totale_mohm: valeur, date: `${jour}T10:00:00.000Z`, valeurs_par_element_mohm: elements,
  });
const enBase = async (id: string) => (await donnees.depots.resistancesInternes.lister(id)).lignes;
const ouvrir = (id: string) => ouvrirEcran(`/batteries/${id}/resistance`);
const ouvrirAjout = (id: string) => ouvrirEcran(`/batteries/${id}/resistance/ajouter`);
const bouton = (nom: string | RegExp) => screen.findByRole('button', { name: nom });
const appuyer = async (nom: string | RegExp) => fireEvent.press(await bouton(nom));
const champ = (n: number) => screen.getByLabelText(`Élément ${n}, milliohms`);
const taperTotal = async (texte: string) => fireEvent.changeText(await screen.findByLabelText(`${ri.total}, milliohms`), texte);
const parElement = async () => fireEvent.press(await screen.findByRole('radio', { name: ri.par_element }));
const mesures = () =>
  screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel as string)).filter((nom) => nom.includes('milliohms'));
const choisirDate = async (jour: Date) => {
  await appuyer(/^Date, /);
  await act(async () => screen.getByTestId('calendrier').props.onValueChange({}, jour));
};

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/x/resistance', '/batteries/x/resistance/ajouter');
beforeEach(async () => {
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

/** Tout ce que le lecteur d'écran lit : le nom donné, sinon les textes d'un élément. */
const lectures = () => {
  const lire = (noeud: ReturnType<typeof screen.toJSON> | string): string[] => {
    if (noeud === null) return [];
    if (typeof noeud === 'string') return [noeud];
    if (noeud.props.importantForAccessibility === 'no-hide-descendants' || noeud.props.importantForAccessibility === 'no') return [];
    const nom = noeud.props.accessibilityLabel as string | undefined;
    return nom === undefined ? (noeud.children ?? []).flatMap((enfant) => lire(enfant as string)) : [nom];
  };
  return lire(screen.toJSON());
};

describe('fiche', () => {
  it('dernière valeur sur la ligne, qui ouvre l’historique', async () => {
    const id = await creer();
    await mesurer(id, 23.1, '2026-12-20');
    await mesurer(id, 18.6);
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(/^Résistance interne, 23,1 milliohms$/);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
  });

  it('sans mesure : la ligne seule', async () => {
    await ouvrirEcran(`/batteries/${await creer()}`);
    expect(await bouton(/^Résistance interne$/)).toBeTruthy();
  });

  const abimer = (id: string) => donnees.base.executer("UPDATE resistance_interne SET date = 'hier' WHERE id = ?", [id]);

  it.each(['2026-12-20', '2020-01-01'])('une mesure abîmée du %s, même ancienne : l’autre n’est pas donnée pour la dernière', async (jour) => {
    const id = await creer();
    await mesurer(id, 20.4);
    await abimer((await mesurer(id, 30, jour)).id);
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(/^Résistance interne, Dernière lisible : 20,4 milliohms$/);
    expect(await screen.findByText('1 mesure est abîmée et ne peut pas être affichée.')).toBeTruthy();
  });

  it('« Dernière lisible » : texte exact à l’écran', async () => {
    const id = await creer();
    await mesurer(id, 20.4);
    await abimer((await mesurer(id, 30)).id);
    await ouvrirEcran(`/batteries/${id}`);
    expect(await screen.findByText('Dernière lisible : 20,4 mΩ')).toBeTruthy();
  });

  it('seulement des mesures abîmées', async () => {
    const id = await creer();
    await abimer((await mesurer(id, 30)).id);
    await ouvrirEcran(`/batteries/${id}`);
    expect(await bouton(/^Résistance interne, Mesure illisible$/)).toBeTruthy();
    expect(screen.getByText('Mesure illisible')).toBeTruthy();
  });

  it('lecture en panne : le dit ; la valeur revient au retour sur la fiche', async () => {
    const id = await creer();
    await mesurer(id, 20.4);
    const lister = jest.spyOn(donnees.depots.resistancesInternes, 'lister').mockRejectedValue(new Error('panne'));
    await ouvrirEcran(`/batteries/${id}`);
    await appuyer(/^Résistance interne, Lecture impossible$/);
    await screen.findByText(ri.erreur);
    lister.mockRestore();
    await appuyer('B-07');
    expect(await bouton(/^Résistance interne, 20,4 milliohms$/)).toBeTruthy();
  });
});

describe('historique', () => {
  it('aucune mesure : invitation et bouton, sans courbe ni mise en garde sur une valeur', async () => {
    await ouvrir(await creer());
    expect(await screen.findByText(ri.vide)).toBeTruthy();
    expect(await bouton(ri.ajouter)).toBeTruthy();
    expect(screen.queryByTestId('courbe', { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByText(ri.limite)).toBeNull();
  });

  it.each([[1, false], [2, false], [3, true]])('%d mesures : courbe %s', async (nombre, courbe) => {
    const id = await creer();
    for (let i = 1; i <= nombre; i++) await mesurer(id, 20 + i, `2026-0${i}-10`);
    await ouvrir(id);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect(screen.getByText(ri.aide)).toBeTruthy();
    expect(screen.queryByTestId('courbe') === null).toBe(true); // ignorée du lecteur d'écran
    expect(screen.queryByTestId('courbe', { includeHiddenElements: true }) !== null).toBe(courbe);
  });

  it('la plus récente d’abord, chaque ligne lue en toutes lettres', async () => {
    const id = await creer();
    await mesurer(id, 23.1, '2026-12-20');
    await mesurer(id, 18.6, '2026-06-12');
    await mesurer(id, 20.4, '2026-09-03');
    await ouvrir(id);
    await screen.findByText(ri.limite);
    expect(mesures()).toEqual([
      '23,1 milliohms, le 20 décembre 2026', '20,4 milliohms, le 3 septembre 2026', '18,6 milliohms, le 12 juin 2026',
    ]);
    expect(screen.getAllByText('23,1 mΩ')).toHaveLength(2); // en grand, puis dans la liste
    expect(screen.getAllByText('20 déc. 2026')).toHaveLength(2);
    for (const b of screen.getAllByRole('button')) {
      const { minHeight, height } = styleDe(b);
      expect(Number(minHeight ?? height)).toBeGreaterThanOrEqual(48);
    }
  });

  it('stable ou doublée : mêmes couleurs, mêmes mots', async () => {
    const apparence = async (valeurs: number[]) => {
      donnees = await nouvelleBase();
      const id = await creer();
      for (const [i, valeur] of valeurs.entries()) await mesurer(id, valeur, `2026-0${i + 1}-10`);
      const { unmount, toJSON } = await ouvrir(id);
      await screen.findByText(ri.limite);
      const arbre = JSON.stringify(toJSON());
      await unmount();
      return {
        couleurs: arbre.match(/#[0-9a-f]{6}\b|"payload":\d+/gi),
        mots: [...arbre.matchAll(/"children":\["([^"]*)"\]/g)].map(([, texte]) => texte.replace(/\d+(,\d)?/g, 'n')),
      };
    };
    const stable = await apparence([20, 20, 20]);
    expect(stable.couleurs!.length).toBeGreaterThan(5);
    expect(stable.mots.length).toBeGreaterThan(5);
    expect(await apparence([20, 30, 40])).toEqual(stable);
  });

  it('gonflée : historique lisible, consigne, aucun moyen de mesurer', async () => {
    const id = await creer('gonflee');
    for (const mois of [1, 2, 3]) await mesurer(id, 40, `2026-0${mois}-10`);
    await ouvrir(id);
    expect(await screen.findByText(ri.arret_gonflee)).toBeTruthy();
    expect(screen.getByText(bat.etat['gonflee.badge'])).toBeTruthy();
    expect(mesures()).toHaveLength(3);
    expect(screen.queryByRole('button', { name: ri.ajouter })).toBeNull();
    expect(screen.queryByText(ri.aide)).toBeNull();
  });

  it.each(['gonflee', 'retiree'] as const)('%s sans mesure : le dit, sans inviter à en noter une', async (etat) => {
    await ouvrir(await creer(etat));
    expect(await screen.findByText(ri.aucune)).toBeTruthy();
    expect(screen.queryByText(ri.arret_gonflee) !== null).toBe(etat === 'gonflee');
    expect(screen.queryByText(ri.vide)).toBeNull();
    expect(screen.queryByRole('button', { name: ri.ajouter })).toBeNull();
  });

  it('retirée, une seule mesure, abîmée : jamais « Aucune mesure notée. »', async () => {
    const id = await creer('retiree');
    await mesurer(id, 20);
    await donnees.base.executer("UPDATE resistance_interne SET date = 'hier'");
    await ouvrir(id);
    expect(await screen.findByText('1 mesure est abîmée et ne peut pas être affichée.')).toBeTruthy();
    expect(screen.queryByText(ri.aucune)).toBeNull();
  });

  it('3 mesures le même jour : pas de courbe ; supprimer ou remettre un autre jour la retire ou la rend', async () => {
    const id = await creer();
    const courbe = () => screen.queryByTestId('courbe', { includeHiddenElements: true });
    for (const valeur of [20, 21, 22]) await mesurer(id, valeur);
    const { unmount } = await ouvrir(id);
    await screen.findByText(ri.limite);
    expect(mesures()).toHaveLength(3);
    expect(courbe()).toBeNull();
    await unmount();
    await mesurer(id, 23, '2026-06-20');
    await ouvrir(id);
    await screen.findByText(ri.limite);
    expect(courbe()).not.toBeNull();
    await appuyer(/^23 milliohms/);
    await appuyer(ri.supprimer);
    await waitFor(() => expect(courbe()).toBeNull());
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 2000);
    await appuyer(commun.annuler);
    await waitFor(() => expect(courbe()).not.toBeNull());
  });

  it('retirée : historique, aucun bouton', async () => {
    const id = await creer('retiree');
    await mesurer(id, 40);
    await ouvrir(id);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect(screen.getByText(bat.etat['retiree.badge'])).toBeTruthy();
    expect(screen.queryByRole('button', { name: ri.ajouter })).toBeNull();
    expect(screen.queryByText(ri.arret_gonflee)).toBeNull();
  });

  it.each(['gonflee', 'retiree'] as const)('%s : le formulaire ne s’ouvre pas, même par son adresse', async (etat) => {
    await ouvrirAjout(await creer(etat));
    expect(await screen.findByText(bat.etat[`${etat}.badge`])).toBeTruthy();
    expect(screen.queryByText(ri.enregistrer)).toBeNull();
    // Rien n'était ouvert dessous : le retour mène quand même à la fiche.
    await appuyer('B-07');
    expect(await screen.findByText(bat.fiche.caracteristiques)).toBeTruthy();
  });

  it.each(['', '/ajouter'])('état illisible : choix de l’état d’abord (%s)', async (suite) => {
    const id = await creer();
    await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
    await donnees.base.executer("UPDATE batterie SET etat = '???' WHERE id = ?", [id]);
    await ouvrirEcran(`/batteries/${id}/resistance${suite}`);
    expect(await screen.findByRole('radio', { name: bat.etat.gonflee })).toBeTruthy();
  });

  it.each([
    ['valeurs_par_element_mohm', '{"a":1}'],
    ['valeurs_par_element_mohm', '[3.8,"x"]'],
    ['valeurs_par_element_mohm', '[3.8,0]'],
    ['date', 'hier'],
  ])('mesure abîmée (%s : %s) : signalée, les autres restent', async (colonne, valeur) => {
    const id = await creer();
    const { id: abimee } = await mesurer(id, 99);
    await mesurer(id, 20);
    await donnees.base.executer(`UPDATE resistance_interne SET ${colonne} = ? WHERE id = ?`, [valeur, abimee]);
    await ouvrir(id);
    expect(await screen.findByText('1 mesure est abîmée et ne peut pas être affichée.')).toBeTruthy();
    expect(mesures()).toEqual(['20 milliohms, le 12 juin 2026']);
  });

  it('lecture en panne : le dit, puis « Réessayer » affiche tout', async () => {
    const id = await creer();
    await mesurer(id, 20);
    mettreEnPanne();
    await ouvrir(id);
    expect(await screen.findByText(ri.erreur)).toBeTruthy();
    expect(screen.queryByRole('button', { name: ri.ajouter })).toBeNull();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
  });
});

it('lecteur d’écran : jamais « mΩ », sur la fiche, l’historique, un détail et la saisie', async () => {
  const id = await creer();
  await mesurer(id, 23.1, '2026-06-12', [3.8, 3.7, 3.9, 3.8, 4.1, 3.8]);
  await ouvrirEcran(`/batteries/${id}`);
  await appuyer(/^Résistance interne, 23,1 milliohms$/);
  await appuyer(/^23,1 milliohms/);
  await screen.findByLabelText('Élément 5, 4,1 milliohms');
  expect(screen.getAllByText(/mΩ/).length).toBeGreaterThan(6);
  expect(lectures().filter((texte) => texte.includes('mΩ'))).toEqual([]);
  await appuyer(ri.ajouter);
  await parElement();
  await waitFor(() => champ(6));
  for (const [i, texte] of SIX.entries()) await fireEvent.changeText(champ(i + 1), texte);
  await screen.findByText('Total : 23,1 mΩ');
  expect(lectures().length).toBeGreaterThan(8);
  expect(lectures().filter((texte) => texte.includes('mΩ'))).toEqual([]);
});

describe('détail et suppression', () => {
  it('toucher une mesure montre ses éléments, même si la batterie en a changé depuis', async () => {
    const id = await creer('bonne', 4);
    await mesurer(id, 23.1, '2026-06-12', [3.8, 3.7, 3.9, 3.8, 4.1, 3.8]);
    await ouvrir(id);
    expect(screen.queryByLabelText('Élément 6, 3,8 milliohms')).toBeNull();
    const ligne = await bouton(/milliohms/);
    expect(ligne.props.accessibilityState).toMatchObject({ expanded: false });
    await fireEvent.press(ligne);
    expect(await screen.findByLabelText('Élément 5, 4,1 milliohms')).toBeTruthy();
    expect(screen.getByLabelText('Élément 6, 3,8 milliohms')).toBeTruthy();
    expect((await bouton(/milliohms/)).props.accessibilityState).toMatchObject({ expanded: true });
  });

  it('supprimée puis « Annuler » : revient à l’identique, à la même place', async () => {
    const id = await creer();
    await mesurer(id, 23.1, '2026-12-20', [11, 12.1]);
    const visee = await mesurer(id, 18.6, '2026-06-12', [9, 9.6]);
    const avant = await enBase(id);
    await ouvrir(id);
    await appuyer(/^18,6 milliohms/);
    await appuyer(ri.supprimer);
    expect(await screen.findByText(ri.supprimee)).toBeTruthy();
    await waitFor(() => expect(mesures()).toEqual(['23,1 milliohms, le 20 décembre 2026']));
    expect((await enBase(id)).map((m) => m.id)).not.toContain(visee.id);
    // « Annuler » ne répond pas à un double appui.
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 2000);
    await appuyer(commun.annuler);
    await waitFor(() => expect(mesures()).toHaveLength(2));
    expect(await enBase(id)).toEqual(avant);
  });

  it('échec de suppression : le dit, la mesure reste', async () => {
    const id = await creer();
    await mesurer(id, 18.6);
    await ouvrir(id);
    await appuyer(/^18,6 milliohms/);
    mettreEnPanne();
    await appuyer(ri.supprimer);
    expect(await screen.findByText(ri.erreur_suppression)).toBeTruthy();
    expect(mesures()).toHaveLength(1);
    expect(screen.queryByText(ri.supprimee)).toBeNull();
    mettreEnPanne(false);
    await appuyer(ri.supprimer);
    expect(await screen.findByText(ri.supprimee)).toBeTruthy();
    expect(await enBase(id)).toEqual([]);
  });

  it('« Annuler » en panne : dit que la mesure n’est pas revenue', async () => {
    const id = await creer();
    await mesurer(id, 18.6);
    await ouvrir(id);
    await appuyer(/^18,6 milliohms/);
    await appuyer(ri.supprimer);
    await screen.findByText(ri.supprimee);
    mettreEnPanne();
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 2000);
    await appuyer(commun.annuler);
    expect(await screen.findByText(ri.erreur_remise)).toBeTruthy();
    expect(screen.queryByText(/saisies/)).toBeNull();
  });

  it('chevron : vers le bas fermée, vers le haut ouverte, ignoré du lecteur d’écran', async () => {
    const id = await creer();
    await mesurer(id, 20);
    await mesurer(id, 40, '2026-07-01');
    await ouvrir(id);
    const icones = () =>
      screen.getAllByTestId('icone', { includeHiddenElements: true }).map((icone) => JSON.stringify(icone.toJSON())).slice(-2);
    await screen.findByText(ri.limite);
    const [premiere, seconde] = icones();
    expect(premiere).toBe(seconde);
    await appuyer(/^40 milliohms/);
    await waitFor(() => expect(icones()[0]).not.toBe(seconde));
    expect(icones()[1]).toBe(seconde);
    expect(screen.queryAllByTestId('icone')).toEqual([]);
  });
});

describe('ajout', () => {
  it('total : enregistré à la date du jour, puis affiché', async () => {
    const id = await creer();
    await ouvrir(id);
    await appuyer(ri.ajouter);
    await taperTotal('23,1');
    const avant = Date.now();
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    const [mesure] = await enBase(id);
    expect(mesure).toMatchObject({ valeur_totale_mohm: 23.1, valeurs_par_element_mohm: null });
    expect(Math.abs(Date.parse(mesure.date) - avant)).toBeLessThan(10_000);
  });

  it('par élément : le total se calcule pendant la frappe, puis s’enregistre avec le détail', async () => {
    const id = await creer();
    await ouvrirAjout(id);
    await parElement();
    for (const [i, texte] of SIX.slice(0, 5).entries()) await fireEvent.changeText(champ(i + 1), texte);
    await waitFor(() => expect(champ(5).props.value).toBe('4,1'));
    expect(screen.queryByText(/^Total : /)).toBeNull(); // une somme partielle serait un chiffre faux
    await fireEvent.changeText(champ(6), SIX[5]);
    expect(await screen.findByText('Total : 23,1 mΩ')).toBeTruthy();
    expect(screen.getByLabelText('Total : 23,1 milliohms')).toBeTruthy();
    for (const refuse of ['', '0', 'abc']) {
      await fireEvent.changeText(champ(6), refuse);
      expect(screen.queryByText(/^Total : /)).toBeNull();
      await fireEvent.changeText(champ(6), '4,8');
      expect(await screen.findByText('Total : 24,1 mΩ')).toBeTruthy();
    }
    await fireEvent.changeText(champ(6), SIX[5]);
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect(await enBase(id)).toMatchObject([{ valeur_totale_mohm: 23.1, valeurs_par_element_mohm: [3.8, 3.7, 3.9, 3.8, 4.1, 3.8] }]);
  });

  it('4S : quatre champs ; un vide est signalé et rien n’est enregistré', async () => {
    const id = await creer('bonne', 4);
    await ouvrirAjout(id);
    await parElement();
    await waitFor(() => champ(4));
    expect(screen.queryByLabelText('Élément 5, milliohms')).toBeNull();
    for (const n of [1, 2, 4]) await fireEvent.changeText(champ(n), '3,8');
    await appuyer(ri.enregistrer);
    expect(await screen.findAllByText(perso.valeur.invalide)).toHaveLength(1);
    expect(champ(3).props.accessibilityHint).toBe(perso.valeur.invalide);
    expect(await enBase(id)).toEqual([]);
  });

  it.each(['', '0', '-2', 'abc'])('« %s » refusé', async (texte) => {
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal(texte);
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(perso.valeur.invalide)).toBeTruthy();
    expect(await enBase(id)).toEqual([]);
  });

  it('changer de mode garde ce qui est tapé', async () => {
    await ouvrirAjout(await creer());
    await taperTotal('20');
    await parElement();
    await waitFor(() => champ(2));
    await fireEvent.changeText(champ(2), '3,7');
    await fireEvent.press(screen.getByRole('radio', { name: ri.total }));
    expect((await screen.findByLabelText(`${ri.total}, milliohms`)).props.value).toBe('20');
    await parElement();
    await waitFor(() => expect(champ(2).props.value).toBe('3,7'));
  });

  it('demain refusé aussitôt, hier accepté', async () => {
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal('20');
    expect(screen.queryByText(bat.ajout.achat_effacer)).toBeNull(); // date obligatoire
    await choisirDate(new Date(Date.now() + JOUR_MS));
    expect(await screen.findByText(ri.date_future)).toBeTruthy();
    await appuyer(ri.enregistrer);
    expect(await enBase(id)).toEqual([]);
    const hier = new Date(Date.now() - JOUR_MS);
    await act(async () => screen.getByTestId('calendrier').props.onValueChange({}, hier));
    await waitFor(() => expect(screen.queryByText(ri.date_future)).toBeNull());
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect((await enBase(id)).map((m) => ecrireJour(new Date(m.date)))).toEqual([ecrireJour(hier)]);
  });

  it('deux le même jour : la dernière saisie d’abord', async () => {
    const id = await creer();
    for (const valeur of ['30', '10', '20']) {
      const { unmount } = await ouvrirAjout(id);
      await taperTotal(valeur);
      await choisirDate(new Date(2026, 4, 2));
      await appuyer(ri.enregistrer);
      expect(await screen.findByText(ri.limite)).toBeTruthy();
      await unmount();
    }
    expect((await enBase(id)).map((m) => m.valeur_totale_mohm)).toEqual([20, 10, 30]);
  });

  it('échec : le dit, la saisie reste', async () => {
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal('20');
    mettreEnPanne();
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(`${ri.total}, milliohms`).props.value).toBe('20');
    mettreEnPanne(false);
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect(await enBase(id)).toHaveLength(1);
  });

  it('notée gonflée entre-temps : rien n’est enregistré, la consigne s’affiche', async () => {
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal('20');
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await appuyer(ri.enregistrer);
    expect(await screen.findByText(ri.arret_gonflee)).toBeTruthy();
    expect(await enBase(id)).toEqual([]);
  });

  it('double appui : une seule mesure', async () => {
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal('20');
    const enregistrer = await bouton(ri.enregistrer);
    await act(async () => {
      enregistrer.props.onClick();
      enregistrer.props.onClick();
    });
    expect(await screen.findByText(ri.limite)).toBeTruthy();
    expect(await enBase(id)).toHaveLength(1);
  });

  it('quitter une saisie commencée demande d’abord ; vide, non', async () => {
    const ecouteurs: ((evenement: never) => unknown)[] = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, ecouter) => {
      ecouteurs.push(ecouter);
      return { remove: () => {} };
    });
    const id = await creer();
    await ouvrirAjout(id);
    await taperTotal('20');
    await waitFor(() => expect(screen.getByLabelText(`${ri.total}, milliohms`).props.value).toBe('20'));
    await act(async () => void ecouteurs.at(-1)!({} as never));
    expect(await screen.findByText(perso.abandon)).toBeTruthy();
    await appuyer(perso['abandon.non']);
    await taperTotal('');
    await appuyer(commun.annuler);
    expect(await screen.findByText(ri.vide)).toBeTruthy();
  });

  it('nombre d’éléments impossible : seul le total est proposé', async () => {
    await ouvrirAjout(await creer('bonne', 5000));
    expect(await screen.findByLabelText(`${ri.total}, milliohms`)).toBeTruthy();
    expect(screen.queryByRole('radio', { name: ri.par_element })).toBeNull();
  });

  it('police agrandie : un champ par ligne', async () => {
    Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale: 2 } });
    await ouvrirAjout(await creer());
    await parElement();
    await waitFor(() => champ(6));
    for (const [i, texte] of SIX.entries()) await fireEvent.changeText(champ(i + 1), texte);
    expect(await screen.findByText('Total : 23,1 mΩ')).toBeTruthy();
    expect(within(screen.root!).queryAllByText('mΩ')).toHaveLength(6);
  });
});
