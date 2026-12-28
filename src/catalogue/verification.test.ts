import fr from '@/i18n/fr.json';

import { FICHIERS_CATALOGUE } from './chargeur';
import { fichierFictif, moteurFictif, pieceMinimale, tableauFictif } from './pieces-de-test';
import { CODES_RESERVE, schemaFichierCatalogue } from './schema';
import { avertissementsCatalogue, estPeuPlausible, verifierCatalogue } from './verification';

const AUJOURDHUI = '2026-12-25';
const VIDE = Object.fromEntries(
  Object.keys(FICHIERS_CATALOGUE).map((categorie) => [categorie, fichierFictif([])]),
) as typeof FICHIERS_CATALOGUE;

const verifierMoteurs = (...moteurs: object[]) =>
  verifierCatalogue({ ...VIDE, moteur: fichierFictif(moteurs) }, AUJOURDHUI);

// Valeurs inventées, aux deux bouts de ce que porte un quad de 2 à 3 pouces.
it('bornes de plausibilité : les pièces de 2 à 3 pouces passent', () => {
  const pieces = {
    chassis: [{ poids_g: 15, caracteristiques: { helice_max_po: 2, entraxe_moteur_mm: [9, 9], entraxes_pile_mm: [[20, 20], [25.5, 25.5]] } }, { poids_g: 110, caracteristiques: { helice_max_po: 3 } }],
    moteur: [{ poids_g: 4, caracteristiques: { kv: 12000, courant_max_a: 6, s_min: 2, s_max: 3 } }, { poids_g: 16, caracteristiques: { kv: 2500, courant_max_a: 28, s_min: 4, s_max: 6 } }],
    helice: [{ poids_g: 0.5, caracteristiques: { diametre_po: 2, pas_po: 1.5, pales: 3 } }, { poids_g: 1.8, caracteristiques: { diametre_po: 3, pas_po: 3, pales: 5 } }],
    batterie: [{ poids_g: 22, caracteristiques: { s: 2, capacite_mah: 300, c: 45 } }, { poids_g: 130, caracteristiques: { s: 6, capacite_mah: 850, c: 120 } }],
  };
  const fichiers = Object.fromEntries(
    Object.entries(pieces).map(([categorie, liste]) => [
      categorie,
      fichierFictif(liste.map((modifs, i) => pieceMinimale(categorie as keyof typeof pieces, { id: `${categorie}-${i}`, classes: ['2po', '2.5po', '3po'], ...modifs }))),
    ]),
  );
  expect(verifierCatalogue({ ...VIDE, ...fichiers }, AUJOURDHUI)).toEqual([]);
});

