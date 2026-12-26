/** Résultats d'un build et résumé sous la liste des pièces (ticket 016), dans la vraie appli et sur une vraie base. */
import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import type { Role } from '@/donnees/types';
import fr from '@/i18n/fr.json';
import { ajouterPiece, corrigerPiece } from '@/pieces';
import { APPARENCES, JETONS } from '@/ui/theme';
import { CLE_APPARENCE } from '@/ui/theme/stockage';

import { mettreEnPanne, nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli, simulerVersionDiffusee, styleDe } from './lancer-appli';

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

const { build: textes, cal, perso, commun } = fr;
const SECURITE = cal.temps_vol.securite;
const HELICE = 'helice-gemfan-hurricane-mck-51466-3';
const AUTRE_HELICE = 'helice-hqprop-ethix-p3b-peanut-butter-jelly-5-1x3x2';
const BATTERIE = 'batterie-tattu-r-line-v6-6s-1300-160c-st';
const SANS_TABLEAU = 'moteur-iflight-xing2-2306-1755kv';

/** « Freestyle 5 pouces 6S » de la maquette (§8), pièces réelles du catalogue. */
const FREESTYLE_6S: Partial<Record<Role, string>> = {
  chassis: 'chassis-tbs-source-one-v6-5po', moteur: 'moteur-iflight-xing2-2207-1855kv', helice: HELICE,
  fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30', batterie: BATTERIE,
  camera: 'camera-foxeer-micro-toothless-3', vtx: 'vtx-speedybee-tx-ultra', recepteur: 'recepteur-geprc-elrs-nano',
};
const MOTEURS_2306 = { ...FREESTYLE_6S, moteur: SANS_TABLEAU };
const sauf = (pieces: typeof FREESTYLE_6S, ...roles: Role[]) =>
  Object.fromEntries(Object.entries(pieces).filter(([role]) => !roles.includes(role as Role)));

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const simple = (texte: string) => texte.replace(/\s/g, ' ');
/** Tout le texte visible de l'écran du dessus, dans l'ordre. */
function lu(): string {
  const textesDe = (noeud: unknown): string[] =>
    typeof noeud === 'string'
      ? [noeud]
      : Array.isArray(noeud)
        ? noeud.flatMap(textesDe)
        : noeud && typeof noeud === 'object' && 'children' in noeud
          ? [textesDe((noeud as { children: unknown }).children).join('')]
          : [];
  return screen.queryAllByText(/./).map((e) => simple(textesDe(e.children).join(''))).join('\n');
}
const bouton = (name: string | RegExp) => screen.findByRole('button', { name });
const appuyer = async (name: string | RegExp) => fireEvent.press(await bouton(name));
const absent = (texte: string | RegExp) => expect(screen.queryByText(texte)).toBeNull();
const compter = (texte: string) => lu().split(texte).length - 1;
const CHAMP = `${cal.poussee.saisie_libelle}, g`;
const taper = async (texte: string) => fireEvent.changeText(await screen.findByLabelText(CHAMP), texte);
const lireBuild = async (id: string) => (await donnees.depots.builds.lire(id))!;

const poser = (id: string, role: Role, ref_id: string, ref_type: 'catalogue' | 'perso' = 'catalogue') =>
  donnees.depots.builds.poserPiece(id, { role, ref_type, ref_id, quantite: 1 });
interface Options {
  divers?: number;
  style?: StyleVol | null;
}
async function creer(pieces: Partial<Record<Role, string>>, { divers = 165, style = 'freestyle' }: Options = {}) {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: style });
  for (const [role, ref_id] of Object.entries(pieces)) await poser(id, role as Role, ref_id);
  if (divers) await donnees.depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'GoPro', poids_divers_g: divers, quantite: 1 });
  return id;
}
async function ouvrirResultats(id: string) {
  await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
  await screen.findByRole('header', { name: 'Essai' });
}
async function ouvrirOrigine(id: string) {
  await ouvrirResultats(id);
  await appuyer(cal.lien.origine);
  await screen.findByRole('header', { name: cal.lien.origine });
}
/** Comme si l'appli avait été fermée : tout est relu depuis la base. */
async function rouvrir(id: string) {
  await screen.unmount();
  await ouvrirResultats(id);
}

