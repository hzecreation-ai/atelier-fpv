/**
 * BUG-003 (ticket 038) : une structure abîmée vaut une donnée absente. Aucune exception, et le même
 * résultat que si la donnée n'était pas là, dans tous les calculs et les 8 contrôles.
 */
import { courantStationnaire } from '@/domaine/calcul/courant';
import { courantMaxMoteur } from '@/domaine/calcul/courant-max';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { CategoriePiece } from '@/domaine/modele/piece';

import { tableau } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';

const ROLES: readonly CategoriePiece[] = ['chassis', 'moteur', 'helice', 'esc', 'fc', 'batterie', 'camera', 'vtx', 'recepteur'];
/** Tout ce que du JSON valide peut mettre à la place d'un objet ou d'une liste. */
const ABIMES: readonly unknown[] = [undefined, null, 0, 7, true, '', 'abc', [], [null], [[]]];
const montrer = (v: unknown) => (v === undefined ? 'undefined' : JSON.stringify(v));

const CONTROLES_ET_COURANT = (build: BuildResolu) => ({ courantMax: courantMaxMoteur(build), controles: controlerCompatibilite(build) });
const TOUT = (build: BuildResolu) => ({
  poids: poidsTotal(build), prix: prixTotal(build), poussee: pousseeMaxDuBuild(build), rapport: rapportPousseePoids(build),
  courant: courantStationnaire(build), temps: tempsVol(build, 'freestyle'), ...CONTROLES_ET_COURANT(build),
});

function avecPiece(role: CategoriePiece, piece: (origine: object) => unknown): BuildResolu {
  const build = buildCompatible();
  return { ...build, lignes: build.lignes.map((l) => (l.role === role ? ({ ...l, piece: piece((l as { piece: object }).piece) } as LigneBuild) : l)) };
}

describe.each(ROLES)('pièce « %s »', (role) => {
  it.each(ABIMES.map((v) => [montrer(v), v]))('caracteristiques = %s : comme des caractéristiques vides', (_nom, v) => {
    expect(TOUT(avecPiece(role, (p) => ({ ...p, caracteristiques: v })))).toEqual(TOUT(avecPiece(role, (p) => ({ ...p, caracteristiques: {} }))));
  });

  it.each(ABIMES.map((v) => [montrer(v), v]))('pièce = %s : contrôlée comme absente, poids manquant et prix incomplet', (_nom, v) => {
    const abime = avecPiece(role, () => v);
    const sans = { ...abime, lignes: abime.lignes.filter((l) => l.role !== role) };
    expect(CONTROLES_ET_COURANT(abime)).toEqual(CONTROLES_ET_COURANT(sans));
    const { poids, prix, temps } = TOUT(abime);
    expect(poids.avecBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role, donnee: 'piece' }] });
    expect(prix).toMatchObject({ incomplet: true, manquants: [{ role, donnee: 'piece' }] });
    expect(temps).toMatchObject({ qualite: 'manquante', manquants: [{ role, donnee: 'piece' }] });
  });
});

describe('tableaux de poussée', () => {
  const avecPoussee = (poussee: unknown) => buildCompatible({ moteur: { poussee } });
  const bon = tableau(5.1, 3.6, 3, 6, 1650);
  const LISTES = [...ABIMES, {}].filter((v) => !Array.isArray(v));

  it.each(LISTES.map((v) => [montrer(v), v]))('poussee, tableau ou points = %s : comme sans tableau', (_nom, v) => {
    const sans = TOUT(avecPoussee(undefined));
    expect(TOUT(avecPoussee(v))).toEqual(sans);
    expect(TOUT(avecPoussee([v]))).toEqual(sans);
    expect(TOUT(avecPoussee([{ ...bon, points: v }]))).toEqual(sans);
    expect(TOUT(avecPoussee([{ ...bon, points: [v] }]))).toEqual(sans);
  });

  it.each(LISTES.map((v) => [montrer(v), v]))('un élément = %s n’empêche pas de lire les autres', (_nom, v) => {
    const intact = TOUT(avecPoussee([bon]));
    expect(TOUT(avecPoussee([v, bon]))).toEqual(intact);
    // La mesure abîmée est ignorée ; le temps de vol devient « approchee » (ticket 003).
    const mesure = TOUT(avecPoussee([{ ...bon, points: [v, ...bon.points] }]));
    expect(mesure.poussee).toEqual(intact.poussee);
    expect(mesure.controles).toEqual(intact.controles);
    expect(mesure.temps).toMatchObject({ qualite: 'approchee', valeur: intact.temps.valeur });
  });

  it('hélice de l’essai illisible : ni poussée ni temps de vol par ce tableau', () => {
    for (const helice of ABIMES) {
      const { poussee, temps } = TOUT(avecPoussee([{ ...bon, helice }]));
      expect(poussee.valeur).toBeUndefined();
      expect(temps.qualite).toBe('tres_approximative');
    }
  });
});

it('carte tout-en-un illisible : les rôles qu’elle intégrait ne sont plus assurés', () => {
  const lignes = buildCompatible().lignes.filter((l) => l.role !== 'esc').map((l) => (l.role === 'fc' ? { ...l, piece: null } : l));
  const { poids, controles } = TOUT({ ...buildCompatible(), lignes: lignes as unknown as LigneBuild[] });
  expect(poids.avecBatterie.manquants).toEqual([{ role: 'esc', donnee: 'piece' }, { role: 'fc', donnee: 'piece' }]);
  expect(controles.filter((c) => ['esc', 'elements', 'entraxe_pile'].includes(c.controle)).map((c) => c.niveau)).toEqual(['non_verifie', 'non_verifie', 'non_verifie']);
});
