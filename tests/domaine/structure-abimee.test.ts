/**
 * BUG-003 (ticket 038) : une structure abîmée vaut une donnée absente. Aucune exception, et le même
 * résultat que si la donnée n'était pas là, dans tous les calculs et les 8 contrôles. Une exception
 * (PO, BUG-007) : un essai du moteur illisible interdit un « ok » fondé sur la fiche,
 * et le palier de la décharge qui en demande autant (ticket 062).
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

import { i18n } from '@/i18n';
import { traduireMessage } from '@/i18n/messages';

import { tableau } from '../jeux/builds';
import { buildCompatible } from '../jeux/compatibilite';
import { enEspacesSimples } from '../jeux/textes';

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
  // 8 A à 600 g : assez favorable pour que le haut du tableau reste au-dessus du repli (ticket 040).
  const bon = { ...tableau(5.1, 3.6, 3, 6, 1650), points: [{ gaz_pct: 50, poussee_g: 600, courant_a: 8 }, { gaz_pct: 100, poussee_g: 1650, courant_a: 40 }] };
  const LISTES = [...ABIMES, {}].filter((v) => !Array.isArray(v));

  it.each(LISTES.map((v) => [montrer(v), v]))('poussee, tableau ou points = %s : comme sans tableau, « ok » de l’ESC et palier de la décharge en moins', (_nom, v) => {
    const sans = TOUT(avecPoussee(undefined));
    const saufEsc = ({ controles, courantMax, ...calculs }: typeof sans) =>
      ({ ...calculs, courant_a: courantMax?.courant_a, source: courantMax?.source, controles: controles.filter((c) => c.controle !== 'esc' && c.controle !== 'decharge') });
    const esc = ({ controles }: typeof sans) => controles.find((c) => c.controle === 'esc');
    const decharge = ({ controles }: typeof sans) => controles.find((c) => c.controle === 'decharge')?.message.cle;
    expect(esc(sans)).toMatchObject({ niveau: 'ok' });
    expect(decharge(sans)).toBe('cal.decharge.proche'); // 169 A pour 180 A
    if (v === undefined || v === null) {
      expect(TOUT(avecPoussee(v))).toEqual(sans); // aucun essai : rien d'illisible
    }
    for (const poussee of [...(v === undefined || v === null ? [] : [v]), [v], [{ ...bon, points: v }], [{ ...bon, points: [v] }]]) {
      const abime = TOUT(avecPoussee(poussee));
      expect(saufEsc(abime)).toEqual(saufEsc(sans));
      expect(decharge(abime)).toBe('cal.decharge.insuffisante');
      expect(esc(abime)).toMatchObject({ niveau: 'non_verifie', message: { cle: 'cal.esc.non_verifie' }, manquants: [{ role: 'moteur', donnee: 'courant_max_a' }] });
    }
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

describe('lignes du build', () => {
  const intact = buildCompatible();
  const avecLignes = (lignes: unknown) => ({ ...intact, lignes }) as BuildResolu;

  it.each([null, 7, 'abc', [], {}, { role: null }, { role: 'toString', quantite: 1, piece: { poids_g: 5 } }].map((v) => [montrer(v), v]))(
    'ligne = %s : contrôles inchangés, poids manquant, prix incomplet, aucun temps', (_nom, v) => {
      const abime = TOUT(avecLignes([...intact.lignes, v]));
      expect(abime.controles).toEqual(TOUT(intact).controles);
      expect(abime.poids.avecBatterie).toMatchObject({ qualite: 'manquante', manquants: [{ role: 'divers', donnee: 'poids_g' }] });
      expect(abime.poids.sansBatterie.valeur).toBeUndefined();
      expect(abime.prix).toMatchObject({ incomplet: true, valeur: TOUT(intact).prix.valeur, manquants: [{ role: 'divers', donnee: 'prix_centimes' }] });
      expect(abime.rapport.valeur).toBeUndefined();
      expect(abime.temps).toMatchObject({ qualite: 'manquante', manquants: [{ donnee: 'poids_g' }] });
    },
  );

  it.each(ABIMES.filter((v) => !Array.isArray(v)).map((v) => [montrer(v), v]))('lignes = %s : aucun « ok », aucun chiffre', (_nom, v) => {
    const { controles, poids, prix } = TOUT(avecLignes(v));
    expect(controles.map((c) => c.niveau)).toEqual(Array(8).fill('non_verifie'));
    expect([poids.avecBatterie.valeur, prix.valeur, prix.incomplet]).toEqual([undefined, undefined, true]);
  });
});

it.each([undefined, null, 7, {}, [], '', ' '])('nom de pièce « %s » : le rôle à la place dans les messages', (nom) => {
  const build = buildCompatible({ esc: { s_max: 4, entraxe_mm: [20, 20] }, vtx: { entraxe_mm: [9, 9] }, fc: { s_min: undefined, s_max: undefined, tension_min_v: 7, tension_max_v: 26 } });
  const abime = { ...build, lignes: build.lignes.map((l) => (l.role === 'divers' ? l : { ...l, piece: { ...l.piece, nom } })) } as unknown as BuildResolu;
  const textes = controlerCompatibilite(abime).flatMap((r) => [r.message, ...r.complements]).map((m) => enEspacesSimples(traduireMessage(i18n.t, m))).join('\n');
  expect(textes).toContain('« ESC »');
  expect(textes).toContain('« VTX »');
  expect(textes).toContain('« FC »');
  expect(textes).not.toMatch(/«\s*»|\{\{|\[object|undefined/);
});

/** Générateur à graine fixe (mulberry32). */
function hasard(graine: number): () => number {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

it('6 000 builds au hasard : rendre une pièce illisible ne donne jamais un « ok » de plus, ni un chiffre de plus', () => {
  const suivant = hasard(38);
  const un = <T>(...choix: T[]): T => choix[Math.floor(suivant() * choix.length)];
  const integres = (...roles: string[]) => un(undefined, roles.filter(() => suivant() < 0.6));
  const vus = { rouge: 0, orange: 0, non_verifie: 0, ok: 0 };
  let okApres = 0;
  for (let i = 0; i < 6000; i++) {
    const absente = (caracteristiques: object) => (suivant() < 0.2 ? null : caracteristiques);
    const base = buildCompatible({
      chassis: { helice_max_po: un(5.1, 5.1, 5, 3.5, undefined), helice_conseillee_po: un(5, undefined), entraxes_pile_mm: un([[20, 20], [30.5, 30.5]], [[20, 20]]), formats_camera: un(['micro'], ['nano'], ['micro', 'mini']) },
      moteur: { kv: un(1950, 2200, 3000), s_max: un(4, 6, 6, undefined), courant_max_a: un(45, 30, 70, undefined), poussee: un(undefined, [tableau(5.1, 3.6, 3, 6, 1650)], [tableau(5.1, 4, 3, 6, 1650)], [tableau(5.1, 3.6, 3, 4, 1650)]) },
      helice: { diametre_po: un(5.1, 5.1, 5.2, 3.5) },
      esc: absente({ courant_continu_a: un(60, 50, 30), s_max: un(4, 6), entraxe_mm: un([30.5, 30.5], [20, 20]) }),
      fc: absente({ roles_integres: integres('esc', 'vtx', 'recepteur'), courant_continu_a: un(60, 30), s_max: un(4, 6), entraxe_mm: un([30.5, 30.5], [20, 20]) }),
      camera: absente({ format: un('micro', 'mini', 'nano') }),
      vtx: absente({ roles_integres: integres('camera'), format: un('micro', 'mini'), s_max: un(4, 6) }),
      batterie: { s: un(4, 6, 6), capacite_mah: un(1300, 850), c: un(130, 60) },
    });
    const seconde = suivant() < 0.1 ? base.lignes.filter((l) => l.role === 'batterie') : [];
    const build = { ...base, lignes: [...base.lignes, ...seconde], poussee_saisie_g: un(undefined, undefined, 1700) };
    const niveauxAvant = new Map(controlerCompatibilite(build).map((r) => [r.controle, r.niveau]));
    niveauxAvant.forEach((niveau) => vus[niveau]++);

    const cible = un(...build.lignes.filter((l) => l.role !== 'divers'));
    const valeur = un<unknown>(undefined, null, 7, 'abc', []);
    const abimer = (ligne: LigneBuild, piece: unknown) => ({ ...build, lignes: build.lignes.map((l) => (l === ligne ? ({ ...l, piece } as LigneBuild) : l)) });
    const sansPiece = abimer(cible, valeur);
    const sansCaracteristiques = abimer(cible, { ...(cible as { piece: object }).piece, caracteristiques: valeur });
    for (const abime of [sansPiece, sansCaracteristiques]) {
      for (const { controle, niveau } of controlerCompatibilite(abime)) {
        okApres += niveau === 'ok' ? 1 : 0;
        if (niveau === 'ok' && niveauxAvant.get(controle) !== 'ok') {
          throw new Error(`« ok » de trop, tirage ${i}, ${controle}, ${cible.role} : ${JSON.stringify(build)}`);
        }
      }
    }
    // Seulement les calculs comparés : les contrôles viennent d'être faits (BUG-010).
    const chiffres = [poidsTotal(sansPiece).avecBatterie.valeur, rapportPousseePoids(sansPiece).valeur, tempsVol(sansPiece, 'freestyle').valeur];
    if (chiffres.some((c) => c !== undefined) || !prixTotal(sansPiece).incomplet) expect([...chiffres, prixTotal(sansPiece).incomplet]).toEqual([undefined, undefined, undefined, true]);
    const poussee = pousseeMaxDuBuild(sansPiece).valeur;
    if (poussee !== undefined) expect(poussee).toBe(pousseeMaxDuBuild(build).valeur);
    // Build intact, parfois à deux batteries : pas d'exception non plus (vu par aucun autre test du domaine).
    poidsTotal(build);
    prixTotal(build);
  }
  // Le tirage doit atteindre tous les niveaux, sinon il ne prouve rien.
  expect(Math.min(...Object.values(vus), okApres)).toBeGreaterThan(1000);
});