prechargerAppli('/builds', '/plus/catalogue');
beforeEach(async () => {
  mockStockage.clear();
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});
afterEach(() => jest.restoreAllMocks());

describe('résumé sous la liste des pièces', () => {
  it('suit le changement de batterie dès le retour à la liste ; aucun temps de vol', async () => {
    const id = await creer(FREESTYLE_6S);
    await ouvrirEcran(`/build/${id}`);
    expect(await screen.findByLabelText(/^Poussée \/ poids, 9,7:1$/)).toBeTruthy();
    expect(lu()).toContain('697,2 g\nestimation\nVoir les résultats');
    await appuyer(/^Batterie, /);
    await fireEvent.changeText(await screen.findByLabelText(fr.cat.recherche), 'r-line v5 6s');
    const [autre] = (await screen.findAllByRole('button', { name: /R-Line V5/ })).slice(0, 1);
    await fireEvent.press(autre);
    await waitFor(() => expect(lu()).toContain('Voir les résultats'));
    expect(lu()).not.toContain('697,2 g');
    expect(screen.queryByLabelText(/^Avec batterie, .*g$/)).toBeTruthy();
    expect(lu()).not.toMatch(/Temps de vol|\d min/);
  });

  it('pièces à choisir : la ligne reste, une valeur absente n’est pas montrée', async () => {
    const id = await creer(sauf(FREESTYLE_6S, 'recepteur', 'batterie'));
    await ouvrirEcran(`/build/${id}`);
    await bouton(textes.resultats);
    expect(lu()).toContain('À choisir : batterie, récepteur');
    expect(lu()).not.toMatch(/Poussée|Avec batterie|manquante|estimation/);
  });

  it('police agrandie : il suit la liste au lieu de la recouvrir', async () => {
    Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 2 } });
    await ouvrirEcran(`/build/${await creer(FREESTYLE_6S)}`);
    await appuyer(textes.resultats);
    expect(await screen.findByText(SECURITE)).toBeTruthy();
  });
});

