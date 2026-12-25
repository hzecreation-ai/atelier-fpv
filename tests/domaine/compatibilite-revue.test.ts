/**
 * Revue + QA du ticket 004 : quatre builds dont les 8 contrôles sont calculés à la main, puis
 * chaque champ abîmé un par un. Règle vérifiée : une donnée abîmée ne donne jamais « ok », n'invente
 * jamais d'alerte et ne masque jamais celle d'une autre pièce.
 */
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { CONTROLES, NIVEAUX } from '@/domaine/compatibilite/resultat';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

type Fiches = Record<string, Record<string, unknown>>;

function build(fiches: Fiches): BuildResolu {
  const lignes = Object.entries(fiches).map(([role, caracteristiques]) => (
    { role, quantite: 1, piece: { id: role, categorie: role, nom: role, caracteristiques } } as unknown as LigneBuild
  ));
  return { id: 'revue', nom: 'revue', lignes };
}

/** « niveau clé compléments » par contrôle, la partie `cal.<contrôle>.` des clés étant retirée. */
const bilan = (fiches: Fiches) =>
  Object.fromEntries(controlerCompatibilite(build(fiches)).map(({ controle, niveau, message, complements }) => [
    controle, [niveau, message, ...complements].map((m) => (typeof m === 'string' ? m : m.cle.split('.')[2])).join(' '),
  ]));

/** 3,5 pouces 4S, pile 25,5 et taille d'hélice seulement conseillée. */
const TROIS_POUCES_ET_DEMI: Fiches = {
  chassis: { helice_conseillee_po: 3.5, entraxe_moteur_mm: [12, 12], entraxes_pile_mm: [[26, 26]], formats_camera: ['micro'] },
  moteur: { kv: 3800, entraxe_mm: [12, 12], courant_max_a: 30, s_min: 3, s_max: 4 },
  helice: { diametre_po: 3.6, pas_po: 2, pales: 3 },
  esc: { courant_continu_a: 35, s_min: 2, s_max: 6, entraxe_mm: [25.5, 25.5] },
  fc: { s_min: 3, s_max: 6, entraxe_mm: [25.5, 25.5] },
  batterie: { s: 4, capacite_mah: 850, c: 75 },
  camera: { format: '20mm' },
  vtx: { tension_min_v: 7, tension_max_v: 17 },
};

/** Whoop 65 mm 1S : carte tout-en-un (FC, ESC, VTX, récepteur). */
const WHOOP: Fiches = {
  chassis: { helice_max_po: 1.22, entraxe_moteur_mm: [6.6, 6.6], entraxes_pile_mm: [[25.5, 25.5]], formats_camera: ['nano'] },
  moteur: {
    kv: 27000, entraxe_mm: [6.6, 6.6], s_min: 1, s_max: 1,
    poussee: [{ helice: { diametre_po: 1.22, pas_po: 0.8, pales: 3 }, s: 1, points: [{ gaz_pct: 100, poussee_g: 30, courant_a: 3.6 }] }],
  },
  helice: { diametre_po: 1.22, pas_po: 0.8, pales: 3 },
  fc: { s_min: 1, s_max: 1, entraxe_mm: [25.5, 25.5], roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 5 },
  batterie: { s: 1, capacite_mah: 300, c: 75 },
  camera: { format: 'nano' },
};

/** Tout est faux : hélices, moteurs et tension d'un 5 pouces 6S sur un 3,5 pouces 4S. */
const MAUVAIS: Fiches = {
  chassis: { helice_max_po: 3.5, entraxe_moteur_mm: [12, 12], entraxes_pile_mm: [[25.5, 25.5]], formats_camera: ['nano', 'micro'] },
  moteur: { kv: 2750, entraxe_mm: [16, 16], courant_max_a: 45, s_min: 3, s_max: 4 },
  helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 },
  esc: { courant_continu_a: 30, s_min: 2, s_max: 4, entraxe_mm: [30.5, 30.5] },
  fc: { s_min: 2, s_max: 4, entraxe_mm: [20, 20] },
  batterie: { s: 6, capacite_mah: 1000, c: 30 },
  camera: { format: 'standard' },
  vtx: { tension_min_v: 7, tension_max_v: 17, entraxe_mm: [16, 16] },
};