describe('catalogue livré avec l’appli', () => {
  it('ne contient aucun problème', () => {
    // Fuseau en avance sur UTC : on tolère la date du lendemain UTC.
    const demain = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
    expect(verifierCatalogue(FICHIERS_CATALOGUE, demain)).toEqual([]);
  });

  // Sans hélice correspondante au catalogue, le tableau ne servirait à aucun build.
  it('a, pour chaque tableau de poussée, une hélice de mêmes dimensions', () => {
    const cle = (h: { diametre_po?: number; pas_po?: number; pales?: number }) =>
      [h.diametre_po, h.pas_po, h.pales].join('x');
    const pieces = [FICHIERS_CATALOGUE.helice, FICHIERS_CATALOGUE.moteur].flatMap(
      (fichier) => schemaFichierCatalogue.parse(fichier).pieces,
    );
    const helices = new Set(pieces.flatMap((p) => (p.categorie === 'helice' ? [cle(p.caracteristiques)] : [])));
    const orphelins = pieces.flatMap((p) =>
      p.categorie === 'moteur'
        ? (p.caracteristiques.poussee ?? [])
            .filter(({ helice }) => !helices.has(cle(helice)))
            .map(({ helice }) => `${p.id} : ${cle(helice)}`)
        : [],
    );
    expect(orphelins).toEqual([]);
  });

  /**
   * Rendement plausible, en g/W : attrape une virgule décalée ou deux colonnes inversées.
   * Exception réservée aux stators de 7 mm, jusqu'à 20 % des gaz : l'hélice de 31 mm pousse alors
   * moins de 4 g, et le courant à vide pèse lourd. BETAFPV imprime 0,69 g/W pour son 0702 36000KV à 20 %.
   * À l'inverse, une hélice de 7 pouces à bas régime dépasse 6 g/W : T-Motor imprime 7,39 pour son F90 1300KV à 30 % (041-15).
   */
  const maximumGParW = (diametre_po: number, gaz_pct: number) => (diametre_po >= 6.8 && gaz_pct <= 40 ? 8 : 6);
  const minimumGParW = (taille: string | undefined, gaz_pct: number) =>
    taille?.startsWith('07') && gaz_pct <= 20 ? 0.6 : 1;

  it('a, à chaque mesure de poussée, un rendement plausible pour la taille du moteur', () => {
    const { pieces } = schemaFichierCatalogue.parse(FICHIERS_CATALOGUE.moteur);
    const mesures = pieces.flatMap((p) =>
      p.categorie === 'moteur'
        ? (p.caracteristiques.poussee ?? []).flatMap(({ helice, s, tension_v = 4 * s, points }) =>
            points.map((m) => ({
              id: p.id,
              gaz_pct: m.gaz_pct,
              g_par_w: m.poussee_g / (m.courant_a * tension_v),
              minimum: minimumGParW(p.caracteristiques.taille, m.gaz_pct),
              maximum: maximumGParW(helice.diametre_po, m.gaz_pct),
            })),
          )
        : [],
    );
    expect(mesures.length).toBeGreaterThan(0);
    expect(mesures.filter(({ g_par_w, minimum, maximum }) => g_par_w < minimum || g_par_w > maximum)).toEqual([]);
  });

  // Sans le code, le pilote ne saurait pas pourquoi le courant manque et recopierait le chiffre de la page.
  it('explique chaque courant continu absent d’un ESC, seul ou intégré', () => {
    const muets = [FICHIERS_CATALOGUE.esc, FICHIERS_CATALOGUE.fc]
      .flatMap((fichier) => schemaFichierCatalogue.parse(fichier).pieces)
      .filter(
        (p) =>
          (p.categorie === 'esc' || (p.categorie === 'fc' && p.caracteristiques.roles_integres?.includes('esc'))) &&
          p.caracteristiques.courant_continu_a === undefined &&
          !p.source.reserves?.includes('courant_esc_ambigu'),
      );
    expect(muets.map((p) => p.id)).toEqual([]);
  });

  // Seuils [P] du PO (041-1) : au-delà, le chiffre peut être un total ou une pointe.
  // Si la page écrit « par moteur », la pièce est acceptée hors des seuils : ajouter ici son identifiant.
  it('a, pour chaque ESC, un courant continu de 30 à 80 A et d’au plus 8 A par gramme', () => {
    const PAR_MOTEUR_ECRIT: string[] = [];
    const mesures = schemaFichierCatalogue.parse(FICHIERS_CATALOGUE.esc).pieces.flatMap((p) => {
      const courant_a = p.categorie === 'esc' ? p.caracteristiques.courant_continu_a : undefined;
      return courant_a === undefined ? [] : [{ id: p.id, courant_a, a_par_g: courant_a / p.poids_g }];
    });
    expect(mesures.length).toBeGreaterThan(0);
    expect(
      mesures.filter(
        ({ id, courant_a, a_par_g }) =>
          !PAR_MOTEUR_ECRIT.includes(id) && (courant_a < 30 || courant_a > 80 || a_par_g > 8),
      ),
    ).toEqual([]);
  });

  // BUG-011 : sur une carte, « 20A continuous » peut être un total. « Par moteur » doit être écrit sur la page.
  it('n’a de courant sur une carte avec ESC intégré que si la page écrit « par moteur »', () => {
    // Page lue, « par moteur » écrit : ajouter ici l'identifiant.
    const PAR_MOTEUR_ECRIT = [
      'fc-speedybee-f745-aio-35a', 'fc-foxeer-reaper-aio-v4-f745-35a', 'fc-foxeer-reaper-aio-v3-f745-45a',
      'fc-happymodel-x12-elrs', 'fc-hdzero-aio5',
      // 041-5, pages lues le 2026-12-28.
      'fc-flywoo-goku-f405-hd-1-2s-12a-v2', 'fc-darwinfpv-f435-15a-elrs', 'fc-hdzero-aio15', 'fc-deepspace-talos-f405-20a-elrs',
      'fc-foxeer-reaper-aio-f745-45a', 'fc-hdzero-gamma-45a', 'fc-deepspace-talos-h7-40a', 'fc-pilotix-f405-65a-v1',
    ];
    // Carte et ESC séparés, vendus en pile avec un seul poids : règle des ESC, « continu » écrit (chef de projet, 2026-12-27).
    const PILE = ['fc-flycolor-raptor-mini-stack-f7-60a'];
    const avecCourant = schemaFichierCatalogue
      .parse(FICHIERS_CATALOGUE.fc)
      .pieces.filter((p) => p.categorie === 'fc' && p.caracteristiques.courant_continu_a !== undefined);
    expect(avecCourant.map((p) => p.id).sort()).toEqual([...PAR_MOTEUR_ECRIT, ...PILE].sort());
  });

  // Une pièce livrée ne se supprime plus : la même saisie sous deux identifiants doit être vue avant.
  it('ne contient pas deux fois la même pièce (même page, même poids, même KV)', () => {
    const vues = new Map<string, string[]>();
    for (const piece of Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces)) {
      const kv = piece.categorie === 'moteur' ? piece.caracteristiques.kv : undefined;
      const cle = [piece.categorie, piece.source.url, piece.poids_g, kv].join('|');
      vues.set(cle, [...(vues.get(cle) ?? []), piece.id]);
    }
    expect([...vues.values()].filter((ids) => ids.length > 1)).toEqual([]);
  });

  // « EP1-RX » et « ep1 rx » : le même nom, écrit autrement, resterait une pièce en double pour le pilote.
  it('ne contient pas deux fois le même nom dans une catégorie, à la casse et à la ponctuation près', () => {
    const normaliser = (texte: string) => texte.toLowerCase().replace(/[^\p{L}\p{N}+]/gu, '');
    const vues = new Map<string, string[]>();
    for (const piece of Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces)) {
      const cle = [piece.categorie, normaliser(piece.marque ?? ''), normaliser(piece.nom)].join('|');
      vues.set(cle, [...(vues.get(cle) ?? []), piece.id]);
    }
    expect([...vues.values()].filter((ids) => ids.length > 1)).toEqual([]);
  });

  // La remarque n'est jamais affichée : sans son code, le pilote ne saurait pas ce que le poids comprend.
  it.each([
    ['Poids sans antenne', 'poids_sans_antenne'],
    ['Poids avec antenne', 'poids_avec_antenne'],
    ['Poids sans câble', 'poids_sans_cable'],
    ['Poids du récepteur seul', 'poids_recepteur_seul'],
  ] as const)('pose le code de réserve de chaque récepteur et caméra dont la remarque dit « %s »', (texte, code) => {
    const pieces = [FICHIERS_CATALOGUE.recepteur, FICHIERS_CATALOGUE.camera].flatMap(
      (fichier) => schemaFichierCatalogue.parse(fichier).pieces,
    );
    const concernees = pieces.filter((p) => p.source.remarque?.includes(texte));
    expect(concernees.length).toBeGreaterThan(0);
    expect(concernees.filter((p) => !p.source.reserves?.includes(code)).map((p) => p.id)).toEqual([]);
  });

  // Un ESC choisi sur ce courant serait jugé suffisant à tort : ne pas saisir le courant de la fiche.
  it('n’annonce jamais un courant maximal inférieur à l’essai du même moteur', () => {
    const { pieces } = schemaFichierCatalogue.parse(FICHIERS_CATALOGUE.moteur);
    const sousEstimes = pieces.flatMap((p) => {
      if (p.categorie !== 'moteur' || p.caracteristiques.courant_max_a === undefined) return [];
      const { courant_max_a, poussee = [] } = p.caracteristiques;
      const essai_a = Math.max(0, ...poussee.flatMap(({ points }) => points.map((m) => m.courant_a)));
      return essai_a > courant_max_a ? [`${p.id} : essai à ${essai_a} A, annoncé ${courant_max_a} A`] : [];
    });
    expect(sousEstimes).toEqual([]);
  });

  it('pose « poids_a_20g » sur les 35 batteries Tattu annoncées à ± 20 g, et sur aucune autre pièce', () => {
    const pieces = Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces);
    const reservees = pieces.filter((p) => p.source.reserves?.includes('poids_a_20g'));
    expect(reservees).toHaveLength(39);
    expect(reservees.every((p) => p.categorie === 'batterie' && p.marque === 'Tattu')).toBe(true);
    // Une remarque « ± 20 g » ajoutée plus tard sans son code doit être vue.
    // Seule exception : la marge démesurée, vérifiée par le test suivant.
    const annoncees = pieces.filter(({ source: { remarque } }) => remarque?.includes('± 20 g') && !remarque.includes('plus de la moitié du poids'));
    expect(annoncees).toEqual(reservees);
  });

  // Règle du PO (041-10) : « à 20 g près » sur une batterie de 6 g n'aide pas le pilote.
  it('remplace le code de marge par « poids_approche » quand la marge dépasse la moitié du poids', () => {
    const pieces = Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces);
    const demesurees = pieces.filter((p) => {
      const marge_g = Number(/± (\d+) g/.exec(p.source.remarque ?? '')?.[1] ?? 0);
      return marge_g >= 10 && marge_g > p.poids_g / 2;
    });
    expect(demesurees).toHaveLength(9);
    for (const { id, source } of demesurees) {
      expect([id, source.reserves]).toEqual([id, ['poids_approche']]);
      expect(source.remarque).toContain('plus de la moitié du poids');
    }
  });

  it.each([10, 15])('pose « poids_a_%ig » sur les pièces dont la remarque dit cette marge, et sur aucune autre', (marge) => {
    const pieces = Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces);
    const annoncees = pieces.filter((p) => p.source.remarque?.includes(`à ± ${marge} g`)).map((p) => p.id);
    expect(annoncees.length).toBeGreaterThan(0);
    const reservees = pieces.filter((p) => p.source.reserves?.some((code) => code === `poids_a_${marge}g`)).map((p) => p.id);
    expect(reservees).toEqual(annoncees);
  });

  it('pose « socle_a_verifier » sur les deux AF2406-X, et sur aucune autre pièce', () => {
    const pieces = Object.values(FICHIERS_CATALOGUE).flatMap((f) => schemaFichierCatalogue.parse(f).pieces);
    expect(pieces.filter((p) => p.source.reserves?.includes('socle_a_verifier')).map((p) => p.id)).toEqual([
      'moteur-axisflying-af2406-x-1860kv',
      'moteur-axisflying-af2406-x-2080kv',
    ]);
  });

  it('affiche les points à relire, sans échouer', () => {
    const avertissements = avertissementsCatalogue(FICHIERS_CATALOGUE);
    if (avertissements.length > 0) console.warn(`Catalogue, à relire :\n${avertissements.join('\n')}`);
  });
});