describe('builds d’exemple de la maquette (§8)', () => {
  it.each([
    ['6S', FREESTYLE_6S, 165, '9,7:1', 'avec batterie · 494,2 g sans\n697,2 g', '3 min 30 à 6 min\nestimation approchée'],
    ['moteurs 2306', MOTEURS_2306, 165, commun.donnee_manquante, 'avec batterie · 497,8 g sans\n700,8 g', '1 min 50 à 5 min 50\nestimation très approximative'],
    ['4S', { ...FREESTYLE_6S, moteur: 'moteur-iflight-xing2-2207-2755kv', batterie: 'batterie-tattu-r-line-v5-4s-1300-150c' }, 165, '9,7:1', 'avec batterie · 494,2 g sans\n650,2 g', '2 min à 3 min 40\nestimation approchée'],
    ['Vapor-D5', { ...FREESTYLE_6S, chassis: 'chassis-geprc-vapor-d5', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', camera: 'camera-foxeer-mini-toothless-3' }, 0, '11,6:1', 'avec batterie · 378,4 g sans\n581,4 g', '4 min 10 à 7 min 10'],
  ])('%s', async (_nom, pieces, divers, rapport, poids, temps) => {
    await ouvrirResultats(await creer(pieces, { divers }));
    const texte = lu();
    expect(texte).toContain(`${cal.rapport.titre}\n${rapport}`);
    expect(texte).toContain(poids);
    expect(texte).toContain(`${cal.temps.titre}\n${temps}`);
    expect(compter(SECURITE)).toBe(1);
  });

  it('lecteur d’écran : rapport et temps lus avec leur qualité ; la graduation est ignorée', async () => {
    await ouvrirResultats(await creer(FREESTYLE_6S));
    expect(screen.getByLabelText('Poussée sur poids : 9,7 pour 1, Très nerveux (freestyle musclé / course), estimation')).toBeTruthy();
    const libelles = screen.getAllByLabelText(/^Temps de vol/).map((e) => simple(e.props.accessibilityLabel));
    expect(libelles).toEqual(['Temps de vol : de 3 min 30 à 6 min, estimation approchée']);
    expect(screen.queryByTestId('graduation')).toBeNull();
    expect(screen.getByTestId('graduation', { includeHiddenElements: true })).toBeTruthy();
  });
});

describe('style de vol', () => {
  it('nouveau build : « Freestyle » ; laissé vide, il est toujours effacé', async () => {
    await ouvrirEcran('/builds');
    await appuyer(textes.nouveau);
    await bouton(textes.resultats);
    expect((await donnees.depots.builds.lister()).map(({ style_vol }) => style_vol)).toEqual(['freestyle']);
    await appuyer(cal.liste.titre);
    expect(await screen.findByText(cal.liste.vide)).toBeTruthy();
    expect(await donnees.depots.builds.lister()).toEqual([]);
  });

  it('la fourchette baisse à chaque style ; le choix est retrouvé à la réouverture', async () => {
    const id = await creer(FREESTYLE_6S);
    await ouvrirResultats(id);
    const vus: string[] = [];
    for (const style of ['calme', 'freestyle', 'course'] as const) {
      await fireEvent.press(screen.getByRole('radio', { name: cal.style_vol[style] }));
      await waitFor(() => expect(screen.getByRole('radio', { name: cal.style_vol[style] })).toBeChecked());
      vus.push(/Temps de vol\n(.*)\n/.exec(lu())![1]);
    }
    expect(screen.getByLabelText(cal.style_vol.a11y).props.accessibilityRole).toBe('radiogroup');
    expect(vus).toEqual(['5 min 50 à 10 min 10', '3 min 30 à 6 min', '2 min 20 à 4 min']);
    await rouvrir(id);
    expect(screen.getByRole('radio', { name: cal.style_vol.course })).toBeChecked();
    expect(lu()).toContain('2 min 20 à 4 min');
  });

  it('aucun style : le texte seul et le choix, aucun n’est fait à sa place', async () => {
    const id = await creer(FREESTYLE_6S, { style: null });
    await ouvrirResultats(id);
    expect(screen.getByText(cal.temps_vol.style_manquant)).toBeTruthy();
    expect(lu()).not.toMatch(/Il manque|Temps de vol\nDonnée manquante|Ne te fie pas/);
    expect(screen.getByLabelText(cal.style_vol.a11y).props.accessibilityRole).toBe('radiogroup');
    expect(screen.getAllByRole('radio').some((r) => r.props.accessibilityState?.checked)).toBe(false);
    expect((await lireBuild(id)).style_vol).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: cal.style_vol.calme }));
    expect(await screen.findByText(SECURITE)).toBeTruthy();
  });

  it('échec d’enregistrement : message, l’ancien style et son temps restent', async () => {
    await ouvrirResultats(await creer(FREESTYLE_6S));
    mettreEnPanne();
    await fireEvent.press(screen.getByRole('radio', { name: cal.style_vol.course }));
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByRole('radio', { name: cal.style_vol.freestyle })).toBeChecked();
    expect(lu()).toContain('3 min 30 à 6 min');
  });
});

