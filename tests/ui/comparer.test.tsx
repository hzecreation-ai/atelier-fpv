/** Comparer deux builds (ticket 018), dans la vraie appli et sur une vraie base. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { StyleVol } from '@/domaine/parametres';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { garderPoussee, saisirPoussee } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build: textes, cal, cat, perso, commun } = fr;
const SECURITE = cal.temps_vol.securite;
type Pieces = Partial<Record<Role, string>>;
const SIX_S: Pieces = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const VAPOR: Pieces = {
  ...SIX_S, chassis: 'chassis-geprc-vapor-d5', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', camera: 'camera-foxeer-mini-toothless-3',
};
const MOTEURS_2306: Pieces = { ...SIX_S, moteur: 'moteur-iflight-xing2-2306-1755kv' };
const AUTRE_HELICE = 'helice-hqprop-ethix-p3b-peanut-butter-jelly-5-1x3x2';
const STORM: Pieces = { ...SIX_S, batterie: 'batterie-geprc-storm2-0-6s-850' };
const INCOMPLET: Pieces = Object.fromEntries(Object.entries(SIX_S).filter(([role]) => role !== 'helice' && role !== 'batterie'));

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lignes = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children)));
const lu = () => lignes().join('\n');
const appuyer = async (name: string | RegExp) => fireEvent.press(await screen.findByRole('button', { name }));
const titre = (name: string) => screen.findByRole('header', { name });
type Element = ReturnType<typeof screen.getByText>;
const lecture = (e: Element) => enEspacesSimples(String(e.props.accessibilityLabel));
/** Cases de la comparaison, dans l'ordre de lecture. */
const cases = (nom: string) => screen.getAllByLabelText(new RegExp(`(^|, )${nom}, (?!changer)`));
const lectures = (nom: string) => cases(nom).map(lecture);
const styleActif = () => screen.getAllByRole('radio').filter((e) => e.props.accessibilityState.checked).map((e) => e.props.accessibilityLabel);

async function creer(nom: string, pieces: Pieces, style: StyleVol | null = 'freestyle') {
  const { id } = await donnees.depots.builds.creer({ nom, style_vol: style });
  for (const [role, ref_id] of Object.entries(pieces)) {
    await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  }
  return id;
}
async function comparer(premier: string, autre: string) {
  await renderRouter('./app', { initialUrl: `/build/${premier}/comparer/${autre}` });
  await titre(textes['comparer.titre']);
}

prechargerAppli('/builds', '/plus/catalogue');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('entrée et choix', () => {
  it('depuis les résultats : l’autre build seul est proposé ; retour aux résultats sans repasser par le choix', async () => {
    const id = await creer('Alpha', SIX_S);
    await creer('Bravo', VAPOR);
    await creer('Charlie', INCOMPLET);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.resultats);
    await appuyer(textes.comparer);
    await titre(textes['comparer.choix']);
    expect(screen.queryByRole('button', { name: /^Alpha/ })).toBeNull();
    expect(lecture(screen.getByRole('button', { name: /^Bravo/ }))).toMatch(/^Bravo, Modifié [^,]*$/);
    expect(enEspacesSimples(screen.getByRole('button', { name: /^Charlie/ }).props.accessibilityLabel)).toMatch(/À choisir : hélices, batterie$/);
    await appuyer(/^Bravo/);
    await titre(textes['comparer.titre']);
    await appuyer(cal.nav.retour);
    await titre('Alpha');
    expect(screen.getByText(cal.alertes.titre)).toBeTruthy();
  });

  it('depuis le menu « … » ; changer chaque côté depuis son nom', async () => {
    const id = await creer('Alpha', SIX_S);
    await creer('Bravo', VAPOR);
    await creer('Charlie', STORM);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.menu.a11y);
    await appuyer(textes.comparer);
    await appuyer(/^Bravo/);
    await titre(textes['comparer.titre']);
    await fireEvent.press(screen.getByRole('radio', { name: 'Course' }));
    await appuyer('Bravo, changer de build');
    await titre(textes['comparer.choix']);
    expect(screen.queryByRole('button', { name: /^Alpha/ })).toBeNull();
    await appuyer(/^Charlie/);
    await appuyer('Alpha, changer de build');
    expect(screen.queryByRole('button', { name: /^Charlie/ })).toBeNull();
    await appuyer(/^Bravo/);
    await titre(textes['comparer.titre']);
    const noms = screen.getAllByRole('button', { name: /changer de build/ }).map(lecture);
    expect(noms).toEqual(['Bravo, changer de build', 'Charlie, changer de build']);
    expect(styleActif()).toEqual(['Course']); // le style choisi ici reste
    await appuyer(cal.nav.retour);
    expect(await screen.findByRole('button', { name: textes.menu.a11y })).toBeTruthy();
  });

  it('un seul build : le dire, et le dupliquer', async () => {
    const id = await creer('Alpha', SIX_S);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.menu.a11y);
    await appuyer(textes.comparer);
    expect(await screen.findByText(textes['comparer.vide'])).toBeTruthy();
    await appuyer(textes['comparer.dupliquer']);
    expect(await screen.findByText('Alpha (copie)')).toBeTruthy();
    expect((await donnees.depots.builds.lister()).map(({ nom }) => nom).sort()).toEqual(['Alpha', 'Alpha (copie)']);
    await appuyer(cal.liste.titre);
    expect(await screen.findByRole('button', { name: /^Alpha, / })).toBeTruthy();
  });

  it('échec de la copie : le dire, rien n’est créé', async () => {
    const id = await creer('Alpha', SIX_S);
    await renderRouter('./app', { initialUrl: `/build/${id}/comparer` });
    await screen.findByText(textes['comparer.vide']);
    mettreEnPanne();
    await appuyer(textes['comparer.dupliquer']);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
  });
});

