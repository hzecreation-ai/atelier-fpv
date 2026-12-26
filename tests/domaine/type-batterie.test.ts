/**
 * @jest-environment node
 *
 * Type de batterie dans les calculs (ticket 041-14b) : exemples du PO, et tout le catalogue inchangé sans type.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { controlerDecharge, controlerElements } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import { TENSIONS_ELEMENT_V } from '@/domaine/parametres';
import { i18n } from '@/i18n';
import fr from '@/i18n/fr.json';

import { buildComplet, helice, moteur, tableau } from '../jeux/builds';
import { avecBatteries, buildCompatible } from '../jeux/compatibilite';
import { quadTaille } from '../jeux/tailles-actuelles';
import { enEspacesSimples } from '../jeux/textes';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

const NOTE_POUSSEE = { cle: 'cal.poussee.note_li_ion', parametres: {} };
const NOTE_TEMPS = { cle: 'cal.temps_vol.note_li_ion', parametres: {} };
const NOTE_2_3 = { cle: 'cal.temps_vol.note_2_3_pouces', parametres: {} };
/** Absent, ou inconnu de l'appli : traités pareil. */
const SANS_TYPE: readonly unknown[] = [undefined, null, '', 'nimh', 'Li-ion', 'LIPO', 'constructor', 3, ['li_ion'], {}];

const avecPiece = (build: BuildResolu, role: string, modifs: object): BuildResolu => ({
  ...build,
  lignes: build.lignes.map((l) =>
    l.role === role && l.role !== 'divers' ? ({ ...l, piece: { ...l.piece, ...modifs } } as LigneBuild) : l,
  ),
});
/** Le même build, dont la batterie a ce type. */
const avecChimie = (build: BuildResolu, chimie: unknown): BuildResolu => {
  const ligne = build.lignes.find((l) => l.role === 'batterie');
  return avecPiece(build, 'batterie', { caracteristiques: { ...(ligne && 'piece' in ligne && ligne.piece?.caracteristiques), chimie } });
};
const tout = (build: BuildResolu) => ({
  poussee: pousseeMaxDuBuild(build), rapport: rapportPousseePoids(build), temps: tempsVol(build, 'freestyle'), controles: controlerCompatibilite(build),
});