describe('ce qui manque', () => {
  it('build vide : le message et « Choisir les pièces », ni groupe ni graduation ni saisie', async () => {
    const id = await creer({}, { divers: 0 });
    await donnees.depots.builds.modifier(id, { notes: 'x' });
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.resultats);
    expect(await screen.findByText(cal.vide)).toBeTruthy();
    expect(screen.queryByTestId('graduation', { includeHiddenElements: true })).toBeNull();
    for (const texte of [cal.temps.titre, cal.poids.titre, cal.prix.titre, cal.lien.origine, cal.poussee.bouton_saisir]) absent(texte);
    await appuyer(cal.bouton.choisir_pieces);
    expect(await bouton(`Choisir : ${cal.role.chassis}`)).toBeTruthy();
  });

  it('pièces manquantes : citées une seule fois, en haut, sans leurs données', async () => {
    await ouvrirResultats(await creer(sauf(FREESTYLE_6S, 'helice', 'batterie'), { divers: 0 }));
    const texte = lu();
    expect(texte).toContain(cal.rapport.manquant);
    expect(compter('hélices : pièce non choisie')).toBe(1);
    expect(compter('batterie : ')).toBe(1);
    expect(texte).not.toContain(cal.manquant.s);
    expect(compter(commun.donnee_manquante)).toBe(4);
    for (const absente of [SECURITE, cal.temps_vol.manquant, cal.prix.manquant, cal.poussee.bouton_saisir]) absent(absente);
    expect(await bouton(cal.bouton.choisir_pieces)).toBeTruthy();
  });

  it('châssis seul : aucune saisie de poussée, le moteur est cité', async () => {
    await ouvrirResultats(await creer({ chassis: FREESTYLE_6S.chassis }, { divers: 0 }));
    expect(lu()).toContain('moteurs : pièce non choisie');
    absent(cal.poussee.bouton_saisir);
    absent(cal.poussee.lien_changer);
  });

  it('pièce introuvable : dite telle, poids et prix jamais complets', async () => {
    const id = await creer({ ...FREESTYLE_6S, camera: 'disparue' }, { divers: 0 });
    await corrigerPiece(donnees.depots, FREESTYLE_6S.chassis!, { prix_centimes: 5000 });
    await ouvrirResultats(id);
    const texte = lu();
    expect(texte).toContain('•\ncaméra : pièce introuvable\nChoisir les pièces');
    expect(compter('introuvable')).toBe(1);
    expect(texte).toContain(`${cal.poids.titre}\n${commun.donnee_manquante}`);
    expect(texte).toContain('Prix incomplet : 8 pièces sans prix\n50,00 €');
    absent(SECURITE);
    await appuyer(cal.bouton.choisir_pieces);
    expect(await screen.findByText('Pièce introuvable. Choisis-en une autre.')).toBeTruthy();
  });

  it('récepteur absent : cité sous le poids, sans dépliage', async () => {
    await ouvrirResultats(await creer(sauf(FREESTYLE_6S, 'recepteur')));
    expect(lu()).toContain(`${cal.poids.non_comptes} récepteur`);
  });

  it('pas de l’hélice inconnu : le chiffre, sa qualité, puis « Il manque : », une seule fois', async () => {
    const helice = await ajouterPiece(donnees.depots, {
      categorie: 'helice', nom: 'Maison', marque: null, poids_g: 4, prix_centimes: null, caracteristiques: { diametre_po: 5.1, pales: 3 },
    });
    const id = await creer(sauf(FREESTYLE_6S, 'helice'));
    await poser(id, 'helice', helice, 'perso');
    await ouvrirResultats(id);
    expect(lu()).toContain(`${cal.qualite.approchee}\n${cal.manquant.titre}\n•\nhélices « Maison » : ${cal.manquant.pas_po}`);
    expect(compter(cal.manquant.pas_po)).toBe(1);
  });

  it('capacité inconnue : le rapport reste, le temps dit ce qui lui manque', async () => {
    const batterie = await ajouterPiece(donnees.depots, {
      categorie: 'batterie', nom: 'Lipo', marque: null, poids_g: 200, prix_centimes: null, caracteristiques: { s: 6 },
    });
    const id = await creer(sauf(FREESTYLE_6S, 'batterie'));
    await poser(id, 'batterie', batterie, 'perso');
    await ouvrirResultats(id);
    expect(lu()).toContain('9,7:1');
    expect(lu()).toContain(`${commun.donnee_manquante}\n${cal.temps_vol.manquant}\n•\nbatterie « Lipo » : capacité (mAh)`);
    absent(SECURITE);
  });

  it('deux batteries : le texte seul à la place du temps', async () => {
    const id = await creer(sauf(FREESTYLE_6S, 'batterie'));
    await donnees.depots.builds.poserPiece(id, { role: 'batterie', ref_type: 'catalogue', ref_id: BATTERIE, quantite: 2 });
    await ouvrirResultats(id);
    expect(screen.getByText(cal.temps_vol.plusieurs_batteries)).toBeTruthy();
    expect(lu()).not.toMatch(/Il manque|Temps de vol\nDonnée manquante|Ne te fie pas/);
    expect(screen.queryAllByRole('radio')).toEqual([]);
  });

  it('pièces du pilote illisibles : erreur et « Réessayer », aucun chiffre', async () => {
    const id = await creer(FREESTYLE_6S);
    const lire = jest.spyOn(donnees.depots.piecesPerso, 'lireToutes').mockRejectedValue(new Error('illisible'));
    await renderRouter('./app', { initialUrl: `/build/${id}/resultats` });
    expect(await screen.findByText(perso.erreur)).toBeTruthy();
    expect(lu()).not.toMatch(/\d|estimation/);
    lire.mockRestore();
    await appuyer(commun.reessayer);
    expect(await screen.findByText('9,7:1')).toBeTruthy();
  });
});