describe('mêmes valeurs que les résultats', () => {
  it.each(['calme', 'freestyle', 'course'] as const)('style %s', async (style) => {
    const [a, b] = [await creer('Alpha', SIX_S, style), await creer('Bravo', MOTEURS_2306, style)];
    const attendus: string[][] = [];
    for (const [id, nom] of [[a, 'Alpha'], [b, 'Bravo']]) {
      await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
      await titre(nom);
      const labels = screen.getAllByLabelText(/^(Poussée sur poids|Temps de vol|Poids total|Prix total)/).map(lecture);
      attendus.push(labels);
      await screen.unmount();
    }
    await comparer(a, b);
    const compare = [lectures('Alpha'), lectures('Bravo')].map((l) => l.join('\n'));
    // Rapport et temps : la même lecture, au mot près.
    for (const [i, labels] of attendus.entries()) {
      for (const label of labels.filter((l) => /^(Poussée sur|Temps de vol)/.test(l))) expect(compare[i]).toContain(label);
      const poids = /^Poids total, ([\d,]+) g, (estimation[^,]*)/.exec(labels.find((l) => l.startsWith('Poids'))!)!;
      expect(compare[i]).toContain(`${poids[1]} grammes, ${poids[2]}`);
    }
    expect(compare[1]).toContain('Poussée / poids, Bravo, Donnée manquante');
    expect(lu().match(/estimation très approximative/g)).toHaveLength(1);
  });

  it('un critère après l’autre, à gauche puis à droite', async () => {
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', VAPOR));
    const toutes = screen.getAllByLabelText(/(Alpha|Bravo), (?!changer)/).map((e) => (/Alpha/.test(lecture(e)) ? 'A' : 'B'));
    expect(toutes.join('')).toBe('ABABABABAB');
    expect(lectures('Alpha')).toEqual([
      expect.stringMatching(/^Alpha, Poussée sur poids : [\d,]+ pour 1, .*, estimation$/),
      expect.stringMatching(/^Alpha, Temps de vol : de .* à .*, estimation approchée$/),
      'Poids total, avec batterie, Alpha, 532,2 grammes, estimation',
      'Prix total, Alpha, Donnée manquante',
      'Compatibilité, Alpha, 8 contrôles OK',
    ]);
    expect(lectures('Bravo')[4]).toBe('Compatibilité, Bravo, 1 bloquant probable, 1 non vérifié');
  });
});

