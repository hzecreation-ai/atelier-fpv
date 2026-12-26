/** Liste des manques montrée au pilote (ticket 031c) : maquettes 031 à 033 §5, et fiche 011. */
import type { Manque } from '@/sauvegarde/format';
import { resumerManques } from '@/sauvegarde/manques';

const ecartee = (table: Manque['table'], nom: string | null, id: string | null = 'x', champ = 'id'): Manque => ({ table, id, nom, champ, effet: 'ligne_ecartee' });
const vide = (table: Manque['table'], nom: string | null, champ: string, id: string | null = 'x'): Manque => ({ table, id, nom, champ, effet: 'champ_vide' });
const lignes = (manques: Manque[], gardees?: Set<string>) =>
  resumerManques(manques, gardees).map(({ cle, nom }) => `${cle.replace('sauvegarde.manque.', '')} ${nom}`);

it.each<[string, Manque]>([
  ['batterie B-07', ecartee('batteries', 'B-07', 'b', 'etat')],
  ['charge B-07', vide('batteries', 'B-07', 'chargee_depuis')],
  ['champ B-07', vide('batteries', 'B-07', 'marque')],
  ['historique_batterie B-07', ecartee('cycles', 'B-07')],
  ['historique_batterie B-07', ecartee('evenementsBatteries', 'B-07')],
  ['champ B-07', vide('cycles', 'B-07', 'duree_vol_s')],
  ['mesure_batterie B-07', ecartee('resistancesInternes', 'B-07')],
  ['lien_quad B-07', ecartee('batteriesQuads', 'B-07', 'b/q')],
  ['quad Hibou', ecartee('quads', 'Hibou')],
  ['photo Hibou', vide('quads', 'Hibou', 'photo')],
  ['photo Hibou', vide('quads', 'Hibou', 'photo_chemin')],
  ['champ Hibou', vide('quads', 'Hibou', 'poids_pese_g')],
  ['pieces_quad Hibou', ecartee('quadPieces', 'Hibou')],
  ['pieces_quad Hibou', ecartee('quadHistorique', 'Hibou')],
  // BUG-013 : copie abîmée, gardée vide.
  ['pieces_quad Hibou', vide('quadPieces', 'Hibou', 'instantane')],
  ['build Essai', ecartee('builds', 'Essai')],
  ['pieces_build Essai', ecartee('buildPieces', 'Essai')],
  ['piece XING', ecartee('piecesPerso', 'XING')],
  ['champ XING', vide('piecesPerso', 'XING', 'caracteristiques')],
  ['reglage null', ecartee('reglages', null, 'derniere_sauvegarde')],
  ['inconnu null', { table: null, id: null, nom: null, champ: '?', effet: 'champ_vide' }],
])('%s', (attendu, manque) => {
  expect(lignes([manque])).toEqual([attendu]);
});

it('une ligne par batterie, la première qui s’applique, quel que soit l’ordre', () => {
  const manques = [
    vide('batteries', 'B-07', 'marque', 'b'),
    ecartee('resistancesInternes', 'B-07', 'r'),
    vide('batteries', 'B-07', 'chargee_depuis', 'b'),
    ecartee('cycles', 'B-07', 'c1'),
    ecartee('cycles', 'B-07', 'c2'),
  ];
  expect(lignes(manques)).toEqual(['historique_batterie B-07']);
  expect(lignes(manques.reverse())).toEqual(['historique_batterie B-07']);
  expect(lignes([...manques, ecartee('batteries', 'B-07', 'b', 'etat')])).toEqual(['batterie B-07']);
});

it('batterie écartée dont une autre ligne est gardée : en double, pas perdue', () => {
  expect(lignes([ecartee('batteries', 'B-07', 'b')], new Set(['b']))).toEqual(['batterie_double B-07']);
  expect(lignes([ecartee('batteries', 'B-07', 'b')], new Set(['autre']))).toEqual(['batterie B-07']);
});

it('deux batteries du même numéro, ou sans numéro lisible : aucune n’est oubliée', () => {
  expect(lignes([ecartee('batteries', 'B-07', 'a'), ecartee('batteries', 'B-07', 'b'), ecartee('cycles', 'B-07')])).toEqual([
    'batterie B-07',
    'batterie B-07',
    'historique_batterie B-07',
  ]);
  expect(lignes([ecartee('batteries', null, null), ecartee('batteries', null, null), ecartee('cycles', null)])).toEqual([
    'batterie null',
    'batterie null',
    'historique_batterie null',
  ]);
});

it('un quad et une batterie du même nom ne sont pas confondus', () => {
  expect(lignes([vide('quads', 'A', 'photo'), ecartee('batteries', 'A')])).toEqual(['batterie A', 'photo A']);
});

it('ordre : batteries, quads, builds, pièces, autres champs, réglages ; entrée anonyme une seule fois', () => {
  const anonyme: Manque = { table: null, id: null, nom: null, champ: '?', effet: 'champ_vide' };
  expect(
    lignes([
      anonyme,
      ecartee('reglages', null, 'r'),
      vide('batteries', 'B-01', 'marque'),
      ecartee('piecesPerso', 'P'),
      anonyme,
      ecartee('builds', 'B'),
      ecartee('quads', 'Q'),
      ecartee('batteries', 'B-02'),
    ]),
  ).toEqual(['batterie B-02', 'quad Q', 'build B', 'piece P', 'champ B-01', 'reglage null', 'inconnu null']);
});