describe('prix', () => {
  it('aucun : dit, avec l’endroit où l’ajouter', async () => {
    await ouvrirResultats(await creer(FREESTYLE_6S));
    expect(lu()).toContain(`${cal.prix.titre}\n${commun.donnee_manquante}\n${cal.prix.manquant} ${cal.prix.aide}`);
  });

  it('un seul prix manquant : le total est annoncé incomplet', async () => {
    const id = await creer(FREESTYLE_6S);
    for (const ref of Object.values(sauf(FREESTYLE_6S, 'vtx'))) await corrigerPiece(donnees.depots, ref, { prix_centimes: 1000 });
    await ouvrirResultats(id);
    expect(lu()).toContain('Prix incomplet : 1 pièce sans prix\n140,00 €');
  });
});

describe('poussée saisie', () => {
  it('inconnue : la saisir ; total pendant la frappe, puis « d’après ta saisie »', async () => {
    const id = await creer(MOTEURS_2306);
    await ouvrirResultats(id);
    expect(screen.getByText(cal.poussee.manquante)).toBeTruthy();
    expect(lu()).not.toContain(cal.manquant.poussee);
    await appuyer(cal.poussee.bouton_saisir);
    expect(await screen.findByText('XING2 2306 1755KV, Hurricane MCK 51466-3, 6S')).toBeTruthy();
    absent(cal.poussee.retirer);
    await taper('1650');
    expect(lu()).toContain('Soit 6 600 g pour les 4 moteurs.');
    absent(cal.poussee.douteuse);
    expect((await lireBuild(id)).poussee_saisie_g).toBeNull();
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText('9,4:1')).toBeTruthy();
    expect(lu()).toContain(cal.qualite.saisie);
    absent(cal.niveau.orange);
    expect((await lireBuild(id)).poussee_saisie_g).toBe(1650);
  });

  it.each(['', '0', 'abc'])('« %s » : champ en erreur, rien d’enregistré', async (saisie) => {
    const id = await creer(MOTEURS_2306);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper(saisie);
    absent(perso.valeur.invalide);
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText(perso.valeur.invalide)).toBeTruthy();
    expect((await lireBuild(id)).poussee_saisie_g).toBeNull();
  });

  it('hors des limites d’enregistrement : son propre message', async () => {
    const id = await creer(MOTEURS_2306);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('99999999');
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText(perso.valeur.hors_limites)).toBeTruthy();
    expect((await lireBuild(id)).poussee_saisie_g).toBeNull();
  });

  it('tableau à 1 685 g : avertie au-delà du double, enregistrée quand même', async () => {
    const id = await creer(FREESTYLE_6S);
    await ouvrirOrigine(id);
    await appuyer(cal.poussee.lien_saisir);
    await taper('3370');
    absent(cal.poussee.douteuse);
    await taper('3371');
    expect(screen.getByText(cal.poussee.douteuse)).toBeTruthy();
    expect(screen.getByText(cal.niveau.orange)).toBeTruthy();
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByRole('header', { name: cal.lien.origine })).toBeTruthy();
    expect((await lireBuild(id)).poussee_saisie_g).toBe(3371);
  });

  it('échec : message, la saisie reste ; puis réussite', async () => {
    const id = await creer(MOTEURS_2306);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('1650');
    mettreEnPanne();
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText(commun.erreur_enregistrement)).toBeTruthy();
    expect(screen.getByLabelText(CHAMP).props.value).toBe('1650');
    mettreEnPanne(false);
    await appuyer(cal.poussee.utiliser);
    expect(await screen.findByText('9,4:1')).toBeTruthy();
  });

  it('hélice changée : à vérifier, le chiffre reste ; l’ancienne revient, l’avis part ; retirée, pas d’avis', async () => {
    const id = await creer(MOTEURS_2306);
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('1650');
    await appuyer(cal.poussee.utiliser);
    await bouton(cal.poussee.lien_changer);

    await poser(id, 'helice', AUTRE_HELICE);
    await rouvrir(id);
    const texte = lu();
    expect(texte).toMatch(/9,\d:1/);
    expect(texte).toContain(`${cal.niveau.orange}\n${cal.poussee.saisie_a_verifier}\nTa saisie : 1 650 g par moteur\nLa garder\nLa changer`);
    absent(cal.poussee.lien_changer);

    await poser(id, 'helice', HELICE);
    await rouvrir(id);
    absent(cal.poussee.saisie_a_verifier);

    await poser(id, 'helice', AUTRE_HELICE);
    await rouvrir(id);
    await appuyer(cal.poussee.garder);
    await waitFor(() => absent(cal.poussee.saisie_a_verifier));
    await rouvrir(id);
    absent(cal.poussee.saisie_a_verifier);
    expect((await lireBuild(id)).poussee_saisie_g).toBe(1650);

    const { id: ligne } = (await donnees.depots.builds.listerPieces(id)).find(({ role }) => role === 'helice')!;
    await donnees.depots.builds.retirerPiece(ligne);
    await rouvrir(id);
    absent(cal.poussee.saisie_a_verifier);
    expect(await bouton(cal.poussee.lien_changer)).toBeTruthy();
  });

  it('« Retirer ma valeur » revient au tableau', async () => {
    const id = await creer(FREESTYLE_6S);
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: 1000, poussee_saisie_pour: null });
    await ouvrirResultats(id);
    await appuyer(cal.poussee.changer);
    expect((await screen.findByLabelText(CHAMP)).props.value).toBe('1000');
    await appuyer(cal.poussee.retirer);
    expect(await screen.findByText('9,7:1')).toBeTruthy();
    expect(await lireBuild(id)).toMatchObject({ poussee_saisie_g: null, poussee_saisie_pour: null });
  });

  it('160 g : ne vole pas ; « Insuffisant », et le texte seul à la place du temps', async () => {
    const id = await creer(MOTEURS_2306);
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: 160, poussee_saisie_pour: null });
    await ouvrirResultats(id);
    const texte = lu();
    expect(texte).toContain(`0,91:1\n${cal.etiquette.insuffisant}`);
    expect(texte).toContain('La poussée maximale estimée (640 g) est inférieure au poids total avec batterie (701 g)');
    expect(texte).not.toMatch(/Il manque|Temps de vol\nDonnée manquante|Ne te fie pas/);
  });

  it.each([
    // 700,8 g au total : 4 × la poussée saisie.
    [174.9, '0,99', '(700 g) est inférieure au poids total avec batterie (701 g)', '1,0:1'],
    [175.15, '0,99', '(700,6 g) est inférieure au poids total avec batterie (700,8 g)', '(701 g)'],
    [170, '0,97', '(680 g) est inférieure au poids total avec batterie (701 g)', '1,0:1'],
  ])('%d g par moteur, juste sous le poids : « %s:1 » partout, et deux masses différentes', async (saisie, rapport, masses, faux) => {
    const id = await creer(MOTEURS_2306);
    await donnees.depots.builds.modifier(id, { poussee_saisie_g: saisie, poussee_saisie_pour: null });
    await ouvrirEcran(`/build/${id}`);
    expect(await screen.findByLabelText(`${cal.rapport.titre}, ${rapport}:1`)).toBeTruthy();
    await appuyer(textes.resultats);
    expect(await screen.findByLabelText(`Poussée sur poids : ${rapport} pour 1, ${cal.etiquette.insuffisant}, ${cal.qualite.saisie}`)).toBeTruthy();
    expect(lu()).toContain(`${rapport}:1\n${cal.etiquette.insuffisant}`);
    expect(lu()).toContain(masses);
    expect(lu()).not.toContain(faux);
    await appuyer(cal.lien.origine);
    expect(await screen.findByRole('header', { name: `${cal.rapport.titre} : ${rapport}:1` })).toBeTruthy();
  });

  it('moteur avec tableau : pas de saisie sans hélice, proposée si le tableau ne couvre pas l’hélice', async () => {
    const id = await creer(sauf(FREESTYLE_6S, 'helice'));
    await ouvrirResultats(id);
    absent(cal.poussee.bouton_saisir);
    const helice = await ajouterPiece(donnees.depots, {
      categorie: 'helice', nom: 'Grande', marque: null, poids_g: 8, prix_centimes: null, caracteristiques: { diametre_po: 7, pas_po: 4, pales: 3 },
    });
    await poser(id, 'helice', helice, 'perso');
    await rouvrir(id);
    expect(await bouton(cal.poussee.bouton_saisir)).toBeTruthy();
  });

  it('moteur sans tableau, seul : saisie proposée et retrouvée ; moteur retiré, elle reste et se retire', async () => {
    const id = await creer({ chassis: FREESTYLE_6S.chassis, moteur: SANS_TABLEAU }, { divers: 0 });
    await ouvrirResultats(id);
    await appuyer(cal.poussee.bouton_saisir);
    expect(await screen.findByText('XING2 2306 1755KV')).toBeTruthy();
    await taper('1650');
    await appuyer(cal.poussee.utiliser);
    await bouton(cal.poussee.lien_changer);
    const { id: ligne } = (await donnees.depots.builds.listerPieces(id)).find(({ role }) => role === 'moteur')!;
    await donnees.depots.builds.retirerPiece(ligne);
    await rouvrir(id);
    await appuyer(cal.poussee.lien_changer);
    expect((await screen.findByLabelText(CHAMP)).props.value).toBe('1650');
    await appuyer(cal.poussee.retirer);
    await screen.findByRole('header', { name: 'Essai' });
    absent(cal.poussee.lien_changer);
    expect((await lireBuild(id)).poussee_saisie_g).toBeNull();
  });

  it('adresse de la saisie sans moteur : ramène aux résultats', async () => {
    const id = await creer({ chassis: FREESTYLE_6S.chassis });
    await renderRouter('./app', { initialUrl: `/build/${id}/poussee` });
    expect(await screen.findByRole('header', { name: 'Essai' })).toBeTruthy();
  });

  it('retour du téléphone pendant l’enregistrement : on reste sur les résultats', async () => {
    const id = await creer(MOTEURS_2306);
    await ouvrirEcran(`/build/${id}`);
    await appuyer(textes.resultats);
    await appuyer(cal.poussee.bouton_saisir);
    await taper('1650');
    const cible = await bouton(cal.poussee.utiliser);
    await act(async () => {
      cible.props.onClick();
      router.back();
    });
    expect(await screen.findByText('9,4:1')).toBeTruthy();
    expect(screen.getByRole('button', { name: cal.nav.pieces })).toBeTruthy();
  });
});

