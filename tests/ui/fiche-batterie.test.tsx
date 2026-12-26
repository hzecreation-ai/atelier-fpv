/** Fiche d'une batterie, choix de l'état, modification et suppression (ticket 024b), dans la vraie appli et sur une vraie base. */
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState, Dimensions, type AppStateStatus } from 'react-native';

import type { NouvelleBatterie } from '@/donnees/depots/batteries';
import type { EtatBatterie } from '@/domaine/modele/batterie';
import fr from '@/i18n/fr.json';
import * as rappels from '@/rappels';
import { ecrireJour } from '@/ui/nombres';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { lancerAppli, ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

const mockStockage = new Map<string, string>();
jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: {
    getItemSync: jest.fn((cle: string) => mockStockage.get(cle) ?? null),
    setItemSync: jest.fn((cle: string, valeur: string) => void mockStockage.set(cle, valeur)),
    removeItemSync: jest.fn((cle: string) => mockStockage.delete(cle)),
  },
}));
jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: (props: object) => jest.requireActual('react').createElement(View, { testID: 'calendrier', ...props }),
    DateTimePickerAndroid: { open: jest.fn() },
  };
});

const { bat, perso, cat, commun } = fr;
const JOUR_MS = 24 * 3_600_000;
const ETATS: Record<EtatBatterie, string> = {
  bonne: bat.etat.bonne,
  a_surveiller: bat.etat.a_surveiller,
  gonflee: bat.etat.gonflee,
  retiree: bat.etat.retiree,
};
const ALERTE = bat.etat['gonflee.alerte'];
const QUITTER = 'B-03 est notée gonflée.';
const A_ETE = 'B-03 a déjà été notée gonflée.';
const GONFLE_RESTE =
  "Une batterie qui a gonflé reste abîmée, même si elle paraît normale aujourd'hui. Change son état seulement pour corriger une erreur.";

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
let replanifier: jest.SpyInstance;
const appuyer = async (nom: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name: nom }));
const radio = (etat: EtatBatterie) => screen.findByRole('radio', { name: ETATS[etat] });
const choisir = async (etat: EtatBatterie) => fireEvent.press(await radio(etat));
const taper = (libelle: string, texte: string) => fireEvent.changeText(screen.getByLabelText(libelle), texte);
const boutons = () => screen.getAllByRole('button').map((b) => enEspacesSimples(b.props.accessibilityLabel as string));
const creer = async (etats: EtatBatterie[] = [], plus: Partial<NouvelleBatterie> = {}) => {
  const { id } = await donnees.depots.batteries.creer({ numero: 'B-03', code: 'CODEAAAA', s: 6, capacite_mah: 1300, c: 160, ...plus });
  for (const etat of etats) await donnees.depots.batteries.changerEtat(id, etat);
  return id;
};
async function forcer(id: string, colonne: 'etat' | 'chargee_depuis', valeur: string) {
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = ON');
  await donnees.base.executer(`UPDATE batterie SET ${colonne} = ? WHERE id = ?`, [valeur, id]);
  await donnees.base.executerScript('PRAGMA ignore_check_constraints = OFF');
}
const ajouterCycle = (id: string, annule = 0) =>
  donnees.base.executer('INSERT INTO cycle (id, batterie_id, date, annule) VALUES (?, ?, ?, ?)', [`c-${id}`, id, '2026-01-01T00:00:00.000Z', annule]);
const lire = (id: string) => donnees.depots.batteries.lire(id);
const ouvrirFiche = (id: string) => ouvrirEcran(`/batteries/${id}`);
const ouvrirEtat = (id: string) => ouvrirEcran(`/batteries/${id}/etat`);
const ouvrirModifier = (id: string) => ouvrirEcran(`/batteries/${id}/modifier`);
const changerEtatAppli = (etat: AppStateStatus) =>
  act(async () => jest.mocked(AppState.addEventListener).mock.calls.forEach(([, ecouter]) => ecouter(etat)));

