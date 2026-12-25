/**
 * Hélices de vol 3D (ticket 048) : une hélice ne se compare qu'à un essai de même profil. Sans essai 3D,
 * la poussée est manquante, le temps vient du repli et les contrôles 4 et 8 ne disent jamais « ok ».
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantMaxMoteur } from '@/domaine/calcul/courant-max';
import { courantPrudent } from '@/domaine/calcul/courant-prudent';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';

import { tableau } from '../jeux/builds';
import { avecBatteries, buildCompatible } from '../jeux/compatibilite';

const VOL_3D = { profil_3d: true } as const;
const CLASSIQUE = tableau(5.1, 3.6, 3, 6, 1650);
const ESSAI_3D = { ...CLASSIQUE, helice: { ...CLASSIQUE.helice, ...VOL_3D } };
const LARGES = { esc: { courant_continu_a: 1000 }, batterie: { c: 5000 } };

const poussee = (helice: object, essais: object[], reste = {}) => {
  const { qualite, valeur, explication } = pousseeMaxDuBuild({ ...buildCompatible({ helice, moteur: { poussee: essais } }), ...reste });
  return [qualite, valeur, explication.cle];
};
const controler = (build: BuildResolu) =>
  controlerCompatibilite(build).filter(({ controle }) => controle === 'esc' || controle === 'decharge');
const avis = (build: BuildResolu) => controler(build).map(({ niveau, message }) => [niveau, message.cle]);
const REFUS_3D = ['non_verifie', 'cal.helice.non_comparable_3d'];

describe('poussée', () => {
  it.each<[string, object, object[], unknown[]]>([
    ['classique, essai classique', {}, [CLASSIQUE], ['exacte', 6600, 'cal.poussee.exacte']],
    ['3D, essai classique de mêmes dimensions', VOL_3D, [CLASSIQUE], ['manquante', undefined, 'cal.poussee.manquante_3d']],
    ['3D, essai classique proche', { ...VOL_3D, pas_po: 3.5 }, [CLASSIQUE], ['manquante', undefined, 'cal.poussee.manquante_3d']],
    ['3D, essai 3D', VOL_3D, [ESSAI_3D], ['exacte', 6600, 'cal.poussee.exacte']],
    ['3D, essai 3D proche', { ...VOL_3D, pas_po: 3.5 }, [ESSAI_3D], ['approchee', 6600, 'cal.poussee.approchee']],
    ['classique, essai 3D seul', {}, [ESSAI_3D], ['manquante', undefined, 'cal.poussee.manquante']],
    ['3D, trop différente de tous les essais', { ...VOL_3D, diametre_po: 3.5 }, [CLASSIQUE], ['manquante', undefined, 'cal.poussee.manquante']],
    ['3D, autre nombre de pales', { ...VOL_3D, pales: 2 }, [CLASSIQUE], ['manquante', undefined, 'cal.poussee.manquante']],
    ['3D, essai en 4S seulement', VOL_3D, [{ ...CLASSIQUE, s: 4 }], ['manquante', undefined, 'cal.poussee.manquante']],
    ['3D, moteur sans essai', VOL_3D, [], ['manquante', undefined, 'cal.poussee.manquante']],
  ])('%s', (_cas, helice, essais, attendu) => {
    expect(poussee(helice, essais)).toEqual(attendu);
  });

  it('chacune prend l’essai de son profil, même moins proche', () => {
    const essais = [CLASSIQUE, { ...tableau(5.1, 3.5, 3, 6, 1100), helice: { diametre_po: 5.1, pas_po: 3.5, pales: 3, ...VOL_3D } }];
    expect(poussee({}, essais)).toEqual(['exacte', 6600, 'cal.poussee.exacte']);
    expect(poussee(VOL_3D, essais)).toEqual(['approchee', 4400, 'cal.poussee.approchee']);
  });

  it('poussée saisie : gardée, et le rapport est calculé', () => {
    const build = { ...buildCompatible({ helice: VOL_3D }), poussee_saisie_g: 1200 };
    expect(pousseeMaxDuBuild(build)).toMatchObject({ qualite: 'saisie', valeur: 4800 });
    expect(rapportPousseePoids(build).valeur).toBeGreaterThan(0);
    expect(rapportPousseePoids(buildCompatible({ helice: VOL_3D })).qualite).toBe('manquante');
  });

  it('le texte ne reçoit que les dimensions, pas le profil', () => {
    const { parametres } = pousseeMaxDuBuild(buildCompatible({ helice: VOL_3D, moteur: { poussee: [ESSAI_3D] } })).explication;
    expect(Object.keys(parametres).sort()).toEqual(['diametre_po', 'nombre', 'pales', 'pas_po', 'poussee_g', 's']);
  });
});

it('temps de vol : celui du repli, « très approximative »', () => {
  const temps = tempsVol(buildCompatible({ helice: VOL_3D }), 'freestyle');
  const repli = tempsVol(buildCompatible({ moteur: { poussee: [] } }), 'freestyle');
  expect(temps).toMatchObject({ qualite: 'tres_approximative', explication: { cle: 'cal.temps_vol.repli' } });
  expect([temps.valeur, temps.fourchette_min]).toEqual([repli.valeur, repli.fourchette_min]);
});

describe('contrôles 4 et 8', () => {
  it.each<[string, object, object[]]>([
    ['essai classique', VOL_3D, [CLASSIQUE]],
    ['moteur sans aucun essai', VOL_3D, []],
    ['pas inconnu : le remplir ne suffirait pas', { ...VOL_3D, pas_po: undefined }, [CLASSIQUE]],
    ['pales inconnues, sans essai', { ...VOL_3D, pales: undefined }, []],
  ])('ESC et batterie très larges, %s : non vérifié', (_cas, helice, essais) => {
    const build = buildCompatible({ helice, moteur: { poussee: essais }, ...LARGES });
    expect(avis(build)).toEqual([REFUS_3D, REFUS_3D]);
    expect(controler(build).flatMap(({ manquants }) => manquants)).toEqual([]);
  });

  it('témoin : les mêmes builds avec une hélice classique sont « ok »', () => {
    for (const essais of [[CLASSIQUE], []]) {
      expect(avis(buildCompatible({ moteur: { poussee: essais }, ...LARGES })).map(([niveau]) => niveau)).toEqual(['ok', 'ok']);
    }
  });

  it('ESC et batterie trop faibles : les alertes restent', () => {
    const build = buildCompatible({ helice: VOL_3D, esc: { courant_continu_a: 30 }, batterie: { c: 60 } });
    expect(controler(build).map(({ niveau }) => niveau).sort()).toEqual(['orange', 'rouge']);
  });

  it('essai 3D exact, ESC et batterie assez larges : « ok »', () => {
    const build = buildCompatible({ helice: VOL_3D, moteur: { poussee: [ESSAI_3D] } });
    expect(avis(build).map(([niveau]) => niveau)).toEqual(['ok', 'ok']);
    expect(courantMaxMoteur(build)?.source).toBe('tableau');
  });

  it('un essai d’un autre profil relève la fiche, sans donner de « ok »', () => {
    const moteur = { courant_max_a: 30, poussee: [CLASSIQUE] }; // 40 A mesurés
    const build = buildCompatible({ helice: VOL_3D, moteur, ...LARGES });
    expect(courantMaxMoteur(build)).toMatchObject({ courant_a: 40, source: 'fiche' });
    expect(avis(build)).toEqual([REFUS_3D, REFUS_3D]);
  });

  it('hélice classique, essais seulement 3D : courant prudent d’un moteur sans essai', () => {
    for (const pales of [3, 4]) {
      const prudent = (essais: object[]) => courantPrudent(buildCompatible({ helice: { pales }, moteur: { poussee: essais } }), 45);
      expect(prudent([ESSAI_3D])).toEqual(prudent([]));
    }
    // Pas inconnu : sans essai, seules les pales comptent.
    expect(courantPrudent(buildCompatible({ helice: { pas_po: undefined }, moteur: { poussee: [ESSAI_3D] } }), 45).dimensionsManquantes).toEqual([]);
  });

  it('hélice classique : un essai 3D en 6S ne valide pas une fiche essayée seulement en 4S', () => {
    const petite = { ...tableau(4, 3, 3, 4, 900) };
    const avisAvec = (essais: object[]) => avis(buildCompatible({ moteur: { poussee: essais }, ...LARGES })).map(([niveau]) => niveau);
    expect(avisAvec([petite])).toEqual(['non_verifie', 'non_verifie']);
    expect(avisAvec([petite, ESSAI_3D])).toEqual(['non_verifie', 'non_verifie']);
    // Essais seulement 3D, même à moins de S : comme un moteur sans essai.
    expect(avisAvec([{ ...ESSAI_3D, s: 4 }])).toEqual(avisAvec([]));
  });

  it('les refus déjà prévus passent avant', () => {
    const sans = (modifs: object) => avis(buildCompatible({ helice: VOL_3D, ...LARGES, ...modifs }))[0][1];
    expect(sans({ batterie: { ...LARGES.batterie, s: undefined } })).toBe('cal.esc.non_verifie_s');
    expect(sans({ helice: null })).toBe('cal.helice.a_choisir');
    expect(sans({ moteur: { poussee: [{ ...ESSAI_3D, s: 4 }] } })).toBe('cal.esc.non_verifie');
    expect(avis(avecBatteries(2, { helice: VOL_3D, ...LARGES }))[0][1]).toBe('cal.batteries.non_verifie');
  });
});

/** Deux profils échangés donnent le même calcul : rien ne dépend du profil, seulement de l'égalité des deux. */
it('200 moteurs tirés au hasard : sans essai 3D, ni poussée ni « ok » ; avec les mêmes essais en 3D, le résultat classique', () => {
  let graine = 49; // impaire : le tirage ne s'éteint pas
  const tirer = <T,>(valeurs: readonly T[]): T => valeurs[((graine = Math.imul(graine, 48271) >>> 0) >>> 8) % valeurs.length]!;
  let ok = 0;
  for (let i = 0; i < 200; i++) {
    const essais = Array.from({ length: tirer([0, 1, 2, 3]) }, () =>
      tableau(tirer([4.9, 5, 5.1]), tirer([3.2, 3.6, 4.5]), tirer([2, 3, 4]), tirer([4, 6, 8]), tirer([900, 1650])),
    );
    const en3d = essais.map((e) => ({ ...e, helice: { ...e.helice, ...VOL_3D } }));
    const helice = { diametre_po: tirer([5, 5.1, undefined]), pas_po: tirer([3.6, 4.5, undefined]), pales: tirer([2, 3, undefined]) };
    const moteur = { courant_max_a: tirer([20, 45, undefined]), s_max: tirer([6, 8, undefined]) };
    const build = (profil: object, poussee: object[]) => buildCompatible({ helice: { ...helice, ...profil }, moteur: { ...moteur, poussee }, ...LARGES });
    const sansEssai = build(VOL_3D, essais);
    expect(pousseeMaxDuBuild(sansEssai).valeur).toBeUndefined();
    expect(avis(sansEssai).map(([niveau]) => niveau)).not.toContain('ok');
    if (essais.length === 0) continue;
    const [avec3d, classique] = [build(VOL_3D, en3d), build({}, essais)];
    expect(pousseeMaxDuBuild(avec3d).valeur).toBe(pousseeMaxDuBuild(classique).valeur);
    expect(courantMaxMoteur(avec3d)).toEqual(courantMaxMoteur(classique));
    const [a, b] = [avis(avec3d), avis(classique)].map((l) => l.filter(([niveau]) => niveau === 'ok').length);
    // Aucun essai 3D au S du build : la fiche seule suffit à une hélice classique, jamais à une hélice 3D.
    expect(a).toBeLessThanOrEqual(b!);
    ok += a!;
  }
  expect(ok).toBeGreaterThan(20); // le tirage passe bien par des « ok » permis
});

