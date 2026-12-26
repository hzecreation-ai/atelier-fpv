/** Comparer deux builds (ticket 018), dans la vraie appli et sur une vraie base. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';

import { enEspacesSimples } from '../jeux/textes';
import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {}, removeItemSync: () => {} },
}));

const { build: textes, cal, perso, commun } = fr;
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
    await appuyer(cal.liste.titre);
    await titre(textes['comparer.titre']);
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
    expect(lignes().filter((l) => l === `${cal.poids.non_comptes} récepteur`)).toHaveLength(1);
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
