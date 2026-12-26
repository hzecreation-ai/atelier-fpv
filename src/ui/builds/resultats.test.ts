import type { BuildResolu } from '@/domaine/modele/build';
import type { TempsVol } from '@/domaine/calcul/temps-vol';
import { i18n } from '@/i18n';
import type { BuildPret } from '@/pieces';

import { buildAvecPiece, buildComplet, buildSans, moteur } from '../../../tests/jeux/builds';
import { afficherTemps, arrondirDuree, calculerResultats, texteFourchette, texteManque, texteRapport } from './resultats';

const { t } = i18n;
const simple = (texte: string) => texte.replace(/\s/g, ' ');
const pret = (build: BuildResolu, suite: Partial<BuildPret> = {}): BuildPret => ({
  build,
  lignes: build.lignes.map((ligne) => ({ ligne })) as unknown as BuildPret['lignes'],
  introuvables: [],
  pousseeAVerifier: false,
  ...suite,
});
const citer = (p: BuildPret) => calculerResultats(p).manques.map((m) => simple(texteManque(t, m)));
const temps = (basse: number, haute: number): TempsVol => ({
  valeur: (basse + haute) / 2, qualite: 'approchee', manquants: [], fourchette_min: { basse, haute },
  explication: { cle: 'cal.temps_vol.tableau', parametres: {} },
});
const ecrire = (basse: number, haute: number) => {
  const affichage = afficherTemps(temps(basse, haute));
  return affichage.cas === 'fourchette' ? simple(texteFourchette(t, affichage)) : affichage.cas;
};

describe('temps affiché', () => {
  it.each([
    [3.52, 6.11, '3 min 30 à 6 min'],
    [1.98, 5.93, '1 min 50 à 5 min 50'],
    [3.5, 3.5, '3 min 30'],
    [3.499999, 6, '3 min 30 à 6 min'],
    [0.99, 0.99, '59 s'],
    [0.5, 1, '30 s à 1 min'],
    [2.01, 2.15, '2 min'],
    [75, 1200, '75 min à 1 200 min'],
  ])('%d à %d min : « %s »', (basse, haute, attendu) => expect(ecrire(basse, haute)).toBe(attendu));

  it('ne dépasse jamais le calcul, au bruit près, et perd moins de 10 secondes', () => {
    for (let i = 1; i <= 20_000; i++) {
      const minutes = i / 997;
      const secondes = arrondirDuree(minutes);
      expect(secondes).toBeLessThanOrEqual(minutes * 60 + 1e-3);
      expect(minutes * 60 - secondes).toBeLessThan(minutes < 1 ? 1 : 10);
    }
  });

  it('jamais « 0 s » : la valeur absurde est dite', () => {
    expect(afficherTemps(temps(0.01, 0.02))).toMatchObject({ cas: 'texte', explication: { cle: 'cal.temps_vol.non_calculable' } });
  });

  it('ce qui est déjà cité avec le rapport n’est pas répété', () => {
    const manquants = [{ role: 'helice', donnee: 'pas_po' }, { role: 'moteur', donnee: 'courant_a' }] as const;
    expect(afficherTemps({ ...temps(3, 4), manquants }, [manquants[0]])).toMatchObject({ manques: [manquants[1]] });
  });
});

describe('rapport affiché', () => {
  it.each([
    [1.96, '1,96'],
    [8.04, '8,04'],
    [9.67, '9,7'],
    [2, '2,0'],
    [8, '8,0'],
    [1.996, '1,996'],
    [2.96, '2,96'],
    [0.004, '0,004'],
    [37.67, '37,7'],
    [0.5, '0,50'],
    [0.57, '0,57'],
    [0.94, '0,94'],
    [0.949, '0,95'],
    [0.95, '0,95'],
    [0.97, '0,97'],
    [0.996, '0,99'],
    [0.9999, '0,99'],
    [0.9999999, '0,99'],
    [1, '1,0'],
    [1.04, '1,0'],
  ])('%d : « %s »', (valeur, attendu) => expect(texteRapport(valeur)).toBe(attendu));
});

describe('ce qui manque', () => {
  it('une pièce non choisie n’est citée que pour elle-même', () => {
    expect(citer(pret(buildSans('helice', 'batterie')))).toEqual(['hélices : pièce non choisie', 'batterie : pièce non choisie']);
  });

  it('une pièce introuvable n’est pas dite « non choisie », et rien n’est annoncé complet', () => {
    const { lignes } = buildComplet();
    const build = buildComplet({ lignes: lignes.map((l) => (l.role === 'camera' ? { ...l, piece: undefined } : l)) });
    const introuvable = pret(build, { introuvables: ['camera'] });
    expect(citer(introuvable)).toEqual(['caméra : pièce introuvable']);
    const { poids, prix, piecesAChoisir } = calculerResultats(introuvable);
    expect(poids.avecBatterie.valeur).toBeUndefined();
    expect(prix.incomplet).toBe(true);
    expect(piecesAChoisir).toBe(true);
  });

  it('donnée absente d’une pièce choisie : la pièce est nommée', () => {
    expect(citer(pret(buildAvecPiece('moteur', { poids_g: undefined })))).toEqual(['moteurs « Moteur 2207 » : poids']);
  });
});

describe('poussée à saisir', () => {
  const de = (build: BuildResolu) => {
    const { saisiePossible, saisieUtile } = calculerResultats(pret(build));
    return { saisiePossible, saisieUtile };
  };
  const sansTableau = buildAvecPiece('moteur', moteur([]));
  const garder = (build: BuildResolu, ...roles: string[]) => ({ ...build, lignes: build.lignes.filter((l) => roles.includes(l.role)) });

  it('sans moteur : rien à saisir, mais une valeur déjà là reste modifiable', () => {
    expect(de(garder(sansTableau, 'chassis'))).toEqual({ saisiePossible: false, saisieUtile: false });
    expect(de({ ...garder(sansTableau, 'chassis'), poussee_saisie_g: 1650 })).toEqual({ saisiePossible: true, saisieUtile: false });
  });

  it('moteur sans tableau : utile, même sans hélice ni batterie ; avec un tableau, on attend les pièces', () => {
    expect(de(garder(sansTableau, 'moteur')).saisieUtile).toBe(true);
    expect(de(garder(buildComplet(), 'moteur'))).toEqual({ saisiePossible: true, saisieUtile: false });
    expect(de(buildAvecPiece('helice', { caracteristiques: { diametre_po: 7, pas_po: 4, pales: 3 } })).saisieUtile).toBe(true);
  });
});