describe('verifierCatalogue', () => {
  it('ne signale rien pour une pièce correcte', () => {
    expect(verifierMoteurs(moteurFictif())).toEqual([]);
  });

  it('signale un identifiant en double, même entre deux fichiers', () => {
    const fichiers = {
      ...VIDE,
      moteur: fichierFictif([moteurFictif({ id: 'meme-id' })]),
      fc: fichierFictif([pieceMinimale('fc', { id: 'meme-id' })]),
    };
    expect(verifierCatalogue(fichiers, AUJOURDHUI)).toEqual(['meme-id : identifiant en double']);
  });

  it('signale une pièce rangée dans le mauvais fichier', () => {
    expect(verifierCatalogue({ ...VIDE, esc: fichierFictif([moteurFictif()]) }, AUJOURDHUI)).toEqual([
      'moteur-fictif : catégorie moteur dans le fichier esc',
    ]);
  });

  it('signale des versions différentes', () => {
    const problemes = verifierCatalogue({ ...VIDE, esc: fichierFictif([], '2027.1.1') }, AUJOURDHUI);
    expect(problemes).toHaveLength(1);
    expect(problemes[0]).toContain('versionCatalogue différentes');
  });

  it('signale une pièce mal formée avec le champ en cause', () => {
    expect(verifierMoteurs(moteurFictif({ source: undefined }))).toEqual([
      expect.stringContaining('moteur : pieces.0.source'),
    ]);
  });

  it.each([
    ['taille conseillée au-dessus du maximum', { helice_max_po: 5.1, helice_conseillee_po: 6 }, 'dépasse helice_max_po'],
    ['taille conseillée en mm', { helice_conseillee_po: 127 }, 'helice_conseillee_po'],
  ])('signale sur un châssis : %s', (_cas, caracteristiques, attendu) => {
    const chassis = fichierFictif([pieceMinimale('chassis', { caracteristiques })]);
    expect(verifierCatalogue({ ...VIDE, chassis }, AUJOURDHUI)).toEqual([expect.stringContaining(attendu)]);
  });

  it.each([
    [100, 0],
    [100.1, 1],
  ])('poids d’une carte FC de %s g (tout-en-un, pile à poids unique) : %i problème', (poids_g, nombre) => {
    const fc = fichierFictif([pieceMinimale('fc', { poids_g, caracteristiques: { roles_integres: ['esc'] } })]);
    expect(verifierCatalogue({ ...VIDE, fc }, AUJOURDHUI)).toHaveLength(nombre);
  });

  it.each<[number, string[] | undefined, number]>([
    [40, undefined, 0],
    [40.1, undefined, 1],
    [40.1, ['vtx', 'recepteur'], 1],
    [40.1, ['recepteur', 'esc'], 0],
  ])('poids d’une carte FC de %s g avec les rôles intégrés %j : %i problème', (poids_g, roles_integres, nombre) => {
    const caracteristiques = roles_integres ? { roles_integres } : {};
    const fc = fichierFictif([pieceMinimale('fc', { poids_g, caracteristiques })]);
    expect(verifierCatalogue({ ...VIDE, fc }, AUJOURDHUI)).toHaveLength(nombre);
  });

  it('signale une faute d’unité sur le courant d’un ESC intégré', () => {
    const caracteristiques = { roles_integres: ['esc'], courant_continu_a: 12000 };
    const fc = fichierFictif([pieceMinimale('fc', { caracteristiques })]);
    expect(verifierCatalogue({ ...VIDE, fc }, AUJOURDHUI)).toEqual([expect.stringContaining('courant_continu_a = 12000')]);
  });

  it.each<[string, string | undefined, number]>([
    ['4S LiHV 850 mAh', 'lipo', 1],
    ['R-Line 4S 750 mAh HV', 'lipo', 1],
    ['1S Li-HV 300 mAh', 'li_ion', 1],
    ['4S HV-750', 'lipo', 1],
    ['4S LiHV 850 mAh', 'lihv', 0],
    ['4S LiHV 850 mAh', undefined, 0],
    ['Explorer 4S 850 mAh', 'lihv', 0],
    ['HVision 4S 850 mAh', 'lipo', 0],
  ])('batterie « %s » de type %s : %i problème', (nom, chimie, nombre) => {
    const batterie = fichierFictif([pieceMinimale('batterie', { nom, poids_g: 90, caracteristiques: { ...(chimie && { chimie }) } })]);
    const problemes = verifierCatalogue({ ...VIDE, batterie }, AUJOURDHUI);
    expect(problemes).toHaveLength(nombre);
    if (nombre) expect(problemes[0]).toContain(`chimie = ${chimie}`);
  });

  // Chaque champ numérique du schéma doit avoir sa borne : sans elle, une faute d'unité passerait.
  it.each([
    ['chassis', 'helice_max_po', 127],
    ['chassis', 'helice_conseillee_po', 127],
    ['chassis', 'entraxe_moteur_mm', [1.6, 1.6]],
    ['chassis', 'autres_entraxes_moteur_mm', [[1.9, 1.9]]],
    ['chassis', 'entraxes_pile_mm', [[3.05, 3.05]]],
    ['moteur', 'kv', 1.855],
    ['moteur', 'entraxe_mm', [1.6, 1.6]],
    ['moteur', 'autres_entraxes_mm', [[1.9, 1.9]]],
    ['moteur', 'courant_max_a', 35080],
    ['moteur', 's_min', 24],
    ['moteur', 's_max', 24],
    ['helice', 'diametre_po', 129.7],
    ['helice', 'pas_po', 88.9],
    ['helice', 'pales', 51],
    ['esc', 'courant_continu_a', 55000],
    ['fc', 's_max', 25],
    ['batterie', 's', 22],
    ['batterie', 'capacite_mah', 1.3],
    ['batterie', 'c', 1600],
    ['camera', 'tension_min_v', 4500],
    ['vtx', 'tension_max_v', 28000],
  ])('signale une faute d’unité : %s.%s = %j', (categorie, champ, valeur) => {
    const piece = pieceMinimale(categorie, { poids_g: 10, caracteristiques: { [champ]: valeur } });
    const problemes = verifierCatalogue({ ...VIDE, [categorie]: fichierFictif([piece]) }, AUJOURDHUI);
    expect(problemes.length).toBeGreaterThan(0);
    expect(problemes[0]).toContain(`${champ} = `);
  });

  const poussee = (changements: object) => moteurFictif({}, { poussee: [tableauFictif(changements)] });

  it.each([
    ['poids en kg', moteurFictif({ poids_g: 0.03 }), 'poids_g'],
    ['date dans le futur', moteurFictif({ source: { type: 'mesure_porteur', verifie_le: '2027-01-01' } }), 'futur'],
    ['entraxe en cm', moteurFictif({}, { entraxe_mm: [1.6, 1.6] }), 'entraxe_mm'],
    ['courant en mA', moteurFictif({}, { courant_max_a: 40000 }), 'courant_max_a'],
    ['hélice en mm', poussee({ helice: { diametre_po: 127, pas_po: 4, pales: 3 } }), 'diametre_po'],
    [
      'poussée de whoop en kg',
      poussee({
        points: [
          { gaz_pct: 50, poussee_g: 0.0144, courant_a: 9 },
          { gaz_pct: 100, poussee_g: 0.0372, courant_a: 38 },
        ],
      }),
      'poussee_g = 0.0144',
    ],
    ['essai au-dessus de la plage S', poussee({ s: 8, tension_v: 32 }), 'hors de la plage S'],
    ['essai sous la plage S', poussee({ s: 3, tension_v: 12 }), 'hors de la plage S'],
    ['tension qui ne va pas avec le S', poussee({ s: 4 }), '24 V'],
    [
      'poussée qui baisse quand les gaz montent',
      poussee({
        points: [
          { gaz_pct: 50, poussee_g: 1500, courant_a: 9 },
          { gaz_pct: 100, poussee_g: 600, courant_a: 38 },
        ],
      }),
      'baisse',
    ],
  ])('signale : %s', (_cas, moteur, attendu) => {
    const problemes = verifierMoteurs(moteur);
    expect(problemes.length).toBeGreaterThan(0);
    expect(problemes[0]).toContain(attendu);
  });
});