it('châssis, KV et tensions : rien ne change', () => {
  const autres = (helice: object) =>
    controlerCompatibilite(buildCompatible({ helice })).filter(({ controle }) => controle !== 'esc' && controle !== 'decharge');
  expect(autres(VOL_3D)).toEqual(autres({}));
});

describe('catalogue', () => {
  const pieces = chargerCatalogue().pieces;

  // Valeurs lues sur les pages sources (fiche du ticket), pas dans les données.
  it.each([
    ['helice-gemfan-353d', '3.5po', 2.4, 3.5, 2.5],
    ['helice-gemfan-493d', '5po', 4.4, 4.9, 3.2],
    ['helice-gemfan-513d-3', '5po', 4.4, 5.1, 3.5],
    ['helice-hqprop-3d-5x3-5x3', '5po', 4.77, 5, 3.5],
  ])('%s', (id, classe, poids_g, diametre_po, pas_po) => {
    const piece = chargerCatalogue().pieceParId(id);
    expect(piece).toMatchObject({ classes: [classe], poids_g, source: { verifie_le: '2026-12-25' } });
    expect(piece?.caracteristiques).toEqual({ diametre_po, pas_po, pales: 3, profil_3d: true });
    expect(piece?.source.reserves).toBeUndefined();
  });

  it('la D90S-5 reste classique, la 513D-3 dit d’où vient son profil', () => {
    expect(chargerCatalogue().pieceParId('helice-gemfan-d90s-5')?.caracteristiques).not.toHaveProperty('profil_3d');
    expect(chargerCatalogue().pieceParId('helice-gemfan-513d-3')?.source.remarque).toContain('Vol 3D d\'après le nom, non écrit sur la page.');
  });

  it('avec chaque moteur du catalogue : poussée jamais tirée d’un essai classique, jamais « ok » en courant', () => {
    const helices = pieces.filter((p) => p.categorie === 'helice' && p.caracteristiques.profil_3d);
    const moteurs = pieces.filter((p) => p.categorie === 'moteur' && !p.caracteristiques.poussee?.some((e) => e.helice.profil_3d));
    expect(helices.length).toBeGreaterThanOrEqual(4);
    const cles = new Set<string>();
    for (const helice of helices) {
      for (const moteur of moteurs) {
        for (const s of [4, 6]) {
          const build = buildCompatible({ esc: LARGES.esc, batterie: { ...LARGES.batterie, s } });
          const lignes = build.lignes.map((l) =>
            l.role === 'moteur' ? { ...l, piece: moteur } : l.role === 'helice' ? { ...l, piece: helice } : l,
          );
          const essai = { ...build, lignes } as BuildResolu;
          const { valeur, explication } = pousseeMaxDuBuild(essai);
          expect(valeur).toBeUndefined();
          cles.add(explication.cle);
          expect(avis(essai).map(([niveau]) => niveau)).not.toContain('ok');
        }
      }
    }
    expect([...cles].sort()).toEqual(['cal.poussee.manquante', 'cal.poussee.manquante_3d']);
  });
});
