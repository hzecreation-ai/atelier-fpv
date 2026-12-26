/**
 * Revue + QA du ticket 038 : chaque champ d'un build remplacé par du JSON abîmé, puis règle « jamais ok »
 * des contrôles 4 et 8 vérifiée sur des essais dont il manque des données (tirages, graine fixe).
 */
import { courantStationnaire } from '@/domaine/calcul/courant';
import { courantMaxMoteur } from '@/domaine/calcul/courant-max';
import { poidsTotal } from '@/domaine/calcul/poids';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { prixTotal } from '@/domaine/calcul/prix';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { controlerEsc } from '@/domaine/compatibilite/electrique';
import type { BuildResolu } from '@/domaine/modele/build';
import { i18n } from '@/i18n';
import { traduireMessage } from '@/i18n/messages';

import { buildAvecPiece, moteur } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';
import { enEspacesSimples } from '../jeux/textes';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const CAMERA_DU_VTX = { roles_integres: ['camera'], format: 'micro' };
const AIO = { roles_integres: ['esc'], courant_continu_a: 60 };
const BUILDS = {
  pieces: buildCompatible(),
  // Carte tout-en-un, unité caméra + VTX, poussée saisie.
  integres: { ...buildCompatible({ esc: null, camera: null, fc: AIO, vtx: CAMERA_DU_VTX }), poussee_saisie_g: 1700 },
};

/** Tous les chemins d'un objet : ['lignes', '0', 'piece', 'nom']… */
const chemins = (valeur: unknown, debut: string[] = []): string[][] =>
  typeof valeur === 'object' && valeur !== null
    ? Object.entries(valeur).flatMap(([cle, v]) => [[...debut, cle], ...chemins(v, [...debut, cle])])
    : [];

function remplacer(objet: unknown, [cle, ...suite]: string[], valeur: unknown): unknown {
  const copie = (Array.isArray(objet) ? [...(objet as unknown[])] : { ...(objet as object) }) as Record<string, unknown>;
  copie[cle] = suite.length === 0 ? valeur : remplacer(copie[cle], suite, valeur);
  return copie;
}

const JSON_ABIMES: readonly unknown[] = [undefined, null, 0, -3, Number.NaN, Number.POSITIVE_INFINITY, true, '', '5', [], {}, [null], [[1, 2]]];