prechargerAppli('/batteries', '/batteries/x', '/batteries/x/etat', '/batteries/x/modifier');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: () => {} }) as never);
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockClear().mockImplementation(() => {});
  replanifier = jest.spyOn(rappels, 'replanifierRappels').mockResolvedValue({ autorise: true, planifies: 0, illisibles: [] });
  Dimensions.set({ window: { width: 412, height: 2000, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('fiche', () => {
  it('ouverte depuis la liste : ce qu’on sait, sans bouton de cycle, de charge ni de résistance', async () => {
    const nom = 'Une batterie au nom vraiment très long '.repeat(4).trim();
    const id = await creer([], { nom, chimie: 'lihv' });
    await ajouterCycle(id);
    await forcer(id, 'chargee_depuis', new Date(Date.now() - 2 * JOUR_MS).toISOString());
    await lancerAppli();
    await appuyer(/^Batterie B-03/);
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
    expect(screen.getByText(nom).props.numberOfLines).toBeUndefined();
    expect(screen.getByText('6S · 1 300 mAh · 160C · LiHV')).toBeTruthy();
    expect(screen.getByLabelText('6 éléments, 1 300 milliampères-heures, taux de décharge 160 C, LiHV')).toBeTruthy();
    expect(screen.getByText('Chargée depuis 2 jours')).toBeTruthy();
    expect(screen.getByLabelText('1 cycle')).toBeTruthy();
    expect(boutons()).toEqual([
      bat.liste.titre, fr.apparence['terrain.a11y'], bat.fiche['menu.a11y'],
      `${bat.etat.titre}, ${bat.etat.bonne}`, bat.fiche.caracteristiques,
    ]);
    for (const b of screen.getAllByRole('button')) {
      const { minHeight, height } = styleDe(b);
      expect(Number(minHeight ?? height)).toBeGreaterThanOrEqual(48);
    }
  });

  it('type inconnu : pas cité en tête, jamais deviné d’après le nom', async () => {
    await ouvrirFiche(await creer([], { nom: 'Li-ion 6S', c: null }));
    expect(screen.getByText('6S · 1 300 mAh')).toBeTruthy();
  });

  it('gonflée : le bloc rouge avant le numéro, et un lien vers la consigne entière', async () => {
    const id = await creer(['gonflee']);
    await forcer(id, 'chargee_depuis', new Date().toISOString());
    await ouvrirFiche(id);
    expect(screen.getAllByRole('header').slice(0, 2).map((h) => enEspacesSimples(h.props.children))).toEqual([
      bat.etat['gonflee.badge'], 'B-03',
    ]);
    expect(screen.getByText(bat.scan.gonflee.resume).props.numberOfLines).toBeUndefined();
    expect(screen.getByText(bat.liste.chargee_aujourdhui)).toBeTruthy();
    expect(screen.queryByText(bat.etat.bonne)).toBeNull();
    await fireEvent.press(screen.getByRole('link', { name: bat.scan.gonflee.lien }));
    expect(await screen.findByText(ALERTE)).toBeTruthy();
  });

  it('retirée : même structure, avec la mise au rebut', async () => {
    await ouvrirFiche(await creer(['retiree']));
    expect(screen.getAllByRole('header')[0]).toHaveTextContent(bat.etat['retiree.badge']);
    expect(screen.getByText(bat.scan.retiree.resume)).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('erreur de lecture, puis « Réessayer »', async () => {
    const id = await creer();
    mettreEnPanne();
    await ouvrirFiche(id);
    expect(await screen.findByText(bat.liste.erreur)).toBeTruthy();
    expect(screen.queryByRole('button', { name: bat.fiche['menu.a11y'] })).toBeNull();
    mettreEnPanne(false);
    await appuyer(commun.reessayer);
    expect(await screen.findByRole('header', { name: 'B-03' })).toBeTruthy();
  });

  it.each(['', '/etat', '/modifier'])('batterie supprimée, adresse « %s » : retour à la liste', async (suite) => {
    await ouvrirEcran(`/batteries/inconnue${suite}`);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
  });

  it.each(['', '/etat', '/modifier'])('version diffusée, adresse « %s » : cachée', async (suite) => {
    const id = await creer();
    simulerVersionDiffusee();
    await ouvrirEcran(`/batteries/${id}${suite}`).catch(() => {});
    expect(screen.queryByText(/B-03/)).toBeNull();
    expect(screen.queryByText(bat.fiche.caracteristiques)).toBeNull();
  });

  it('police × 2 à 320 : l’état passe sous le numéro', async () => {
    Dimensions.set({ window: { width: 320, height: 2000, scale: 2, fontScale: 2 } });
    const rendu = await ouvrirFiche(await creer(['gonflee']));
    expect(screen.getByText(bat.etat['gonflee.badge']).props.numberOfLines).toBeUndefined();
    await rendu.unmount();
  });
});

describe('choix de l’état', () => {
  it('l’appui enregistre et affiche la consigne en entier ; l’écran reste ouvert', async () => {
    const id = await creer();
    await ouvrirFiche(id);
    await appuyer(`${bat.etat.titre}, ${bat.etat.bonne}`);
    expect(await screen.findByRole('header', { name: 'État de B-03' })).toBeTruthy();
    for (const r of screen.getAllByRole('radio')) expect(styleDe(r).minHeight).toBe(56);
    expect(await radio('bonne')).toBeChecked();
    expect(screen.getByText(fr.glossaire.batterie_gonflee)).toBeTruthy();

    const cas = [
      ['a_surveiller', bat.etat['a_surveiller.aide'], true],
      ['gonflee', ALERTE, false],
      ['retiree', bat.scan.retiree.resume, true],
    ] as const;
    for (const [etat, consigne, glossaire] of cas) {
      expect(screen.queryByText(consigne)).toBeNull();
      await choisir(etat);
      expect((await screen.findByText(consigne)).props.numberOfLines).toBeUndefined();
      expect(await radio(etat)).toBeChecked();
      expect(screen.queryByText(fr.glossaire.batterie_gonflee) !== null).toBe(glossaire);
      expect(jest.mocked(AccessibilityInfo.announceForAccessibility).mock.lastCall!.map(enEspacesSimples)).toEqual([consigne]);
      expect((await lire(id))?.etat).toBe(etat);
    }
    expect(replanifier).toHaveBeenCalledTimes(3);
    expect((await donnees.depots.batteries.listerEvenements(id)).map((e) => e.valeur)).toEqual(['a_surveiller', 'gonflee', 'retiree']);

    // La fiche suit.
    await appuyer('B-03');
    expect(await screen.findByText(bat.scan.retiree.resume)).toBeTruthy();
    expect(await screen.findByRole('button', { name: `${bat.etat.titre}, ${bat.etat.retiree}` })).toBeTruthy();
  });

  it('état déjà choisi : rien n’est écrit', async () => {
    const id = await creer(['gonflee']);
    await ouvrirEtat(id);
    await choisir('gonflee');
    expect(await donnees.depots.batteries.listerEvenements(id)).toHaveLength(1);
    expect(replanifier).not.toHaveBeenCalled();
  });

  it.each(['bonne', 'a_surveiller'] as const)('gonflée vers « %s » : question ; « Garder » ne change rien', async (etat) => {
    const id = await creer(['gonflee']);
    await ouvrirEtat(id);
    await choisir(etat);
    expect(await screen.findByRole('header', { name: QUITTER })).toBeTruthy();
    expect(screen.getByText(GONFLE_RESTE)).toBeTruthy();
    await appuyer(bat.etat.garder_gonflee);
    expect(screen.queryByText(QUITTER)).toBeNull();
    expect(screen.getByText(ALERTE)).toBeTruthy();
    expect((await lire(id))?.etat).toBe('gonflee');
    expect(await donnees.depots.batteries.listerEvenements(id)).toHaveLength(1);

    await choisir(etat);
    await appuyer(bat.etat.changer);
    await waitFor(() => expect(screen.queryByText(ALERTE)).toBeNull());
    expect(await radio(etat)).toBeChecked();
    expect((await lire(id))?.etat).toBe(etat);
  });

  it('gonflée, retirée, puis bonne : « a déjà été notée gonflée », « Annuler » en principal', async () => {
    const id = await creer(['gonflee']);
    await ouvrirEtat(id);
    await choisir('retiree');
    await screen.findByText(bat.scan.retiree.resume);
    await choisir('bonne');
    expect(await screen.findByRole('header', { name: A_ETE })).toBeTruthy();
    expect(screen.queryByRole('button', { name: bat.etat.garder_gonflee })).toBeNull();
    await appuyer(commun.annuler);
    expect((await lire(id))?.etat).toBe('retiree');
    await choisir('bonne');
    await appuyer(bat.etat.changer);
    await waitFor(() => expect(screen.queryByText(bat.scan.retiree.resume)).toBeNull());
    expect((await lire(id))?.etat).toBe('bonne');
  });

  it('retirée jamais gonflée, puis bonne : aucune question', async () => {
    const id = await creer(['a_surveiller', 'retiree']);
    await ouvrirEtat(id);
    await choisir('bonne');
    await waitFor(() => expect(screen.queryByText(bat.scan.retiree.resume)).toBeNull());
    expect(screen.queryByText(A_ETE)).toBeNull();
    expect((await lire(id))?.etat).toBe('bonne');
  });

  it('échec : l’ancien état reste affiché, avec un message, et rien n’est annoncé', async () => {
    const id = await creer(['a_surveiller']);
    await ouvrirEtat(id);
    mettreEnPanne();
    await choisir('gonflee');
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await radio('a_surveiller')).toBeChecked();
    expect(screen.queryByText(ALERTE)).toBeNull();
    expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalled();
    mettreEnPanne(false);
    await choisir('gonflee');
    expect(await screen.findByText(ALERTE)).toBeTruthy();
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
  });

  it('rappels non replanifiés : l’état est quand même enregistré', async () => {
    const id = await creer();
    replanifier.mockRejectedValue(new Error('téléphone'));
    await ouvrirEtat(id);
    await choisir('gonflee');
    expect(await screen.findByText(ALERTE)).toBeTruthy();
    expect(screen.queryByText(commun.erreur_enregistrement)).toBeNull();
  });
});

describe('état illisible', () => {
  it('depuis la liste : seulement le choix de l’état ; choisir la répare', async () => {
    const id = await creer();
    await forcer(id, 'chargee_depuis', new Date().toISOString());
    await forcer(id, 'etat', 'neuve');
    await lancerAppli();
    await appuyer(/^Batterie B-03, État illisible/);
    expect(await screen.findByRole('header', { name: 'État de B-03' })).toBeTruthy();
    for (const texte of [bat.illisible.titre, bat.illisible.texte, bat.liste.chargee_aujourdhui]) expect(screen.getByText(texte)).toBeTruthy();
    for (const r of screen.getAllByRole('radio')) expect(r).not.toBeChecked();
    expect(boutons()).toEqual([bat.liste.titre]);

    await choisir('bonne');
    await waitFor(() => expect(screen.queryByText(bat.illisible.titre)).toBeNull());
    expect(await radio('bonne')).toBeChecked();
    expect((await lire(id))?.etat).toBe('bonne');
    await appuyer(bat.liste.titre);
    expect(await screen.findByLabelText(/^Batterie B-03, Bonne/)).toBeTruthy();
  });

  it.each(['', '/modifier'])('adresse « %s » : le choix de l’état à la place', async (suite) => {
    const id = await creer();
    await forcer(id, 'etat', 'neuve');
    await ouvrirEcran(`/batteries/${id}${suite}`);
    // La liste montre aussi la consigne : c'est le titre qui dit que le choix est ouvert.
    expect(await screen.findByRole('header', { name: 'État de B-03' })).toBeTruthy();
    expect(screen.getByText(bat.illisible.texte)).toBeTruthy();
    expect(screen.queryByRole('button', { name: bat.fiche['menu.a11y'] })).toBeNull();
  });

  it('déjà notée gonflée, puis « Bonne » : question', async () => {
    const id = await creer(['gonflee']);
    await forcer(id, 'etat', 'neuve');
    await ouvrirEtat(id);
    await choisir('bonne');
    expect(await screen.findByRole('header', { name: A_ETE })).toBeTruthy();
    await appuyer(commun.annuler);
    expect(screen.getByText(bat.illisible.texte)).toBeTruthy();
    await choisir('gonflee');
    expect(await screen.findByText(ALERTE)).toBeTruthy();
  });
});

describe('modifier', () => {
  const COMPLETE = { nom: 'Verte', chimie: 'lipo', marque: 'Tattu', date_achat: '2026-01-05', prix_centimes: 2990, poids_g: 203.5, c: 12.5 } as const;

  it('ouvrir et enregistrer sans rien toucher ne change rien', async () => {
    const id = await creer(['a_surveiller'], COMPLETE);
    const avant = await lire(id);
    await ouvrirFiche(id);
    await appuyer(bat.fiche.caracteristiques);
    expect(await screen.findByRole('header', { name: bat.fiche.caracteristiques })).toBeTruthy();
    expect(screen.queryByText(bat.ajout.nombre)).toBeNull();
    expect(screen.queryByText(bat['modifier.numero_aide'])).toBeNull();
    expect(boutons()).toEqual(
      expect.arrayContaining([
        'Type de batterie, Lipo', 'Nom, Verte', 'Taux de décharge (C), 12,5', 'Marque, Tattu',
        "Date d'achat, 5 janvier 2026", "Prix d'une seule batterie, 29,90 €", "Poids d'une seule batterie, 203,5 g",
      ]),
    );
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByRole('button', { name: bat.fiche['menu.a11y'] })).toBeTruthy();
    expect({ ...(await lire(id)), modifie_le: '' }).toEqual({ ...avant, modifie_le: '' });
  });

  it('renuméroter : l’aide sous le champ, et le code du QR ne change pas', async () => {
    const id = await creer();
    await creer([], { numero: 'B-04', code: 'CODEBBBB' });
    await ouvrirFiche(id);
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.modifier);
    await screen.findByLabelText(bat.ajout.numero);
    const aide = bat['modifier.numero_aide'];
    expect(screen.queryByText(aide)).toBeNull();
    // Son propre numéro n'est pas un doublon.
    expect(screen.queryByText(/Tu as déjà une batterie/)).toBeNull();
    await taper(bat.ajout.numero, 'B-04');
    expect(screen.getByText(aide)).toBeTruthy();
    expect(screen.getByText(/^Tu as déjà une batterie B-04/)).toBeTruthy();
    await taper(bat.ajout.numero, 'B-09');
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByRole('header', { name: 'B-09' })).toBeTruthy();
    expect(await lire(id)).toMatchObject({ numero: 'B-09', code: 'CODEAAAA', etat: 'bonne' });
  });

  it('type choisi depuis « Caractéristiques » : ensuite en tête de fiche', async () => {
    await ouvrirFiche(await creer());
    await appuyer(bat.fiche.caracteristiques);
    await appuyer('Type de batterie, Je ne sais pas');
    await fireEvent.press(await screen.findByRole('radio', { name: bat.chimie.li_ion }));
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText('6S · 1 300 mAh · 160C · Li-ion')).toBeTruthy();
  });

  it('« Effacer la date », nom et prix vidés : enregistrés sans valeur', async () => {
    const id = await creer([], COMPLETE);
    await ouvrirModifier(id);
    await appuyer(bat.ajout.achat_effacer);
    expect(screen.queryByText(bat.ajout.achat_effacer)).toBeNull();
    for (const [ligne, libelle] of [[/^Nom,/, perso.champ.nom], [/^Prix/, `${bat.ajout.prix}, €`]] as const) {
      await appuyer(ligne);
      await taper(libelle, '');
    }
    await appuyer(bat.ajout.enregistrer_one);
    await screen.findByRole('button', { name: bat.fiche['menu.a11y'] });
    expect(await lire(id)).toMatchObject({ date_achat: null, nom: null, prix_centimes: null, marque: 'Tattu', poids_g: 203.5 });
  });

  it('valeurs refusées et panne : rien n’est enregistré, la saisie reste', async () => {
    const id = await creer();
    await ouvrirModifier(id);
    await taper(`${cat.champ.s}, S`, '0');
    await taper(bat.ajout.numero, ' ');
    await appuyer(bat.ajout.enregistrer_one);
    expect(screen.getByText(bat.ajout.entier_invalide)).toBeTruthy();
    expect(screen.getByText(bat.ajout.numero_manquant)).toBeTruthy();
    await taper(`${cat.champ.s}, S`, '4');
    await taper(bat.ajout.numero, 'B-10');
    mettreEnPanne();
    await appuyer(bat.ajout.enregistrer_one);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(bat.ajout.numero).props.value).toBe('B-10');
    mettreEnPanne(false);
    expect(await lire(id)).toMatchObject({ numero: 'B-03', s: 6 });
  });

  it('appli fermée : saisie retrouvée pour cette batterie, le reste suit ce qui a changé depuis', async () => {
    const id = await creer([], { nom: 'Verte', date_achat: ecrireJour(new Date()) });
    const premiere = await ouvrirModifier(id);
    await taper(`${cat.champ.capacite_mah}, mAh`, '1500');
    await appuyer(bat.ajout.achat_effacer);
    await changerEtatAppli('background');
    await premiere.unmount();
    await donnees.depots.batteries.modifier(id, { nom: 'Bleue' });

    await ouvrirModifier(id);
    expect(screen.getByText(perso.brouillon)).toBeTruthy();
    expect(screen.getByLabelText(`${cat.champ.capacite_mah}, mAh`).props.value).toBe('1500');
    await appuyer(bat.ajout.enregistrer_one);
    await screen.findByRole('button', { name: bat.fiche['menu.a11y'] });
    expect(await lire(id)).toMatchObject({ capacite_mah: 1500, nom: 'Bleue', date_achat: null });
    expect(mockStockage.has(`brouillon.batterie.${id}`)).toBe(false);
  });
});