describe('builds calculés à la main', () => {
  it('3,5 pouces 4S', () => {
    expect(bilan(TROIS_POUCES_ET_DEMI)).toEqual({
      helice: 'non_verifie non_verifie_conseillee', // 0,1 ÷ 3,5 = 2,86 %
      entraxe_moteur: 'ok ok',
      entraxe_pile: 'ok ok', // 26 − 25,5 = 0,5 mm, limite comprise
      esc: 'orange orange source_fiche', // 30 ≤ 35 < 36 A
      elements: 'ok ok lihv', // VTX : 14 à 16,8 V dans 7–17 V, mais 17,4 V en LiHV
      kv: 'ok ok', // 3 800 ≤ 4 000
      camera: 'orange serree', // 20 − 19 = 1 mm
      decharge: 'orange insuffisante source_fiche', // 63,75 A < 120 A
    });
  });

  it('whoop 65 mm, carte tout-en-un : tout est ok, rien de signalé pour les rôles intégrés', () => {
    // ESC intégré : 5 A ≥ 3,6 × 1,2 = 4,32 A ; batterie : 22,5 A ≥ 14,4 A.
    expect(bilan(WHOOP)).toEqual(Object.fromEntries(CONTROLES.map((c) => [c, 'ok ok'])));
    expect(controlerCompatibilite(build(WHOOP)).flatMap((r) => r.manquants)).toEqual([]);
  });

  it('whoop avec ESC séparé et unité caméra + VTX : la pièce posée à part est contrôlée', () => {
    const { camera: _camera, ...sansCamera } = WHOOP;
    const esc = { courant_continu_a: 3.5, s_min: 1, s_max: 2, entraxe_mm: [25.5, 25.5] };
    const vtx = { tension_min_v: 3, tension_max_v: 5.5, roles_integres: ['camera'], format: 'micro' };
    expect(bilan({ ...sansCamera, esc, vtx })).toMatchObject({
      esc: 'rouge rouge', // 3,5 < 3,6 A, malgré les 5 A de la carte
      camera: 'rouge trop_large', // 19 − 14 = 5 mm
      elements: 'ok ok', // 3,5 à 4,2 V, et 4,35 V, dans 3–5,5 V
      entraxe_pile: 'ok ok',
    });
  });

  it('build volontairement mauvais', () => {
    expect(bilan(MAUVAIS)).toEqual({
      helice: 'rouge rouge_max', // + 45,7 %
      entraxe_moteur: 'rouge different',
      entraxe_pile: 'rouge different different vtx_different', // FC et ESC, puis la remarque du VTX
      esc: 'rouge rouge source_partielle', // 30 < 45 A ; fiche d'un moteur 4S montée en 6S : un minimum
      elements: 'rouge trop trop trop vtx_trop', // ESC, FC et moteur, puis VTX : 22,2 V > 17 V
      kv: 'rouge rouge', // 2 750 > 2 600
      camera: 'rouge trop_large', // 28 − 19 = 9 mm
      decharge: 'orange insuffisante source_partielle', // 30 A < 180 A
    });
  });
});

it('tolérance de 0,5 mm au millième près : 0,501 mm est refusé', () => {
  const chassis = { ...TROIS_POUCES_ET_DEMI.chassis, entraxe_moteur_mm: [12.501, 12.501], entraxes_pile_mm: [[26.001, 26.001]] };
  expect(bilan({ ...TROIS_POUCES_ET_DEMI, chassis })).toMatchObject({ entraxe_moteur: 'rouge different', entraxe_pile: 'rouge different different' });
});