describe('contrôle 5 : plage annoncée en volts, 6S', () => {
  const vtx = (tension_min_v: number, tension_max_v: number, chimie?: unknown) => {
    const build = buildCompatible({ vtx: { s_min: undefined, s_max: undefined, tension_min_v, tension_max_v } });
    const { niveau, message, complements = [] } = controlerElements(avecChimie(build, chimie));
    return [niveau, message.cle, complements.map((c) => c.cle)];
  };
  const OK = ['ok', 'cal.elements.ok', []];

  it('20 à 27 V : « ok » en lipo (21 V en fin de vol), « limite » en Li-ion (18 V)', () => {
    expect(vtx(20, 27, 'lipo')).toEqual(OK);
    expect(vtx(20, 27)).toEqual(OK);
    expect(vtx(20, 27, 'li_ion')).toEqual(['orange', 'cal.elements.limite', ['cal.elements.vtx_regule']]);
  });

  it('18 à 27 V : « ok » pour les deux, 18,01 V ne suffit plus à la Li-ion', () => {
    expect(vtx(18, 27, 'lipo')).toEqual(OK);
    expect(vtx(18, 27, 'li_ion')).toEqual(OK);
    expect(vtx(18.01, 27, 'li_ion')[0]).toBe('orange');
  });

  it('tension nominale, côté minimum : 21,6 V en Li-ion, 22,2 V sinon', () => {
    expect(vtx(22, 27, 'lipo')[1]).toBe('cal.elements.limite');
    expect(vtx(22, 27, 'li_ion')[1]).toBe('cal.elements.vtx_pas_assez');
  });

  it('18 à 26 V : remarque LiHV pour une LiHV ou un type absent seulement', () => {
    for (const chimie of ['lihv', ...SANS_TYPE]) {
      expect(vtx(18, 26, chimie)).toEqual(['ok', 'cal.elements.ok', ['cal.elements.lihv']]);
    }
    expect(vtx(18, 26, 'lipo')).toEqual(OK);
    expect(vtx(18, 26, 'li_ion')).toEqual(OK);
  });

  describe.each(['esc', 'fc', 'vtx', 'moteur'] as const)('%s, plage en volts seulement', (role) => {
    const niveau = (tension_min_v: number, tension_max_v: number, chimie?: unknown, s = 6) => {
      const build = buildCompatible({ batterie: { s }, [role]: { s_min: undefined, s_max: undefined, tension_min_v, tension_max_v } });
      const large = ['esc', 'fc', 'vtx', 'moteur'].filter((r) => r !== role);
      const lignes = build.lignes.map((l) =>
        large.includes(l.role) && l.role !== 'divers'
          ? { ...l, piece: { ...l.piece, caracteristiques: { ...l.piece?.caracteristiques, s_min: 1, s_max: 14 } } }
          : l,
      ) as LigneBuild[];
      return controlerElements(avecChimie({ ...build, lignes }, chimie)).niveau;
    };

    it('près du minimum : une Li-ion descend à 18 V, une lipo à 21 V', () => {
      expect([niveau(18, 27, 'li_ion'), niveau(18.1, 27, 'li_ion'), niveau(21, 27, 'li_ion')]).toEqual(['ok', 'orange', 'orange']);
      expect([niveau(21, 27, 'lipo'), niveau(21.1, 27, 'lipo'), niveau(21, 27)]).toEqual(['ok', 'orange', 'ok']);
    });

    it('près du maximum : pleine à 25,2 V, comme une lipo', () => {
      expect([niveau(6, 25.2, 'li_ion'), niveau(6, 25.1, 'li_ion')]).toEqual(['ok', 'orange']);
    });

    // Revue du 041-14b, remarque I1 : un VTX séparé reste orange, les autres sont rouges.
    it('trop de tension : même niveau qu’une lipo, car pleine à la même tension', () => {
      for (const [s, max] of [[7, 25.2], [6, 22], [3, 11]]) {
        expect([s, max, niveau(6, max, 'li_ion', s)]).toEqual([s, max, role === 'vtx' ? 'orange' : 'rouge']);
        expect([s, max, niveau(6, max, 'li_ion', s)]).toEqual([s, max, niveau(6, max, 'lipo', s)]);
      }
      for (let max = 15; max <= 30; max += 0.1) {
        expect([max, niveau(6, max, 'li_ion')]).toEqual([max, niveau(6, max, 'lipo')]);
      }
      expect([niveau(6, 24, 'li_ion'), niveau(6, 24, 'lipo')]).toEqual(['orange', 'orange']);
    });
  });

  it('jamais un « ok » que le type absent ne donne pas', () => {
    for (let min = 10; min <= 30; min += 0.5) {
      for (let max = min; max <= 32; max += 0.5) {
        const sans = vtx(min, max)[0];
        for (const chimie of ['lipo', 'lihv', 'li_ion']) {
          expect([min, max, chimie, vtx(min, max, chimie)[0] === 'ok' && sans !== 'ok']).toEqual([min, max, chimie, false]);
        }
      }
    }
  });
});

describe('contrôle 8 : 4 500 mAh à 10C, 4 moteurs de 35 A', () => {
  const build = (chimie?: string) =>
    avecChimie(buildCompatible({ batterie: { capacite_mah: 4500, c: 10 }, moteur: { courant_max_a: 35, poussee: undefined } }), chimie);

  it('orange, avec le texte de la Li-ion ; texte actuel pour les autres', () => {
    expect(controlerDecharge(build('li_ion'))).toMatchObject({
      niveau: 'orange', message: { cle: 'cal.decharge.insuffisante_li_ion', parametres: { batterie_a: 45, moteurs_a: 140, capacite_mah: 4500, c: 10, nombre: 4 } },
    });
    for (const chimie of [undefined, 'lipo', 'lihv']) {
      expect(controlerDecharge(build(chimie))).toMatchObject({ niveau: 'orange', message: { cle: 'cal.decharge.insuffisante', parametres: { batterie_a: 45 } } });
    }
  });

  it('batterie suffisante, ou plusieurs batteries : comme sans type', () => {
    for (const b of [buildCompatible(), avecBatteries(2), avecBatteries(2, { batterie: { c: 10 } })]) {
      expect(controlerDecharge(avecChimie(b, 'li_ion'))).toEqual(controlerDecharge(b));
    }
  });
});