describe('autres entraxes (ticket 045)', () => {
  const verifier = (categorie: string, caracteristiques: object) =>
    verifierCatalogue({ ...VIDE, [categorie]: fichierFictif([pieceMinimale(categorie, { caracteristiques })]) }, AUJOURDHUI);

  it.each(['moteur', 'esc', 'fc', 'vtx'])('%s : acceptés, refusés sans le premier ou en double', (categorie) => {
    const entraxe_mm = [16, 19];
    expect(verifier(categorie, { entraxe_mm, autres_entraxes_mm: [[16, 16], [19, 19]] })).toEqual([]);
    expect(verifier(categorie, { autres_entraxes_mm: [[16, 16]] })).toEqual([expect.stringContaining('demande entraxe_mm')]);
    expect(verifier(categorie, { entraxe_mm, autres_entraxes_mm: [[19, 16]] })).toEqual([expect.stringContaining('16 x 19 en double')]);
    expect(verifier(categorie, { entraxe_mm, autres_entraxes_mm: [[20, 20], [20, 20]] })).toEqual([expect.stringContaining('en double')]);
    expect(verifier(categorie, { entraxe_mm, autres_entraxes_mm: [] })).toHaveLength(1);
  });
});

describe('réserves (ADR 0005)', () => {
  const verifier = (categorie: string, reserves: string[], caracteristiques: object = {}) => {
    const source = { type: 'mesure_porteur', verifie_le: '2026-12-01', reserves };
    const piece = pieceMinimale(categorie, { caracteristiques, source });
    return verifierCatalogue({ ...VIDE, [categorie]: fichierFictif([piece]) }, AUJOURDHUI);
  };

  it('a un texte pour chaque code, et un code pour chaque texte', () => {
    expect(Object.keys(fr.cat.reserve).sort()).toEqual([...CODES_RESERVE].sort());
  });

  it.each<[string, string[], object]>([
    ['moteur', ['s_max_deduit', 'courant_bref', 'courant_autre_essai'], { s_max: 6, courant_max_a: 30 }],
    ['moteur', ['s_max_ambigu', 'courant_gamme', 'kv_contradictoire'], {}],
    ['moteur', ['helice_rapprochee'], { poussee: [tableauFictif()] }],
    ['moteur', ['socle_a_verifier'], {}],
    ['moteur', ['poids_fil_court'], {}],
    ['chassis', ['pile_30_deconseillee', 'poids_avec_tpu'], { entraxes_pile_mm: [[20, 20], [30.5, 30.5]] }],
    ['batterie', ['poids_a_20g'], {}],
    ['batterie', ['poids_a_15g'], {}],
    ['batterie', ['poids_a_10g', 'poids_approche'], {}],
    ['chassis', ['poids_a_20g'], {}],
    ['chassis', ['poids_a_15g'], {}],
    ['helice', ['pas_contradictoire'], { pas_po: 3.6 }],
    ['camera', ['format_ambigu', 'support_19', 'alimentation'], {}],
    ['vtx', ['autre_entraxe', 'poids_sans_antenne', 'poids_sans_cable'], { entraxe_mm: [20, 20] }],
    ['esc', ['entraxe_avec_support'], { entraxe_mm: [20, 20], autres_entraxes_mm: [[30.5, 30.5]] }],
    ['fc', ['entraxe_avec_support'], { entraxe_mm: [20, 20], autres_entraxes_mm: [[30.5, 30.5]] }],
    ['vtx', ['entraxe_avec_support'], { entraxe_mm: [20, 20], autres_entraxes_mm: [[30.5, 30.5]] }],
    ['recepteur', ['poids_recepteur_seul', 'poids_approche'], {}],
    ['esc', ['poids_avec_dissipateur', 'piece_arretee'], {}],
    ['fc', ['courant_esc_ambigu'], { roles_integres: ['esc'] }],
    ['esc', ['courant_esc_ambigu', 'poids_avec_dissipateur'], {}],
    ['esc', ['courant_esc_ambigu'], { courant_annonce_a: 3 }],
    ['esc', ['courant_esc_ambigu'], { courant_annonce_a: 120 }],
    ['fc', ['courant_esc_ambigu'], { roles_integres: ['esc'], courant_annonce_a: 45 }],
    ['batterie', ['decharge_max'], { s: 4, c_max: 150 }],
    ['batterie', ['decharge_non_confirmee', 'poids_a_20g'], { c_max: 17.5 }],
    ['batterie', ['decharge_max'], { c_max: 1 }],
    ['batterie', ['decharge_max'], { c_max: 250 }],
    ['camera', ['vtx_walksnail'], {}],
    ['chassis', ['montage_croix', 'poids_sans_nacelle', 'poids_a_10g'], {}],
  ])('accepte sur « %s » : %j', (categorie, reserves, caracteristiques) => {
    expect(verifier(categorie, reserves, caracteristiques)).toEqual([]);
  });

  it.each<[string, string[], object, string]>([
    ['esc', ['poids_a_10g'], {}, 'impossible pour la catégorie esc'],
    ['moteur', ['poids_a_15g'], {}, 'impossible pour la catégorie moteur'],
    ['helice', ['poids_a_20g'], {}, 'impossible pour la catégorie helice'],
    ['esc', ['courant_autre_essai'], {}, 'impossible pour la catégorie esc'],
    ['chassis', ['socle_a_verifier'], {}, 'impossible pour la catégorie chassis'],
    ['fc', ['pile_30_deconseillee'], {}, 'impossible pour la catégorie fc'],
    ['moteur', ['courant_autre_essai'], {}, 'demande courant_max_a'],
    ['moteur', ['courant_bref'], {}, 'demande courant_max_a'],
    ['moteur', ['courant_gamme'], { courant_max_a: 30 }, "demande l'absence de courant_max_a"],
    ['moteur', ['kv_contradictoire'], { kv: 1800 }, "demande l'absence de kv"],
    ['moteur', ['helice_rapprochee'], {}, 'demande poussee'],
    ['moteur', ['s_max_deduit'], { s_min: 4 }, 'demande s_max'],
    ['fc', ['s_max_ambigu'], { s_max: 6 }, "demande l'absence de s_max"],
    ['chassis', ['pile_30_deconseillee'], { entraxes_pile_mm: [[20, 20]] }, 'demande une pile de 30,5 mm'],
    ['camera', ['format_ambigu'], { format: 'nano' }, "demande l'absence de format"],
    ['helice', ['pas_contradictoire'], {}, 'demande pas_po'],
    ['vtx', ['autre_entraxe'], {}, 'demande entraxe_mm'],
    ['vtx', ['autre_entraxe'], { entraxe_mm: [20, 20], autres_entraxes_mm: [[25, 25]] }, 'sans autres_entraxes_mm'],
    ['esc', ['entraxe_avec_support'], { entraxe_mm: [20, 20] }, 'demande autres_entraxes_mm'],
    ['fc', ['entraxe_avec_support'], { entraxe_mm: [20, 20] }, 'demande autres_entraxes_mm'],
    ['vtx', ['entraxe_avec_support'], { entraxe_mm: [20, 20] }, 'demande autres_entraxes_mm'],
    ['moteur', ['entraxe_avec_support'], { entraxe_mm: [20, 20], autres_entraxes_mm: [[30.5, 30.5]] }, 'impossible pour la catégorie moteur'],
    ['vtx', ['courant_esc_ambigu'], {}, 'impossible pour la catégorie vtx'],
    ['esc', ['courant_esc_ambigu'], { courant_continu_a: 50 }, 'demande un ESC, seul ou intégré, sans courant_continu_a'],
    ['fc', ['courant_esc_ambigu'], { roles_integres: ['vtx'] }, 'demande un ESC, seul ou intégré, sans courant_continu_a'],
    [
      'fc',
      ['courant_esc_ambigu'],
      { roles_integres: ['esc'], courant_continu_a: 12 },
      'demande un ESC, seul ou intégré, sans courant_continu_a',
    ],
    ['esc', ['piece_arretee'], { courant_annonce_a: 50 }, 'courant_annonce_a demande la réserve courant_esc_ambigu'],
    ['fc', ['piece_arretee'], { roles_integres: ['esc'], courant_annonce_a: 50 }, 'courant_annonce_a demande la réserve courant_esc_ambigu'],
    ['esc', ['courant_esc_ambigu'], { courant_annonce_a: 50, courant_continu_a: 50 }, 'sans courant_continu_a'],
    ['fc', ['courant_esc_ambigu'], { courant_annonce_a: 50 }, 'demande un ESC, seul ou intégré'],
    ['esc', ['courant_esc_ambigu'], { courant_annonce_a: 2.9 }, 'courant_annonce_a = 2.9 hors de'],
    ['esc', ['courant_esc_ambigu'], { courant_annonce_a: 121 }, 'courant_annonce_a = 121 hors de'],
    ['batterie', ['decharge_max'], { c: 150 }, 'demande c_max, sans c'],
    ['batterie', ['decharge_max'], {}, 'demande c_max, sans c'],
    ['batterie', ['decharge_non_confirmee'], {}, 'demande c_max, sans c'],
    ['batterie', ['poids_a_20g'], { c_max: 150 }, 'c_max demande la réserve'],
    ['batterie', ['decharge_max', 'decharge_non_confirmee'], { c_max: 150 }, 'réserves contraires'],
    ['batterie', ['decharge_max'], { c_max: 0.9 }, 'c_max = 0.9 hors de'],
    ['batterie', ['decharge_max'], { c_max: 251 }, 'c_max = 251 hors de'],
    ['moteur', ['decharge_non_confirmee'], {}, 'impossible pour la catégorie moteur'],
    ['moteur', ['decharge_max'], {}, 'impossible pour la catégorie moteur'],
    ['vtx', ['vtx_walksnail'], {}, 'impossible pour la catégorie vtx'],
    ['fc', ['montage_croix'], {}, 'impossible pour la catégorie fc'],
    ['camera', ['poids_sans_nacelle'], {}, 'impossible pour la catégorie camera'],
    ['vtx', ['poids_avec_antenne', 'poids_sans_antenne'], {}, 'réserves contraires'],
    ['chassis', ['poids_avec_tpu', 'poids_sans_tpu'], {}, 'réserves contraires'],
    ['moteur', ['poids_sans_cable', 'poids_fil_court'], {}, 'réserves contraires'],
    ['esc', ['poids_fil_court'], {}, 'impossible pour la catégorie esc'],
    ['batterie', ['poids_a_10g', 'poids_a_15g'], {}, 'réserves contraires'],
    ['batterie', ['poids_a_10g', 'poids_a_20g'], {}, 'réserves contraires'],
    ['chassis', ['poids_a_15g', 'poids_a_20g'], {}, 'réserves contraires'],
  ])('refuse sur « %s » : %j avec %j', (categorie, reserves, caracteristiques, attendu) => {
    expect(verifier(categorie, reserves, caracteristiques)).toEqual([expect.stringContaining(attendu)]);
  });
});