describe('supprimer', () => {
  const demander = async (id: string) => {
    await ouvrirFiche(id);
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
  };

  it('sans historique : question, « Annuler » garde tout, puis effacement et retour à la liste', async () => {
    const id = await creer();
    await demander(id);
    expect(await screen.findByRole('header', { name: 'Supprimer la batterie B-03 ?' })).toBeTruthy();
    expect(screen.getByText("C'est définitif.")).toBeTruthy();
    await appuyer(commun.annuler);
    expect(await lire(id)).not.toBeNull();
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    await appuyer(bat.supprimer);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(await lire(id)).toBeNull();
    expect(replanifier).toHaveBeenCalledTimes(1);
  });

  it('gonflée : la question dit que l’appli n’avertira plus', async () => {
    const id = await creer(['gonflee']);
    await demander(id);
    const suite = bat['supprimer.question_gonflee'].split(' ? ')[1];
    expect(await screen.findByText(suite)).toBeTruthy();
    await appuyer(bat.supprimer);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
  });

  it.each([0, 1])('un cycle (annulé : %i) : refus, puis « Passer en « Retirée » »', async (annule) => {
    const id = await creer(['gonflee']);
    await ajouterCycle(id, annule);
    await demander(id);
    await appuyer(bat.supprimer);
    expect(await screen.findByRole('header', { name: bat['supprimer.refusee'] })).toBeTruthy();
    expect(screen.getByText(bat['supprimer.refusee_aide'])).toBeTruthy();
    expect(replanifier).not.toHaveBeenCalled();
    await appuyer(bat['supprimer.retirer']);
    expect(await screen.findByText(bat.scan.retiree.resume)).toBeTruthy();
    expect((await lire(id))?.etat).toBe('retiree');
    expect(replanifier).toHaveBeenCalledTimes(1);
  });

  it('déjà retirée, avec une mesure : refus seul', async () => {
    const id = await creer(['retiree']);
    await donnees.depots.resistancesInternes.ajouter({ batterie_id: id, valeur_totale_mohm: 23 });
    await demander(id);
    await appuyer(bat.supprimer);
    expect(await screen.findByText(bat['supprimer.refusee'])).toBeTruthy();
    expect(screen.queryByText(bat['supprimer.refusee_aide'])).toBeNull();
    expect(screen.queryByRole('button', { name: bat['supprimer.retirer'] })).toBeNull();
    await appuyer(commun.fermer);
    expect(screen.queryByText(bat['supprimer.refusee'])).toBeNull();
  });

  it('échec : la fiche reste, avec un message', async () => {
    const id = await creer();
    await demander(id);
    mettreEnPanne();
    await appuyer(bat.supprimer);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByRole('header', { name: 'B-03' })).toBeTruthy();
    mettreEnPanne(false);
    expect(await lire(id)).not.toBeNull();
  });
});

