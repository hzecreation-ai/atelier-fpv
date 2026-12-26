/** Bloc du temps de vol (016) : textes qui le remplacent, y compris ceux qu'un build du catalogue ne donne pas. */
import { render, screen } from '@testing-library/react-native';

import { tempsVol, type TempsVol } from '@/domaine/calcul/temps-vol';
import fr from '@/i18n/fr.json';
import { BlocTemps } from '@/ui/builds/BlocTemps';
import { ListeManques } from '@/ui/builds/Manques';
import { afficherTemps } from '@/ui/builds/resultats';
import { ThemeAtelier } from '@/ui/theme';

import { buildAvecPiece, buildComplet, moteur, tableau } from '../jeux/builds';
import { enEspacesSimples } from '../jeux/textes';

const { temps_vol, manquant, temps: libelles } = fr.cal;
const afficher = (temps: TempsVol) =>
  render(<BlocTemps affichage={afficherTemps(temps)} style="calme" onChangeStyle={() => {}} />, { wrapper: ThemeAtelier });
const auDela = { ...buildAvecPiece('chassis', { poids_g: 6290 }), poussee_saisie_g: 3000 };
const points = [[50, 600, 9], [75, 1200, 25], [100, 1650, NaN]].map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
const sansCourant = buildAvecPiece('moteur', moteur([{ ...tableau(5.1, 3.6, 3, 6, null), points }]));
const courantInconnu = { ...sansCourant, lignes: sansCourant.lignes.map((l) => (l.role === 'chassis' && l.piece ? { ...l, piece: { ...l.piece, poids_g: 4391 } } : l)) };

it.each<[string, TempsVol, RegExp]>([
  ['correction_invalide', tempsVol(buildComplet(), 'calme', 0), /la correction enregistrée/],
  ['non_calculable', tempsVol(buildAvecPiece('batterie', { caracteristiques: { s: 6, capacite_mah: 1e305 } }), 'calme'), /une des valeurs de ton build/],
  ['au_dela_tableau', tempsVol(auDela, 'calme'), /plus que la plus forte mesure/],
  ['ne_vole_pas', tempsVol(buildComplet({ poussee_saisie_g: 100 }), 'calme'), /ne pourrait pas décoller/],
])('%s : le texte seul, ni manque, ni temps, ni sécurité', async (_cas, temps, attendu) => {
  await afficher(temps);
  expect(screen.getAllByText(/./).map((e) => e.props.children)).toEqual([libelles.titre, expect.stringMatching(attendu)]);
  expect(screen.queryAllByRole('radio')).toEqual([]);
});

it.each([
  [799.6, 800, '799,6 g', '800 g'],
  [799.96, 800, '799,96 g', '800 g'],
  [700, 800, '700 g', '800 g'],
])('poussée %d g, poids %d g : les deux masses se distinguent', async (poussee_g, poids_g, poussee, poids) => {
  const { lignes } = buildAvecPiece('chassis', { poids_g: poids_g - 410 });
  await afficher(tempsVol(buildComplet({ lignes, poussee_saisie_g: poussee_g / 4 }), 'calme'));
  const texte = String(screen.getByText(/ne pourrait pas décoller/).props.children).replace(/\s/g, ' ');
  expect(texte).toContain(`estimée (${poussee}) est inférieure au poids total avec batterie (${poids})`);
});

it('courant_inconnu : le texte, puis la donnée citée, sans « Donnée manquante »', async () => {
  await afficher(tempsVol(courantInconnu, 'calme'));
  expect(screen.getByText(/ne donne plus le courant/)).toBeTruthy();
  expect(screen.getByText(`moteurs « Moteur 2207 » : ${manquant.courant_a}`)).toBeTruthy();
  expect(screen.queryByText(fr.commun.donnee_manquante)).toBeNull();
});

it('un temps affiché : la sécurité dessous', async () => {
  await afficher(tempsVol(buildComplet(), 'calme'));
  expect(enEspacesSimples(String(screen.getAllByText(/./).at(-1)!.props.children))).toBe(temps_vol.securite);
});

it('nom de pièce avec des nombres : il peut passer à la ligne', async () => {
  await render(<ListeManques manques={[{ role: 'moteur', nom: 'XING2 2306 1755KV', donnee: 'poids_g' }]} />, { wrapper: ThemeAtelier });
  expect(screen.getByText(/XING2/).props.children).toContain('XING2 2306 1755KV');
});
