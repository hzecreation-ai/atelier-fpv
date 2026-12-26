import type { BuildResolu } from '@/domaine/modele/build';
import type { BuildPret } from '@/pieces';

import { buildCompatible } from '../../../tests/jeux/compatibilite';
import { compterControles, estNonCalcule, preparerColonne, styleManque } from './comparaison';
import { preparerCompatibilite } from './compatibilite';

const pret = (build: BuildResolu) =>
  ({ build, lignes: build.lignes, introuvables: [], pousseeAVerifier: false }) as unknown as BuildPret;
const compter = (build: BuildResolu) => compterControles(preparerCompatibilite({ build, introuvables: [] }));

const ORANGE = { camera: { format: 'mini' } };
const DEUX_INCONNUS = { chassis: { entraxes_pile_mm: undefined }, esc: { courant_continu_a: undefined } };

describe('compatibilité : le plus grave, puis tous les non vérifiés', () => {
  it.each<[string, BuildResolu, [string, number][]]>([
    ['tout OK', buildCompatible(), [['ok', 8]]],
    ['1 à vérifier et 2 non vérifiés', buildCompatible({ ...ORANGE, ...DEUX_INCONNUS }), [['orange', 1], ['non_verifie', 2]]],
    ['2 non vérifiés, sans alerte', buildCompatible(DEUX_INCONNUS), [['non_verifie', 2]]],
    ['pièces à choisir : 5 en attente, jamais « 3 OK »', buildCompatible({ helice: null, batterie: null }), [['non_verifie', 5]]],
    ['rouge et orange : pas l’orange', buildCompatible({ ...ORANGE, chassis: { helice_max_po: 3 } }), [['rouge', 1]]],
  ])('%s', (_nom, build, attendu) => {
    expect(compter(build).map(({ niveau, nombre }) => [niveau, nombre])).toEqual(attendu);
  });
});

describe('style de vol imposé aux deux colonnes', () => {
  it('le build garde le sien', () => {
    const build: BuildResolu = { ...buildCompatible(), style_vol: 'calme' };
    const calme = preparerColonne('A', pret(build), 'calme').resultats;
    const course = preparerColonne('A', pret(build), 'course').resultats;
    expect(calme.temps.fourchette_min!.haute).toBeGreaterThan(course.temps.fourchette_min!.haute);
    expect(build.style_vol).toBe('calme');
    expect(styleManque(preparerColonne('A', pret(build), undefined).resultats)).toBe(true);
  });
});

it('« Non calculé » seulement si rien ne manque', () => {
  const deuxBatteries = buildCompatible();
  const colonne = (build: BuildResolu) => preparerColonne('A', pret(build), 'freestyle').resultats;
  expect(estNonCalcule(colonne(buildCompatible({ batterie: null })))).toBe(false);
  const lignes = deuxBatteries.lignes.map((ligne) => (ligne.role === 'batterie' ? { ...ligne, quantite: 2 } : ligne));
  expect(estNonCalcule(colonne({ ...deuxBatteries, lignes }))).toBe(true);
});