describe('poussée', () => {
  const EXACTE = buildComplet();
  const PROCHE = avecPiece(EXACTE, 'moteur', moteur([tableau(5, 4.1, 3, 6, 1500)]));

  it.each([
    ['hélice du tableau', EXACTE, 'cal.poussee.exacte'],
    ['hélice proche', PROCHE, 'cal.poussee.approchee'],
  ])('%s, Li-ion : même chiffre et même texte, « approchée », avec la note', (_cas, build, cle) => {
    const sans = pousseeMaxDuBuild(build);
    const { notes, ...liIon } = pousseeMaxDuBuild(avecChimie(build, 'li_ion'));
    expect(sans).not.toHaveProperty('notes');
    expect(liIon).toEqual({ ...sans, qualite: 'approchee' });
    expect(liIon.explication.cle).toBe(cle);
    expect(notes).toEqual([NOTE_POUSSEE]);
  });

  it('poussée/poids : même rapport et même étiquette, « approchée »', () => {
    const sans = rapportPousseePoids(EXACTE);
    expect(sans.qualite).toBe('exacte');
    expect(rapportPousseePoids(avecChimie(EXACTE, 'li_ion'))).toEqual({ ...sans, qualite: 'approchee' });
  });

  it('saisie ou manquante : rien ne change', () => {
    for (const build of [{ ...EXACTE, poussee_saisie_g: 1500 }, avecPiece(EXACTE, 'moteur', moteur([]))]) {
      expect(pousseeMaxDuBuild(avecChimie(build, 'li_ion'))).toEqual(pousseeMaxDuBuild(build));
    }
  });
});

describe('temps de vol', () => {
  it('repli, 7 pouces, 6S 8 000 mAh, 1 200 g, vol calme : 23,04 min en Li-ion, 23,68 sans type', () => {
    const base = buildComplet({
      lignes: [
        { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'C', poids_g: 1000, caracteristiques: { } } },
        { role: 'moteur', quantite: 4, piece: { ...moteur(), poids_g: 20 } },
        { role: 'helice', quantite: 4, piece: { ...helice(7, 4, 3), poids_g: 5 } },
        { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'F', poids_g: 50, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } } },
        { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'B', poids_g: 50, caracteristiques: { s: 6, capacite_mah: 8000 } } },
      ],
    });
    const liIon = tempsVol(avecChimie(base, 'li_ion'), 'calme');
    expect(liIon).toMatchObject({ qualite: 'tres_approximative', explication: { cle: 'cal.temps_vol.repli' } });
    expect(liIon).not.toHaveProperty('notes');
    expect([liIon.valeur, liIon.fourchette_min?.basse, liIon.fourchette_min?.haute].map((n) => n?.toFixed(2))).toEqual(['23.04', '11.52', '34.56']);
    for (const chimie of [...SANS_TYPE, 'lipo', 'lihv']) {
      expect(tempsVol(avecChimie(base, chimie), 'calme').valeur?.toFixed(2)).toBe('23.68');
    }
  });

  it('tableau : mêmes minutes, au mieux « approchée », avec la note', () => {
    const build = quadTaille(5, 6, 6);
    const sans = tempsVol(build, 'freestyle');
    expect(sans).toMatchObject({ qualite: 'exacte', explication: { cle: 'cal.temps_vol.tableau' } });
    expect(tempsVol(avecChimie(build, 'li_ion'), 'freestyle')).toEqual({ ...sans, qualite: 'approchee', notes: [NOTE_TEMPS] });
  });

  it('tableau incertain : reste « très approximative », avec la note ; le haut suit le repli à 3,6 V', () => {
    const build = quadTaille(5, 6, 1.5);
    const sans = tempsVol(build, 'freestyle');
    const liIon = tempsVol(avecChimie(build, 'li_ion'), 'freestyle');
    expect([sans, liIon].map((t) => [t.qualite, t.explication.cle])).toEqual(Array(2).fill(['tres_approximative', 'cal.temps_vol.tableau_incertain']));
    expect(liIon.notes).toEqual([NOTE_TEMPS]);
    expect([liIon.valeur, liIon.fourchette_min?.basse]).toEqual([sans.valeur, sans.fourchette_min?.basse]);
    expect(liIon.fourchette_min!.haute / sans.fourchette_min!.haute).toBeCloseTo(3.6 / 3.7, 6);
  });

  it('2 à 3 pouces : les deux notes avec un tableau, celle de la taille seule au repli', () => {
    const temps = (g_par_w?: number) => tempsVol(avecChimie(quadTaille(2.5, 4, g_par_w), 'li_ion'), 'freestyle');
    expect(temps(3)).toMatchObject({ qualite: 'tres_approximative', notes: [NOTE_2_3, NOTE_TEMPS] });
    expect(temps().notes).toEqual([NOTE_2_3]);
  });

  it('whoop, ou aucun temps calculé : aucune note', () => {
    expect(tempsVol(avecChimie(quadTaille(1.2, 1, 3), 'li_ion'), 'freestyle')).not.toHaveProperty('notes');
    expect(tempsVol(avecChimie(buildComplet({ poussee_saisie_g: 100 }), 'li_ion'), 'calme')).not.toHaveProperty('notes');
  });
});