describe('style de vol', () => {
  it('changer de style change les deux colonnes et aucun build', async () => {
    const [a, b] = [await creer('Alpha', SIX_S, 'calme'), await creer('Bravo', VAPOR, 'course')];
    await comparer(a, b);
    expect(styleActif()).toEqual(['Vol calme']); // celui du premier
    const avant = [lectures('Alpha')[1], lectures('Bravo')[1]];
    await fireEvent.press(screen.getByRole('radio', { name: 'Course' }));
    const apres = [lectures('Alpha')[1], lectures('Bravo')[1]];
    expect(apres[0]).not.toBe(avant[0]);
    expect(apres[1]).not.toBe(avant[1]);
    const enBase = await Promise.all([a, b].map(async (id) => (await donnees.depots.builds.lire(id))!.style_vol));
    expect(enBase).toEqual(['calme', 'course']);
  });

  it('premier build sans style : le demander, puis le choix vaut pour les deux', async () => {
    await comparer(await creer('Alpha', SIX_S, null), await creer('Bravo', VAPOR, 'course'));
    expect(screen.getByText(cal.temps_vol.style_manquant)).toBeTruthy();
    expect(screen.queryByText(SECURITE)).toBeNull();
    expect(lu()).not.toMatch(/\d min/);
    await fireEvent.press(screen.getByRole('radio', { name: 'Freestyle' }));
    expect(screen.queryByText(cal.temps_vol.style_manquant)).toBeNull();
    expect(lu().match(/\d min/g)!.length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(SECURITE)).toHaveLength(1);
  });
});