describe('une donnée abîmée à la fois', () => {
  const ABIMEES = [undefined, null, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -5, 0, '', '5', [], {}, [null], [Number.NaN, 16], true];
  /** Contrôles qui lisent chaque champ ; un champ ignoré par tous n'est pas listé. */
  const LUS: Record<string, string[]> = {
    'chassis.helice_max_po': ['helice'], 'chassis.helice_conseillee_po': ['helice'], 'chassis.entraxe_moteur_mm': ['entraxe_moteur'],
    'chassis.entraxes_pile_mm': ['entraxe_pile'], 'chassis.formats_camera': ['camera'], 'moteur.kv': ['kv'],
    'moteur.entraxe_mm': ['entraxe_moteur'], 'moteur.courant_max_a': ['esc', 'decharge'], 'moteur.poussee': ['esc', 'decharge'],
    'moteur.s_max': ['elements'], 'helice.diametre_po': ['helice', 'kv'], 'esc.courant_continu_a': ['esc'],
    'esc.s_min': ['elements'], 'esc.s_max': ['elements'], 'esc.entraxe_mm': ['entraxe_pile'], 'fc.courant_continu_a': ['esc'],
    'fc.s_min': ['elements'], 'fc.s_max': ['elements'], 'fc.entraxe_mm': ['entraxe_pile'],
    'batterie.s': ['elements', 'kv'], 'batterie.capacite_mah': ['decharge'], 'batterie.c': ['decharge'], 'camera.format': ['camera'],
    'vtx.tension_min_v': ['elements'], 'vtx.tension_max_v': ['elements'],
  };
  /** Une borne égale au S de la batterie suffit à elle seule (réponse 5 du PO). */
  const S_IDENTIQUE = ['whoop fc.s_min', 'whoop fc.s_max', 'whoop moteur.s_max'];

  const champs = Object.entries({ trois: TROIS_POUCES_ET_DEMI, whoop: WHOOP, mauvais: MAUVAIS }).flatMap(([nom, fiches]) =>
    Object.entries(fiches).flatMap(([role, c]) => Object.keys(c).map((champ) => [`${nom} ${role}.${champ}`, fiches, role, champ] as const)),
  );

  it.each(champs)('%s', (cas, fiches, role, champ) => {
    const avant = Object.fromEntries(controlerCompatibilite(build(fiches)).map((r) => [r.controle, r]));
    for (const valeur of ABIMEES) {
      const apres = controlerCompatibilite(build({ ...fiches, [role]: { ...fiches[role], [champ]: valeur } }));
      expect(apres.map((r) => r.controle).sort()).toEqual([...CONTROLES].sort());
      for (const { controle, niveau, manquants } of apres) {
        const lu = LUS[`${role}.${champ}`]?.includes(controle);
        const contexte = `${controle}, valeur ${String(valeur)}`;
        if (niveau === 'non_verifie' && avant[controle].niveau !== 'non_verifie') {
          expect([contexte, manquants.length > 0]).toEqual([contexte, true]);
        }
        // Jamais plus grave qu'avant : aucune alerte inventée.
        if (niveau !== 'non_verifie') {
          expect([contexte, NIVEAUX.indexOf(niveau) >= NIVEAUX.indexOf(avant[controle].niveau)]).toEqual([contexte, true]);
        }
        if (lu && !(S_IDENTIQUE.includes(cas) && (valeur === undefined || valeur === null))) {
          expect([contexte, niveau]).not.toEqual([contexte, 'ok']);
        }
      }
    }
  });

  it('le rouge d’une pièce reste, quelle que soit la donnée perdue sur une autre', () => {
    for (const valeur of ABIMEES) {
      const niveauDe = (controle: string, modifs: Fiches) =>
        controlerCompatibilite(build({ ...MAUVAIS, ...modifs })).find((r) => r.controle === controle)?.niveau;
      const plage = { s_min: valeur, s_max: valeur };
      expect(niveauDe('elements', { esc: { ...MAUVAIS.esc, ...plage }, fc: { ...MAUVAIS.fc, ...plage }, vtx: {} })).toBe('rouge');
      expect(niveauDe('elements', { esc: { ...MAUVAIS.esc, s_min: valeur }, fc: {}, moteur: {}, vtx: {} })).toBe('rouge');
      expect(niveauDe('entraxe_pile', { fc: { ...MAUVAIS.fc, entraxe_mm: valeur } })).toBe('rouge');
      expect(niveauDe('entraxe_pile', { esc: { ...MAUVAIS.esc, entraxe_mm: valeur } })).toBe('rouge');
    }
  });
});

/** Faux « ok » trouvés par la revue du 004, corrigés depuis. */
describe('défauts de la revue', () => {
  const avecDeuxBatteries = (fiches: Fiches): BuildResolu => {
    const { lignes, ...reste } = build(fiches);
    return { ...reste, lignes: lignes.map((l) => (l.role === 'batterie' ? { ...l, quantite: 2 } : l)) };
  };
  const niveauDe = (controle: string, b: BuildResolu) => controlerCompatibilite(b).find((r) => r.controle === controle)?.niveau;

  // Série ou parallèle, le modèle ne le dit pas (ticket 003) : deux 1S en série font 2S sur une carte 1S.
  it('B1 : deux batteries, le nombre d’éléments n’est pas « ok »', () => {
    expect(niveauDe('elements', avecDeuxBatteries(WHOOP))).toBe('non_verifie');
  });

  it('B1 : une batterie déjà trop haute à elle seule reste rouge', () => {
    expect(niveauDe('elements', avecDeuxBatteries(MAUVAIS))).toBe('rouge');
  });

  // Mesure à 90 % de gaz, même hélice et même S : 50 A, plus que la fiche (30 A) et que l'ESC (45 A).
  it('I1 : tableau sans plein gaz, un courant mesuré supérieur à l’ESC n’est pas « ok »', () => {
    const poussee = [{ helice: TROIS_POUCES_ET_DEMI.helice, s: 4, points: [{ gaz_pct: 90, poussee_g: 900, courant_a: 50 }] }];
    const fiches = { ...TROIS_POUCES_ET_DEMI, moteur: { ...TROIS_POUCES_ET_DEMI.moteur, poussee }, esc: { ...TROIS_POUCES_ET_DEMI.esc, courant_continu_a: 45 } };
    expect(niveauDe('esc', build(fiches))).not.toBe('ok');
  });
});