it.each([[['decharge_max']], [['decharge_non_confirmee']], [undefined]])('batterie avec c et c_max, réserves %j : refusée (065)', (reserves) => {
  const piece = pieceMinimale('batterie', { caracteristiques: { c: 100, c_max: 150 }, source: { type: 'mesure_porteur', verifie_le: '2026-12-01', reserves } });
  expect(verifierCatalogue({ ...VIDE, batterie: fichierFictif([piece]) }, AUJOURDHUI)).toContain("batterie-minimal : c_max demande l'absence de c");
});

describe('avertissementsCatalogue', () => {
  // Le tableau fictif monte à 38 A.
  it.each([
    ['courant de l’essai sous le maximum', 40, 0],
    ['dépassement de moins de 10 %', 35, 0],
    ['dépassement de plus de 10 %', 34, 1],
    ['courant maximal inconnu', undefined, 0],
  ])('%s', (_cas, courant_max_a, nombre) => {
    const fichiers = { ...VIDE, moteur: fichierFictif([moteurFictif({}, { courant_max_a })]) };
    expect(avertissementsCatalogue(fichiers)).toHaveLength(nombre);
    // Jamais bloquant.
    expect(verifierCatalogue(fichiers, AUJOURDHUI)).toEqual([]);
  });
});

describe('bornes du 7 pouces longue distance (041-14a)', () => {
  it.each<[...Parameters<typeof estPeuPlausible>]>([
    ['batterie', 'poids_g', 2000], ['batterie', 'capacite_mah', 16000], ['batterie', 'c', 1], ['moteur', 'kv', 500],
    ['esc', 's_min', 12], ['esc', 's_max', 12], ['fc', 's_min', 12], ['fc', 's_max', 12],
    ['batterie', 's', 8],
    ...(['moteur', 'vtx', 'camera'] as const).flatMap((c): ['moteur' | 'vtx' | 'camera', string, number][] => [[c, 's_min', 8], [c, 's_max', 8]]),
  ])('%s, %s : %s accepté, juste au-delà refusé', (categorie, champ, limite) => {
    const audela = { c: 0.9, kv: 499 }[champ] ?? Number(limite) + 1;
    expect([limite, audela].map((valeur) => estPeuPlausible(categorie, champ, valeur))).toEqual([false, true]);
  });

  // Le contrôle du catalogue lit les mêmes bornes que le formulaire.
  it('catalogue : ESC et FC en 12S acceptés, en 13S refusés', () => {
    const problemes = (s_max: number) =>
      verifierCatalogue(
        {
          ...VIDE,
          esc: fichierFictif([pieceMinimale('esc', { caracteristiques: { s_max } })]),
          fc: fichierFictif([pieceMinimale('fc', { caracteristiques: { s_max } })]),
        },
        AUJOURDHUI,
      );
    expect(problemes(12)).toEqual([]);
    expect(problemes(13)).toEqual([
      expect.stringContaining('s_max = 13 hors de [1 ; 12]'),
      expect.stringContaining('s_max = 13 hors de [1 ; 12]'),
    ]);
  });
});

describe('estPeuPlausible', () => {
  it.each<[...Parameters<typeof estPeuPlausible>, boolean]>([
    ['moteur', 'poids_g', 325, undefined, true],
    ['moteur', 'poids_g', 32.5, undefined, false],
    ['fc', 'poids_g', 60, undefined, true],
    ['fc', 'poids_g', 60, ['esc'], false],
    ['moteur', 'kv', 1_000_000, undefined, true],
    ['chassis', 'entraxes_pile_mm', [[20, 20], [205, 20]], undefined, true],
    ['chassis', 'entraxes_pile_mm', [[20, 20]], undefined, false],
    ['camera', 'format', 'micro', undefined, false], // texte : pas de borne
    ['moteur', 'inconnu', 1e9, undefined, false],
  ])('%s, %s = %j, rôles %j : %p', (categorie, champ, valeur, roles, attendu) => {
    expect(estPeuPlausible(categorie, champ, valeur, roles)).toBe(attendu);
  });
});