describe('ce qui manque', () => {
  it('un temps d’un seul côté : la phrase de sécurité est là ; « Voir ce build », puis « Pièces »', async () => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', INCOMPLET)];
    await comparer(a, b);
    expect(screen.getAllByText(SECURITE)).toHaveLength(1);
    expect(lectures('Bravo')).toEqual([
      'Poussée / poids, Bravo, Donnée manquante', 'Temps de vol, Bravo, Donnée manquante',
      'Poids total, avec batterie, Bravo, Donnée manquante', 'Prix total, Bravo, Donnée manquante',
      'Compatibilité, Bravo, 5 non vérifiés',
    ]);
    expect(lu()).not.toMatch(/3 contrôles OK/);
    await appuyer('Voir les résultats de Bravo');
    await titre('Bravo');
    await appuyer(cal.bouton.choisir_pieces);
    expect(await screen.findByRole('button', { name: /^Choisir : (hélices|Hélices)/ })).toBeTruthy();
    await act(async () => router.back());
    await titre(textes['comparer.titre']); // le retour du téléphone
  });

  it('« Voir ce build », « Pièces », « Builds » : la liste, sans rien derrière elle', async () => {
    const a = await creer('Alpha', SIX_S);
    await creer('Bravo', INCOMPLET);
    await renderRouter('./app', { initialUrl: '/builds' });
    const ouverts = () => {
      const etat = (screen as unknown as { getRouterState(): unknown }).getRouterState() as { routes: { name: string; state?: { routes: { name: string }[] } }[] };
      const racine = etat.routes[0].name === '__root' ? etat.routes[0].state! : etat;
      return racine.routes.map(({ name }) => name);
    };
    const avant = ouverts();
    expect(avant).toHaveLength(1);
    const versLAutre = async (de: string, vers: string) => {
      await appuyer(textes.menu.a11y);
      await appuyer(textes.comparer);
      await appuyer(new RegExp(`^${vers}, `));
      await appuyer(`Voir les résultats de ${vers}`);
      await titre(vers);
      await appuyer(cal.nav.pieces);
      await screen.findByRole('button', { name: textes.menu.a11y });
      expect(screen.queryByRole('button', { name: `Voir les résultats de ${de}` })).toBeNull();
    };
    await appuyer(/^Alpha, /);
    // D'un build à l'autre, puis retour au premier : la pile grandit, le téléphone la remonte sans boucle.
    await versLAutre('Alpha', 'Bravo');
    await versLAutre('Bravo', 'Alpha');
    for (let i = 0; i < 2; i += 1) {
      await act(async () => router.back());
      await titre(textes['comparer.titre']);
      await act(async () => router.back());
      await screen.findByRole('button', { name: textes.menu.a11y });
    }
    await versLAutre('Alpha', 'Bravo');
    await versLAutre('Bravo', 'Alpha');
    await appuyer(cal.liste.titre);
    await titre(cal.liste.titre);
    expect(screen.getByRole('button', { name: /^Bravo, / })).toBeTruthy();
    // Plus aucun build ouvert sous la liste : seuls les onglets restent.
    expect(ouverts()).toEqual(avant);
    expect((await donnees.depots.builds.lire(a))!.nom).toBe('Alpha');
  });

  it.each([[3000, /^1,\d+$/], [9000, /^0,\d\d$/]])('rapport trop faible (%i g de plus) : « Insuffisant » écrit et lu', async (poids_divers_g, valeur) => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', SIX_S)];
    await donnees.depots.builds.poserPiece(b, { role: 'divers', libelle_divers: 'Enclume', poids_divers_g, quantite: 1 });
    await comparer(a, b);
    const [, rapport, etiquette] = /^Bravo, Poussée sur poids : (\S+) pour 1, (Insuffisant[^,]*), estimation$/.exec(lectures('Bravo')[0])!;
    expect(rapport).toMatch(valeur);
    expect(lignes()).toContain(etiquette);
  });

  it('le bouton du téléphone ramène des résultats à la comparaison', async () => {
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', INCOMPLET));
    await appuyer('Voir les résultats de Alpha');
    await titre('Alpha');
    await act(async () => router.back());
    await titre(textes['comparer.titre']);
  });

  it('« Non calculé » : la phrase reste avec l’autre temps', async () => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', SIX_S)];
    await donnees.depots.builds.poserPiece(b, { role: 'divers', libelle_divers: 'Enclume', poids_divers_g: 9000, quantite: 1 });
    await comparer(a, b);
    expect(lectures('Bravo')[1]).toBe('Temps de vol, Bravo, Non calculé');
    expect(screen.getAllByText(SECURITE)).toHaveLength(1);
  });

  it('aucun temps : ni phrase de sécurité, ni choix du style', async () => {
    await comparer(await creer('Alpha', INCOMPLET), await creer('Bravo', INCOMPLET));
    expect(screen.queryByText(SECURITE)).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('rôle vide non compté dans le poids : dit sous ce poids', async () => {
    const { recepteur: _r, ...sansRecepteur } = SIX_S;
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', sansRecepteur));
    const reserve = `${cal.poids.non_comptes} récepteur`;
    expect(lignes().filter((l) => l === reserve)).toHaveLength(1);
    expect(lectures('Bravo')[2]).toMatch(new RegExp(`^Poids total, avec batterie, Bravo, [\\d,]+ grammes, estimation[^,]*, ${reserve}$`));
    expect(lectures('Alpha').join()).not.toContain(cal.poids.non_comptes);
  });

  it('build supprimé entre-temps : retour à la liste', async () => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', VAPOR)];
    await donnees.depots.builds.supprimer(b);
    await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${b}` });
    await titre(cal.liste.titre);
  });

  it('pièces du pilote illisibles : l’erreur seule, puis « Réessayer »', async () => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', VAPOR)];
    const panne = jest.spyOn(donnees.depots.piecesPerso, 'lireToutes').mockRejectedValue(new Error('illisible'));
    await renderRouter('./app', { initialUrl: `/build/${a}/comparer/${b}` });
    expect(await screen.findByText(perso.erreur)).toBeTruthy();
    expect(lu()).not.toMatch(/\d|OK/);
    panne.mockRestore();
    await appuyer(commun.reessayer);
    await titre(textes['comparer.titre']);
  });
});

describe('prix : ce qui reste à choisir', () => {
  const prixDe = (nom: string) => lectures(nom).find((l) => l.startsWith('Prix total'));
  const donnerPrix = async (...refs: string[]) => {
    for (const id_catalogue_origine of refs) {
      const categorie = id_catalogue_origine.split('-')[0] as 'esc';
      await donnees.depots.piecesPerso.enregistrerCorrection({ id_catalogue_origine, categorie, nom: 'x', prix_centimes: 1000, poids_g: null, caracteristiques: {} } as never);
    }
  };
  const sans = (...roles: Role[]) => Object.fromEntries(Object.entries(SIX_S).filter(([role]) => !roles.includes(role as Role)));

  it('sous le prix et « Prix incomplet », avec le même texte que la liste ; rien pour un build complet', async () => {
    await donnerPrix(SIX_S.esc!, SIX_S.fc!);
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', sans('chassis', 'moteur', 'batterie', 'camera')));
    expect(prixDe('Alpha')).toBe('Prix total, Alpha, 20,00 €, Prix incomplet : 7 pièces sans prix');
    expect(prixDe('Bravo')).toBe('Prix total, Bravo, 20,00 €, Prix incomplet : 3 pièces sans prix, À choisir : châssis, moteurs, batterie, caméra');
    const l = lignes();
    expect(l[l.indexOf('Prix incomplet : 3 pièces sans prix') + 1]).toBe('À choisir : châssis, moteurs, batterie, caméra');
  });

  it('toutes les pièces choisies ont un prix : la réserve quand même', async () => {
    const pieces = sans('recepteur');
    await donnerPrix(...Object.values(pieces));
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', pieces));
    expect(prixDe('Bravo')).toMatch(/^Prix total, Bravo, [\d,]+ €, À choisir : récepteur$/);
  });

  it('au-delà de quatre rôles : leur nombre ; sans prix : « Donnée manquante » seule', async () => {
    await donnerPrix(SIX_S.esc!);
    await comparer(await creer('Alpha', sans('chassis', 'moteur', 'batterie', 'camera', 'vtx')), await creer('Bravo', { fc: SIX_S.fc }));
    expect(prixDe('Alpha')).toMatch(/, À choisir : 5 pièces$/);
    expect(prixDe('Bravo')).toBe('Prix total, Bravo, Donnée manquante');
  });

  it('rôle intégré à une autre pièce : pas à choisir', async () => {
    const aio = chargerCatalogue().pieces.find((p) => p.categorie === 'fc' && (p.caracteristiques as { roles_integres?: string[] }).roles_integres?.includes('esc'))!;
    await donnerPrix(aio.id);
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', { ...sans('esc', 'chassis'), fc: aio.id }));
    expect(prixDe('Bravo')).toMatch(/À choisir : châssis$/);
  });
});

describe('poussée saisie pour d’autres pièces', () => {
  const RESERVE = cal.poussee.saisie_a_verifier_court;
  const reserves = () => screen.queryAllByText(RESERVE);
  /** La couleur du chiffre, jamais celle d'une alerte. */
  const couleurNormale = () => expect(styleDe(reserves()[0]).color).toBe(styleDe(screen.getAllByText(/^[\d,]+:1$/)[0]).color);
  const poser = (id: string, role: Role, ref_id: string) =>
    donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: 1 });
  /** Alpha à 1 500 g saisis, et sa copie « Bravo » : la saisie suit. */
  async function creerPaire() {
    const a = await creer('Alpha', SIX_S);
    await saisirPoussee(donnees.depots, a, 1500);
    return [a, (await donnees.depots.builds.dupliquer(a, 'Bravo')).id] as const;
  }

  it.each([
    ['moteur', 'moteur-t-motor-f1404-2900kv'],
    ['helice', AUTRE_HELICE],
    ['batterie', 'batterie-tattu-r-line-v5-4s-1300-150c'],
  ] as const)('%s changé dans la copie : dit et lu une fois, dans sa colonne seulement', async (role, ref_id) => {
    const [a, copie] = await creerPaire();
    await poser(copie, role, ref_id);
    await comparer(a, copie);
    expect(reserves()).toHaveLength(1);
    expect(lectures('Bravo')[0]).toMatch(new RegExp(`^Bravo, Poussée sur poids : [\\d,]+ pour 1, [^,]+, ${cal.qualite.saisie}, ${RESERVE}$`));
    expect(lectures('Alpha')[0]).toMatch(new RegExp(`, ${cal.qualite.saisie}$`));
    const l = lignes();
    expect(l[l.indexOf(RESERVE) - 1]).toBe(cal.qualite.saisie);
  });

  it('autre batterie de même S : pas de réserve', async () => {
    const [a, copie] = await creerPaire();
    await poser(copie, 'batterie', STORM.batterie!);
    await comparer(a, copie);
    expect(lectures('Bravo')[0]).toMatch(new RegExp(`${cal.qualite.saisie}$`));
    expect(reserves()).toHaveLength(0);
  });

  it('« La garder », ou l’ancienne pièce remise : plus de réserve', async () => {
    const [a, copie] = await creerPaire();
    const nombre = async () => {
      await comparer(a, copie);
      const n = reserves().length;
      await screen.unmount();
      return n;
    };
    await poser(copie, 'moteur', 'moteur-t-motor-f1404-2900kv');
    expect(await nombre()).toBe(1);
    await poser(copie, 'moteur', SIX_S.moteur!);
    expect(await nombre()).toBe(0);
    await poser(copie, 'moteur', 'moteur-t-motor-f1404-2900kv');
    expect(await nombre()).toBe(1);
    await garderPoussee(donnees.depots, copie);
    expect(await nombre()).toBe(0);
  });

  it('sans rapport affiché : pas de réserve, ni dans la comparaison ni sous les pièces', async () => {
    const [a, copie] = await creerPaire();
    await poser(copie, 'moteur', 'disparue');
    await poser(copie, 'chassis', 'disparue');
    await comparer(a, copie);
    expect(lectures('Bravo')[0]).toBe('Poussée / poids, Bravo, Donnée manquante');
    expect(reserves()).toHaveLength(0);
    await screen.unmount();
    await renderRouter('./app', { initialUrl: `/build/${copie}` });
    await screen.findByRole('button', { name: textes.resultats });
    expect(reserves()).toHaveLength(0);
  });

  it('même style que « Non comptés… » : petit, couleur normale, sans icône', async () => {
    const [, copie] = await creerPaire();
    await poser(copie, 'moteur', 'moteur-t-motor-f1404-2900kv');
    const { recepteur: _r, ...sansRecepteur } = SIX_S;
    await comparer(copie, await creer('Charlie', sansRecepteur));
    const nonComptes = screen.getByText(new RegExp(cal.poids.non_comptes.slice(0, 11)));
    expect(styleDe(reserves()[0])).toEqual(styleDe(nonComptes));
    couleurNormale();
  });

  it('résumé sous les pièces : apparaît après un changement de moteur, part avec l’ancien', async () => {
    await creerPaire();
    await renderRouter('./app', { initialUrl: '/builds' });
    await appuyer(/^Alpha, /);
    await screen.findByRole('button', { name: textes.resultats });
    expect(reserves()).toHaveLength(0);
    // Le vrai geste : la pièce, la recherche, un appui ; les résultats ne sont jamais ouverts.
    const changerMoteur = async (nom: string) => {
      await appuyer(/^Moteurs, /);
      await titre(textes.choix.titre.moteur);
      await fireEvent.changeText(screen.getByLabelText(cat.recherche), nom);
      await appuyer(new RegExp(`^${nom}`));
      await screen.findByRole('button', { name: textes.menu.a11y });
    };
    await changerMoteur('XING2 2306 1755KV');
    await waitFor(() => expect(reserves()).toHaveLength(1));
    const l = lignes();
    expect(l[l.indexOf(RESERVE) - 1]).toBe(cal.qualite.saisie);
    couleurNormale();
    await changerMoteur('XING2 2207 1855KV');
    await waitFor(() => expect(reserves()).toHaveLength(0));
  });
});

describe('sans gagnant', () => {
  /** Dessin d'une case sans ses textes : ce qui reste doit être pareil des deux côtés. */
  const dessin = (e: Element) => JSON.stringify(e.toJSON(), (cle, valeur) => (cle === 'accessibilityLabel' ? undefined : cle === 'children' && typeof valeur?.[0] === 'string' ? 'texte' : valeur));

  it('même dessin à gauche et à droite, quel que soit le meilleur ; aucun mot ne les départage', async () => {
    const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', VAPOR)];
    for (const [premier, autre] of [[a, b], [b, a]]) {
      await comparer(premier, autre);
      const [gauche, droite] = premier === a ? ['Alpha', 'Bravo'] : ['Bravo', 'Alpha'];
      for (const i of [0, 1, 2, 3]) expect(dessin(cases(gauche)[i])).toBe(dessin(cases(droite)[i]));
      const tout = [lu(), ...lectures(gauche), ...lectures(droite)].join('\n');
      expect(tout).not.toMatch(/meilleur|gagn|écart|mieux|plus léger|plus lourd|de plus|de moins|[+−] ?\d/i);
      await screen.unmount();
    }
  });
});

describe('petits écrans, police agrandie', () => {
  const nomsFixes = () => /"stickyHeaderIndices":\[1\]/.test(JSON.stringify(screen.toJSON()));

  it.each([[360, 1, true], [320, 1, false], [412, 2, false]])('%i de large, police × %i : noms fixes %s', async (width, fontScale, attendu) => {
    Dimensions.set({ window: { width, height: 700, scale: 2, fontScale } });
    await comparer(await creer('Alpha', SIX_S), await creer('Bravo', VAPOR));
    expect(nomsFixes()).toBe(attendu);
    // Police agrandie : le nom revient au-dessus de chaque valeur et de chaque lien.
    expect(lignes().filter((l) => l === 'Alpha')).toHaveLength(fontScale === 2 ? 7 : 1);
    for (const e of [...screen.getAllByRole('button'), ...screen.getAllByRole('radio')]) {
      expect(Number(styleDe(e).minHeight ?? styleDe(e).height)).toBeGreaterThanOrEqual(48);
    }
  });
});

it('version diffusée : la comparaison reste cachée', async () => {
  simulerVersionDiffusee();
  const [a, b] = [await creer('Alpha', SIX_S), await creer('Bravo', VAPOR)];
  for (const page of ['comparer', `comparer/${b}`]) {
    const rendu = await renderRouter('./app', { initialUrl: `/build/${a}/${page}` });
    await act(async () => {});
    await waitFor(() => expect(screen.queryByText(/Comparer/)).toBeNull());
    await rendu.unmount();
  }
});