describe('revue : appuis rapides, pannes et brouillon', () => {
  const evenements = async (id: string) => (await donnees.depots.batteries.listerEvenements(id)).map((e) => e.valeur);

  it('gonflée en base mais pas à l’écran : question, rien d’écrit, et l’écran se met à jour', async () => {
    const id = await creer();
    await ouvrirEtat(id);
    const surveiller = await radio('a_surveiller');
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await fireEvent.press(surveiller);
    expect(await screen.findByRole('header', { name: QUITTER })).toBeTruthy();
    expect(screen.getByText(ALERTE)).toBeTruthy();
    expect(await evenements(id)).toEqual(['gonflee']);
    expect(replanifier).not.toHaveBeenCalled();
  });

  it('gonflée de nouveau pendant la question « a déjà été gonflée » : l’autre question est posée', async () => {
    const id = await creer(['gonflee', 'retiree']);
    await ouvrirEtat(id);
    await choisir('bonne');
    await screen.findByRole('button', { name: bat.etat.changer });
    await donnees.depots.batteries.changerEtat(id, 'gonflee');
    await appuyer(bat.etat.changer);
    expect(await screen.findByRole('header', { name: QUITTER })).toBeTruthy();
    expect(await evenements(id)).toEqual(['gonflee', 'retiree', 'gonflee']);
    await appuyer(bat.etat.changer);
    await waitFor(() => expect(screen.getByRole('radio', { name: ETATS.bonne })).toBeChecked());
    expect(await evenements(id)).toEqual(['gonflee', 'retiree', 'gonflee', 'bonne']);
  });

  it('« Gonflée » puis « Bonne » dans la foulée : elle reste gonflée', async () => {
    const id = await creer();
    await ouvrirEtat(id);
    const [gonflee, bonne] = [await radio('gonflee'), await radio('bonne')];
    await act(async () => {
      gonflee.props.onClick();
      bonne.props.onClick();
      gonflee.props.onClick();
    });
    expect(await screen.findByText(ALERTE)).toBeTruthy();
    expect(await evenements(id)).toEqual(['gonflee']);
  });

  it('double appui sur « Bonne » d’une gonflée : une question, rien d’écrit avant la réponse, puis un seul changement', async () => {
    const id = await creer(['gonflee']);
    await ouvrirEtat(id);
    const bonne = await radio('bonne');
    await act(async () => {
      bonne.props.onClick();
      bonne.props.onClick();
    });
    expect(await screen.findAllByText(QUITTER)).toHaveLength(1);
    expect(await evenements(id)).toEqual(['gonflee']);
    const corriger = screen.getByRole('button', { name: bat.etat.changer });
    await act(async () => {
      corriger.props.onClick();
      corriger.props.onClick();
    });
    await waitFor(() => expect(screen.queryByText(ALERTE)).toBeNull());
    expect(await evenements(id)).toEqual(['gonflee', 'bonne']);
  });

  it('panne au milieu de l’écriture : ni l’état ni l’historique ne changent, à l’écran comme en base', async () => {
    const id = await creer(['gonflee']);
    await donnees.base.executerScript(
      "CREATE TRIGGER panne BEFORE INSERT ON evenement_batterie BEGIN SELECT RAISE(ABORT, 'panne'); END",
    );
    await ouvrirEtat(id);
    await choisir('retiree');
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(await radio('gonflee')).toBeChecked();
    expect(screen.getByText(ALERTE)).toBeTruthy();
    expect((await lire(id))?.etat).toBe('gonflee');
    expect(replanifier).not.toHaveBeenCalled();
  });

  it('double appui sur « Supprimer » d’une batterie avec un cycle : le refus reste affiché', async () => {
    const id = await creer();
    await ajouterCycle(id);
    await ouvrirFiche(id);
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    const supprimer = await screen.findByRole('button', { name: bat.supprimer });
    await act(async () => {
      supprimer.props.onClick();
      supprimer.props.onClick();
    });
    expect(await screen.findByText(bat['supprimer.refusee'])).toBeTruthy();
    expect(await lire(id)).not.toBeNull();
  });

  it('question plus haute que l’écran : la fenêtre défile', async () => {
    await ouvrirEtat(await creer(['gonflee']));
    await choisir('bonne');
    let parent = (await screen.findByRole('header', { name: QUITTER })).parent;
    const types: unknown[] = [];
    for (; parent && parent.type !== 'Modal'; parent = parent.parent) types.push(parent.type);
    expect(parent?.type).toBe('Modal');
    expect(types).toContain('RCTScrollView');
  });

  it('deux batteries : chacune son brouillon', async () => {
    const [une, autre] = [await creer(), await creer([], { numero: 'B-04', code: 'CODEBBBB' })];
    const premiere = await ouvrirModifier(une);
    await taper(bat.ajout.numero, 'B-30');
    await changerEtatAppli('background');
    await premiere.unmount();
    const seconde = await ouvrirModifier(autre);
    expect(screen.queryByText(perso.brouillon)).toBeNull();
    expect(screen.getByLabelText(bat.ajout.numero).props.value).toBe('B-04');
    await seconde.unmount();
    await ouvrirModifier(une);
    expect(screen.getByLabelText(bat.ajout.numero).props.value).toBe('B-30');
  });

  it('batterie supprimée : son brouillon aussi, pas les autres', async () => {
    const id = await creer();
    mockStockage.set('brouillon.batterie.autre', 'x').set('brouillon.batterie.ajout', 'x');
    const premiere = await ouvrirModifier(id);
    await taper(bat.ajout.numero, 'B-30');
    await changerEtatAppli('background');
    await premiere.unmount();
    await ouvrirFiche(id);
    await appuyer(bat.fiche['menu.a11y']);
    await appuyer(bat.supprimer);
    await appuyer(bat.supprimer);
    expect(await screen.findByText(bat.liste.vide)).toBeTruthy();
    expect(mockStockage.has(`brouillon.batterie.${id}`)).toBe(false);
    expect([mockStockage.has('brouillon.batterie.autre'), mockStockage.has('brouillon.batterie.ajout')]).toEqual([true, true]);
  });
});
