/** Hélice trop grande pour un moteur, sans essai (BUG-023) ou avec (BUG-039), whoop sans essai (071), et moteur du pilote sans taille, dans la vraie appli. */
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { chargerCatalogue } from '@/catalogue/chargeur';
import type { Role } from '@/donnees/types';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import fr from '@/i18n/fr.json';
import { chargerPieces, corrigerPiece, lireBuildPret, saisirPoussee } from '@/pieces';

import { enEspacesSimples } from '../jeux/textes';
import { nouvelleBase } from './donnees-appli';
import { ouvrirEcran, prechargerAppli } from './lancer-appli';

jest.mock('@/donnees/ouverture', () => jest.requireActual('./donnees-appli'));
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => undefined, removeItemSync: () => undefined },
}));

const { cal, build: textes } = fr;
const VYRO = 'moteur-iflight-vyro-2006-2500kv'; // 3,5 pouces, 44,44 A annoncés, aucun essai
const COMMUN: Partial<Record<Role, string>> = {
  helice: 'helice-gemfan-hurricane-mck-51466-3', fc: 'fc-speedybee-f405-v4-30x30', esc: 'esc-speedybee-bls-55a-30x30',
  batterie: 'batterie-cnhl-black-v2-4s-1500-130c',
};
const RISQUES = {
  esc: 'et demande peut-être plus de courant que le chiffre annoncé. Le moteur peut aussi trop chauffer.',
  decharge: 'et demande peut-être plus de courant que le chiffre annoncé. Ta batterie risque alors de trop chauffer.',
};
const CONSEIL = 'Choisis une hélice prévue pour ton moteur, ou cherche un essai de ce moteur avec la tienne.';

let donnees: Awaited<ReturnType<typeof nouvelleBase>>;
const texteDe = (noeud: unknown): string =>
  typeof noeud === 'string' ? noeud : Array.isArray(noeud) ? noeud.map(texteDe).join('') : texteDe((noeud as { children?: unknown })?.children ?? '');
const lu = () => screen.queryAllByText(/./).map((e) => enEspacesSimples(texteDe(e.children))).join('\n');
const compter = (texte: string) => lu().split(texte).length - 1;

async function creer(moteur: string, ref_type: 'catalogue' | 'perso' = 'catalogue') {
  const { id } = await donnees.depots.builds.creer({ nom: 'Essai', style_vol: 'freestyle' });
  for (const [role, ref_id] of Object.entries(COMMUN)) await donnees.depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: 1 });
  await donnees.depots.builds.poserPiece(id, { role: 'moteur', ref_type, ref_id: moteur, quantite: 4 });
  return id;
}
const moteurMaison = async (courant_max_a: number) =>
  (await donnees.depots.piecesPerso.creer({
    id_catalogue_origine: null, categorie: 'moteur', nom: 'Moteur maison', marque: null, poids_g: 30, prix_centimes: null,
    caracteristiques: { kv: 2400, courant_max_a, s_max: 6 },
  })).id;

prechargerAppli('/builds');
beforeEach(async () => {
  donnees = await nouvelleBase();
  Dimensions.set({ window: { width: 412, height: 915, scale: 2, fontScale: 1 } });
});