describe.each(Object.entries(BUILDS))('build « %s », chaque champ abîmé un par un', (_nom, build) => {
  // La liste `lignes` et ses éléments : point ouvert 3, testé plus bas.
  it.each(chemins(build).filter(([racine, , champ]) => racine !== 'lignes' || champ !== undefined).map((c) => [c.join('.'), c] as const))('%s', (_chemin, chemin) => {
    for (const valeur of JSON_ABIMES) {
      const abime = remplacer(build, chemin, valeur) as BuildResolu;
      const { avecBatterie, sansBatterie } = poidsTotal(abime);
      const temps = tempsVol(abime, 'freestyle');
      const estimations = [avecBatterie, sansBatterie, prixTotal(abime), pousseeMaxDuBuild(abime), rapportPousseePoids(abime), courantStationnaire(abime), temps];
      const nombres = [...estimations.map((e) => e.valeur), courantMaxMoteur(abime)?.courant_a, temps.fourchette_min?.basse, temps.fourchette_min?.haute];
      expect(nombres.filter((n) => n !== undefined && !(Number.isFinite(n) && n >= 0))).toEqual([]);
      const controles = controlerCompatibilite(abime);
      expect(controles).toHaveLength(8);
      const textes = [
        ...estimations.map((e) => String(i18n.t(e.explication.cle as never, e.explication.parametres as never))),
        ...controles.flatMap((c) => [c.message, ...c.complements]).map((m) => traduireMessage(i18n.t, m)),
      ];
      expect(textes.filter((t) => /\{\{|undefined|NaN|\[object|∞|^cal\./.test(t))).toEqual([]);
    }
  });
});

it('contrôle 4 : un « ok » a le S de la batterie, et 20 % de marge sur tout essai qui pourrait le contredire', () => {
  let graine = 38;
  const hasard = () => {
    graine = (graine + 0x6d2b79f5) | 0;
    let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const un = <T>(...choix: T[]): T => choix[Math.floor(hasard() * choix.length)];
  const helice = () => ({ diametre_po: un(5.1, 5.1, 5.1, 3.5, undefined), pas_po: un(3.6, 3.6, 3.6, 4, undefined), pales: un(3, 3, 3, 2, undefined) });
  const DIMENSIONS = ['diametre_po', 'pas_po', 'pales'] as const;
  let ok = 0;
  let incertains = 0;
  for (let i = 0; i < 20000; i++) {
    const [s, voulue] = [un(undefined, 4, 6, 6), un(helice(), helice(), null)];
    const essais = Array.from({ length: un(0, 1, 2, 3) }, () => ({ s: un(undefined, 4, 6, 6, 8), helice: helice(), points: [{ gaz_pct: un(90, 100), poussee_g: 900, courant_a: un(20, 30, 45, 70) }] }));
    const esc_a = un(30, 45, 60, 90);
    // Contrôle 4 seul, sans les 7 autres dont le résultat était jeté (BUG-010).
    const resultat = controlerEsc(buildCompatible({
      helice: voulue, batterie: un(true, true, true, false) || s !== undefined ? { s } : null, esc: { courant_continu_a: esc_a },
      moteur: { s_max: un(undefined, 4, 6, 8), courant_max_a: un(undefined, 25, 45, 60), poussee: essais },
    }));
    // Peut contredire : au plus le S du build ou S inconnu, et aucune dimension connue des deux côtés ne diffère.
    const genants = essais.filter((e) => (e.s ?? 0) <= (s ?? 0) && DIMENSIONS.every((d) => !voulue?.[d] || !e.helice[d] || voulue[d] === e.helice[d]));
    if (resultat.niveau === 'ok') {
      ok++;
      if (s === undefined) expect(s).toBeDefined();
      for (const { points } of genants) {
        if (points[0].courant_a * 1.2 > esc_a + 1e-9) expect(points[0].courant_a * 1.2).toBeLessThanOrEqual(esc_a);
      }
    } else if (resultat.niveau === 'non_verifie') {
      incertains++;
    }
  }
  expect(Math.min(ok, incertains)).toBeGreaterThan(1000);
});

it('les 4 textes du PO sont repris mot pour mot de la fiche', () => {
  const fiche = readFileSync(`${process.cwd()}/docs/tickets/038-robustesse-moteur.md`, 'utf8');
  const textes = [...fiche.matchAll(/^`(cal\.\w+\.\w+)` : « (.*) »\r?$/gm)].map(([, cle, texte]) => [cle, texte]);
  expect(textes.map(([cle]) => cle)).toEqual(['cal.temps_vol.au_dela_tableau', 'cal.temps_vol.non_calculable', 'cal.esc.non_verifie_s', 'cal.temps_vol.courant_inconnu']);
  for (const [cle, texte] of textes) {
    expect([cle, enEspacesSimples(String(i18n.getResource('fr', 'translation', cle)))]).toEqual([cle, texte]);
  }
});

/** Défauts B1, I1 et I2 de la revue, corrigés ensuite. */
describe('défauts de la revue', () => {
  const sansPiece = (build: BuildResolu, role: string) => ({
    ...build, lignes: build.lignes.map((l) => (l.role === role ? { ...l, piece: null } : l)),
  }) as unknown as BuildResolu;
  const niveaux = (build: BuildResolu, ...controles: string[]) =>
    controlerCompatibilite(build).filter((r) => controles.includes(r.controle)).map((r) => [r.controle, r.niveau]);

  it('B1 : ESC posé à part mais illisible, FC avec ESC intégré : contrôles 3, 4 et 5 non vérifiés', () => {
    expect(niveaux(sansPiece(buildCompatible({ fc: AIO }), 'esc'), 'entraxe_pile', 'esc', 'elements')).toEqual([
      ['entraxe_pile', 'non_verifie'], ['esc', 'non_verifie'], ['elements', 'non_verifie'],
    ]);
  });

  it('B1 : caméra posée à part mais illisible, VTX avec caméra intégrée : contrôle 7 non vérifié', () => {
    expect(niveaux(sansPiece(buildCompatible({ vtx: CAMERA_DU_VTX }), 'camera'), 'camera')).toEqual([['camera', 'non_verifie']]);
  });

  it('I2 : une ligne `null` ne fait pas planter, et le poids n’est pas donné comme complet', () => {
    const build = buildCompatible();
    const abime = { ...build, lignes: [...build.lignes, null] } as unknown as BuildResolu;
    expect(controlerCompatibilite(abime)).toHaveLength(8);
    expect(poidsTotal(abime).avecBatterie.qualite).toBe('manquante');
    expect(prixTotal(abime).incomplet).toBe(true);
    expect(tempsVol(abime, 'freestyle').qualite).toBe('manquante');
  });

  // 4 800 g : 0,312 min par le tableau ; 4 810 g : 0,576 min par le repli. Même sans poussée saisie.
  it('I1 : courant illisible à plein gaz, le temps ne remonte pas avec le poids', () => {
    const points = [[50, 600, 9], [75, 1200, 25], [100, 1650, Number.NaN]].map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
    const temps = (poids_g: number) => {
      const build = buildAvecPiece('chassis', { poids_g: poids_g - 410 });
      const piece = moteur([{ helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 }, s: 6, points }]);
      return tempsVol({ ...build, lignes: build.lignes.map((l) => (l.role === 'moteur' ? { ...l, piece } : l)) }, 'freestyle').valeur;
    };
    expect(temps(4800)).toBeCloseTo(0.312, 3);
    expect(temps(4810) ?? 0).toBeLessThanOrEqual(0.312);
  });
});