describe('catalogue entier', () => {
  // Sans le type écrit au catalogue : c'est la référence des comparaisons ci-dessous.
  const pieces = chargerCatalogue().pieces.map((p) =>
    p.categorie === 'batterie' ? { ...p, caracteristiques: { ...p.caracteristiques, chimie: undefined } } : p,
  );
  const de = (categorie: string) => pieces.filter((p) => p.categorie === categorie);
  const batteries = [...new Map(de('batterie').map((b) => [(b.caracteristiques as { s?: number }).s, b])).values()];
  const base = buildCompatible();
  const sansRemarqueLihv = (r: ReturnType<typeof tout>) => ({
    ...r, controles: r.controles.map((c) => ({ ...c, complements: c.complements.filter((m) => m.cle !== 'cal.elements.lihv') })),
  });
  // Chaque pièce, avec une batterie de chaque S ; chaque batterie ; et chaque moteur avec l'hélice de chacun de ses essais.
  const builds = [
    ...['moteur', 'helice', 'esc', 'fc', 'vtx', 'camera', 'chassis'].flatMap((role) =>
      de(role).flatMap((piece) => batteries.map((b) => avecPiece(avecPiece(base, role, piece), 'batterie', b))),
    ),
    ...de('batterie').map((b) => avecPiece(base, 'batterie', b)),
    ...de('moteur').flatMap((m) =>
      ((m.caracteristiques as { poussee?: { helice: object; s: number }[] }).poussee ?? []).map((essai) =>
        avecPiece(avecPiece(avecPiece(base, 'moteur', m), 'helice', { caracteristiques: essai.helice }), 'batterie', {
          caracteristiques: { s: essai.s, capacite_mah: 1300, c: 100 },
        }),
      ),
    ),
  ];

  it('type inconnu ou LiHV : résultats identiques ; lipo : seule la remarque LiHV disparaît ; Li-ion : aucun « ok » de plus', () => {
    let remarques = 0;
    for (const build of builds) {
      const sans = tout(build);
      expect(tout(avecChimie(build, 'nimh'))).toEqual(sans);
      expect(tout(avecChimie(build, 'lihv'))).toEqual(sans);
      expect(tout(avecChimie(build, 'lipo'))).toEqual(sansRemarqueLihv(sans));
      remarques += sans.controles.filter((c) => c.complements.some((m) => m.cle === 'cal.elements.lihv')).length;
      const niveaux = new Map(sans.controles.map((c) => [c.controle, c.niveau]));
      for (const { controle, niveau } of tout(avecChimie(build, 'li_ion')).controles) {
        expect(niveau === 'ok' && niveaux.get(controle) !== 'ok').toBe(false);
      }
    }
    expect(remarques).toBeGreaterThan(0);
  });
});

describe('textes', () => {
  const fiche = readFileSync(`${process.cwd()}/docs/tickets/041-14-regles-7-pouces.md`, 'utf8');
  const textes = [...fiche.matchAll(/^\| `(cal\.\w+\.\w*li_ion)` \| (.*) \|\r?$/gm)].map(([, cle, texte]) => [cle, texte]);

  it('les 3 textes du ticket sont repris mot pour mot', () => {
    expect(textes).toHaveLength(3);
    for (const [cle, texte] of textes) {
      const [, bloc, nom] = cle.split('.');
      expect([cle, (fr.cal as unknown as Record<string, Record<string, string>>)[bloc][nom]]).toEqual([cle, texte]);
      expect(i18n.exists(cle)).toBe(true);
    }
  });

  it('la tension de fin de vol d’une Li-ion n’est écrite dans aucun texte', () => {
    expect(TENSIONS_ELEMENT_V.li_ion.fin_de_vol_plage).toBe(3);
    expect(enEspacesSimples(JSON.stringify(fr))).not.toMatch(/(?<![\d,.])3([,.]0+)? V\b/);
  });
});