describe('d’où viennent ces chiffres', () => {
  it('une section par résultat, avec sa valeur et les textes complets ; la sécurité y est répétée', async () => {
    await ouvrirOrigine(await creer(FREESTYLE_6S));
    const titres = screen.getAllByRole('header').map((e) => simple(e.children.join("")));
    expect(titres).toEqual([
      cal.lien.origine, 'Poussée / poids : 9,7:1', 'Temps de vol : 3 min 30 à 6 min', 'Poids total : 697,2 g', `Prix total : ${commun.donnee_manquante}`,
    ]);
    const texte = lu();
    expect(texte).toContain('Poussée maximale estimée (6 740 g) ÷ poids total avec batterie (697,2 g).\n4 × 1 685 g : poussée à plein gaz');
    expect(texte).toMatch(/courant moyen de 13,3 A[^\n]*\n1,66 A par moteur en vol stationnaire[^\n]*commence à 864 g[^\n]*\nNe te fie pas/);
    expect(texte).toContain(cal.prix.divers_non_comptes);
    await appuyer(commun.fermer);
    expect(await screen.findByRole('header', { name: 'Essai' })).toBeTruthy();
  });

  it.each(APPARENCES)('mode %s : la sécurité, en couleur « texte », sur les deux écrans', async (apparence) => {
    mockStockage.set(CLE_APPARENCE, apparence);
    const { texte } = JETONS[apparence].couleurs;
    await ouvrirResultats(await creer(FREESTYLE_6S));
    expect(styleDe(screen.getByText(SECURITE)).color).toBe(texte);
    await appuyer(cal.lien.origine);
    await screen.findByRole('header', { name: cal.lien.origine });
    expect(styleDe(screen.getByText(SECURITE)).color).toBe(texte);
  });

  it('hélice de 2 à 3 pouces : la note suit l’explication, la sécurité vient après', async () => {
    const helice = await ajouterPiece(donnees.depots, {
      categorie: 'helice', nom: 'Petite', marque: null, poids_g: 1, prix_centimes: null, caracteristiques: { diametre_po: 2.5, pas_po: 2, pales: 3 },
    });
    const id = await creer(sauf(MOTEURS_2306, 'helice'));
    await poser(id, 'helice', helice, 'perso');
    await ouvrirOrigine(id);
    const [explication, note, securite] = ['le tableau de poussée du moteur manque', cal.temps_vol.note_2_3_pouces, SECURITE].map((x) => lu().indexOf(simple(x)));
    expect(explication).toBeGreaterThan(0);
    expect(note).toBeGreaterThan(explication);
    expect(securite).toBeGreaterThan(note);
  });
});

it('version diffusée : les trois écrans restent cachés', async () => {
  simulerVersionDiffusee();
  const id = await creer(FREESTYLE_6S);
  for (const page of ['resultats', 'origine', 'poussee']) {
    const rendu = await renderRouter('./app', { initialUrl: `/build/${id}/${page}` });
    await act(async () => {});
    expect(screen.queryByText(/Poussée|9,7:1/)).toBeNull();
    await rendu.unmount();
  }
});

it.each([1, 2])('zones tactiles d’au moins 48 (police × %i)', async (fontScale) => {
  Dimensions.set({ window: { width: 320, height: 640, scale: 2, fontScale } });
  const id = await creer(MOTEURS_2306);
  await donnees.depots.builds.modifier(id, { poussee_saisie_g: 1650, poussee_saisie_pour: null });
  await ouvrirResultats(id);
  for (const element of [...screen.getAllByRole('button'), ...screen.getAllByRole('radio')]) {
    expect(Number(styleDe(element).minHeight ?? styleDe(element).height)).toBeGreaterThanOrEqual(48);
  }
});