it('hélice trop grande : le risque se lit sans appui, le conseil et les chiffres au dépliage', async () => {
  await ouvrirEcran(`/build/${await creer(VYRO)}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(RISQUES.esc), compter(RISQUES.decharge), compter(CONSEIL), compter('44,44 A')]).toEqual([1, 1, 0, 0]);
  const lignes = screen.getAllByRole('button').filter((e) => /^Non vérifié, (ESC et moteurs|Courant de la batterie)/.test(enEspacesSimples(String(e.props.accessibilityLabel))));
  // Lecteur d'écran : le risque est annoncé avec la ligne repliée.
  expect(lignes.map((e) => [e.props.accessibilityState.expanded, enEspacesSimples(String(e.props.accessibilityLabel)).replace(/^.* : ton hélice est plus grande que celles prévues pour ton moteur, /, '')])).toEqual([
    [false, RISQUES.esc], [false, RISQUES.decharge],
  ]);
  for (const ligne of lignes) {
    await fireEvent.press(ligne);
  }
  expect([compter(CONSEIL), compter("L'ESC (55 A) convient au courant annoncé (44,44 A)"), compter('Elle annonce environ 195 A')]).toEqual([2, 1, 1]);
});

it('moteur du pilote : remarque sous les OK, sans appui et une seule fois ; en rouge, l’ancien texte, et la remarque au palier de la batterie (062)', async () => {
  const remarque = enEspacesSimples(cal.esc.source_fiche_sans_taille);
  const premier = await ouvrirEcran(`/build/${await creer(await moteurMaison(40), 'perso')}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(remarque), compter(cal.esc.source_fiche)]).toEqual([1, 0]);
  const lues = screen.getAllByLabelText(/taille d.hélice ce moteur est prévu/).map((e) => enEspacesSimples(String(e.props.accessibilityLabel)));
  expect(lues).toEqual([`Remarque : ESC et moteurs, Courant de la batterie. ${remarque}`]);
  await premier.unmount();
  await ouvrirEcran(`/build/${await creer(await moteurMaison(60), 'perso')}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(remarque), compter(cal.esc.source_fiche)]).toEqual([1, 1]);
});

it('pièce du catalogue corrigée par le pilote : elle garde sa taille, la règle s’applique', async () => {
  await corrigerPiece(donnees.depots, VYRO, { caracteristiques: { courant_max_a: 40 } });
  const id = await creer(VYRO);
  const pieces = await chargerPieces(donnees.depots, chargerCatalogue());
  expect(pieces.lire('catalogue', VYRO)!.piece).toMatchObject({ classes: ['3.5po'], caracteristiques: { courant_max_a: 40 } });
  const { build } = (await lireBuildPret(donnees.depots, id))!;
  expect(controlerCompatibilite(build).filter((r) => r.controle === 'esc' || r.controle === 'decharge').map((r) => r.message.cle)).toEqual([
    'cal.esc.non_verifie_helice_grande', 'cal.decharge.non_verifie_helice_grande',
  ]);
});

it('moteur avec essai (BUG-039) : une hélice corrigée par le pilote passe la limite, sa poussée saisie n’y change rien', async () => {
  const HQ3X3 = 'helice-hqprop-3x3x3';
  const id = await creer('moteur-t-motor-dyh1408-3988kv'); // 3 pouces au plus, essayé en 2,8 pouces au 4S
  await donnees.depots.builds.poserPiece(id, { role: 'helice', ref_type: 'catalogue', ref_id: HQ3X3, quantite: 4 });
  const cles = async () => {
    const { build } = (await lireBuildPret(donnees.depots, id))!;
    return controlerCompatibilite(build).filter((r) => r.controle === 'esc' || r.controle === 'decharge').map((r) => r.message.cle);
  };
  expect(await cles()).toEqual(['cal.esc.ok', 'cal.decharge.ok']);
  await corrigerPiece(donnees.depots, HQ3X3, { caracteristiques: { diametre_po: 3.2 } });
  const grande = ['cal.esc.non_verifie_helice_grande', 'cal.decharge.non_verifie_helice_grande'];
  expect(await cles()).toEqual(grande);
  await saisirPoussee(donnees.depots, id, 700);
  expect(await cles()).toEqual(grande);
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(RISQUES.esc), compter(RISQUES.decharge)]).toEqual([1, 1]);
});

it('whoop sans essai (071) : de 31 à 40 mm, plus de « ok » ; raison lue sans appui, chiffres et conseil au dépliage', async () => {
  const id = await creer('moteur-iflight-xing-nano-0803-22000kv'); // 65 et 75 mm, 5,81 A annoncés, aucun essai
  const poser = (role: Role, ref_id: string) => donnees.depots.builds.poserPiece(id, { role, ref_type: 'catalogue', ref_id, quantite: role === 'helice' ? 4 : 1 });
  await poser('batterie', 'batterie-betafpv-lava-ii-1s-480-95c');
  await poser('helice', 'helice-gemfan-1219-3');
  const [raison, conseil] = ['ton hélice demande peut-être plus de courant que celle qui a servi à mesurer ton moteur.', 'Cherche un essai de ce moteur avec ton hélice, ou prévois'];
  const lignes = () => screen.queryAllByRole('button').filter((e) => /^Non vérifié, (ESC et moteurs|Courant de la batterie)/.test(enEspacesSimples(String(e.props.accessibilityLabel))));

  const petite = await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(raison), lignes().length]).toEqual([0, 0]);
  await petite.unmount();

  await poser('helice', 'helice-gemfan-1635-3');
  await ouvrirEcran(`/build/${id}/resultats`);
  await screen.findByText(cal.alertes.titre);
  expect([compter(raison), compter(conseil), lignes().length]).toEqual([2, 0, 2]);
  for (const ligne of lignes()) {
    await fireEvent.press(ligne);
  }
  expect([
    compter("L'ESC (55 A) convient au courant annoncé (5,81 A)"), compter(`${conseil} un ESC avec plus de marge.`),
    compter('Ta batterie annonce environ 45,6 A, assez pour le courant annoncé des 4 moteurs (23,24 A)'), compter(`${conseil} une batterie avec plus de capacité ou un C plus élevé.`),
  ]).toEqual([1, 1, 1, 1]);
  // Le texte « hélice trop grande » serait faux : une 40 mm est prévue pour ce moteur.
  expect(compter('plus grande que celles prévues')).toBe(0);
});

it('comparaison : les deux contrôles comptent dans les non vérifiés', async () => {
  const [refuse, garde] = [await creer(VYRO), await creer(await moteurMaison(40), 'perso')];
  await renderRouter('./app', { initialUrl: `/build/${refuse}/comparer/${garde}` });
  await screen.findByRole('header', { name: textes['comparer.titre'] });
  const nonVerifies = [...lu().matchAll(/(\d+) non vérifiés?/g)].map((m) => Number(m[1]));
  // Mêmes pièces hors moteur : seuls l'ESC et la décharge les séparent.
  expect(nonVerifies).toHaveLength(2);
  expect(nonVerifies[0]! - nonVerifies[1]!).toBe(2);
});
