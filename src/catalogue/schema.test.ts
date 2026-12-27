import { moteurFictif, pieceMinimale, tableauFictif } from './pieces-de-test';
import { CATEGORIES, schemaFichierCatalogue, schemaPiece } from './schema';

const accepte = (piece: unknown) => schemaPiece.safeParse(piece).success;

/** Champs en cause dans le refus, ex. « source.url ». */
function champsRefuses(piece: unknown): string[] {
  const lecture = schemaPiece.safeParse(piece);
  return lecture.success ? [] : lecture.error.issues.map((i) => i.path.join('.'));
}

const URL = 'https://exemple.test';

describe('pièce acceptée', () => {
  it('accepte une pièce complète', () => {
    expect(champsRefuses(moteurFictif())).toEqual([]);
  });

  it('couvre les neuf catégories', () => {
    expect([...CATEGORIES].sort()).toEqual(
      ['batterie', 'camera', 'chassis', 'esc', 'fc', 'helice', 'moteur', 'recepteur', 'vtx'].sort(),
    );
  });

  it.each(CATEGORIES)('accepte une pièce « %s » sans aucune caractéristique connue', (categorie) => {
    expect(champsRefuses(pieceMinimale(categorie))).toEqual([]);
  });

  it.each([{ helice_max_po: 5.1 }, { helice_conseillee_po: 5 }, { helice_max_po: 5.1, helice_conseillee_po: 5 }])(
    'accepte un châssis avec %j',
    (caracteristiques) => {
      expect(champsRefuses(pieceMinimale('chassis', { caracteristiques }))).toEqual([]);
    },
  );

  it.each(['nano', 'micro', '20mm', 'mini', 'standard'])('accepte le format de caméra « %s »', (format) => {
    expect(champsRefuses(pieceMinimale('camera', { caracteristiques: { format } }))).toEqual([]);
    expect(champsRefuses(pieceMinimale('chassis', { caracteristiques: { formats_camera: [format] } }))).toEqual([]);
  });

  it.each([
    ['fc', { roles_integres: ['esc'] }],
    ['fc', { roles_integres: ['esc', 'vtx', 'recepteur'], courant_continu_a: 12, s_min: 1, s_max: 2 }],
    ['fc', { roles_integres: ['recepteur'] }],
    ['vtx', { roles_integres: ['camera'] }],
    ['vtx', { roles_integres: ['camera'], format: 'nano' }],
  ])('accepte les rôles intégrés de « %s » : %j', (categorie, caracteristiques) => {
    expect(champsRefuses(pieceMinimale(categorie, { caracteristiques }))).toEqual([]);
  });

  it('accepte une mesure du porteur sans url', () => {
    expect(accepte(moteurFictif({ source: { type: 'mesure_porteur', verifie_le: '2026-12-01' } }))).toBe(true);
  });
});

describe('pièce refusée', () => {
  it.each(['id', 'nom', 'poids_g', 'classes', 'caracteristiques', 'source'])('refuse sans « %s »', (champ) => {
    expect(champsRefuses(moteurFictif({ [champ]: undefined }))).toEqual([champ]);
  });

  it.each([
    ['catégorie inconnue', { categorie: 'aimant' }, 'categorie'],
    ['identifiant avec espace ou majuscule', { id: 'Moteur 1' }, 'id'],
    ['nom vide', { nom: '  ' }, 'nom'],
    ['poids nul', { poids_g: 0 }, 'poids_g'],
    ['poids en texte', { poids_g: '30' }, 'poids_g'],
    ['classe inconnue', { classes: ['8po'] }, 'classes.0'],
    ['source sans date', { source: { type: 'fabricant', url: URL } }, 'source.verifie_le'],
    ['date au format français', { source: { type: 'fabricant', url: URL, verifie_le: '01/12/2026' } }, 'source.verifie_le'],
    ['fabricant sans url', { source: { type: 'fabricant', verifie_le: '2026-12-01' } }, 'source.url'],
    ['url sans https', { source: { type: 'fabricant', url: 'http://exemple.test', verifie_le: '2026-12-01' } }, 'source.url'],
    ['type de source interdit', { source: { type: 'ecalc', url: URL, verifie_le: '2026-12-01' } }, 'source.type'],
    ['remarque de source vide', { source: { type: 'fabricant', url: URL, verifie_le: '2026-12-01', remarque: ' ' } }, 'source.remarque'],
  ])('refuse : %s', (_cas, changements, champ) => {
    expect(champsRefuses(moteurFictif(changements))).toEqual([champ]);
  });

  it('refuse un prix : il est saisi par le pilote (D15)', () => {
    expect(accepte(moteurFictif({ prix_centimes: 1999 }))).toBe(false);
  });

  it.each([
    ['champ mal orthographié', { courant_maxi_a: 40 }],
    ['entraxe à une seule valeur', { entraxe_mm: [16] }],
    ['KV négatif', { kv: -1900 }],
    ['S non entier', { s_max: 5.5 }],
    ['plage de S inversée', { s_min: 6, s_max: 4 }],
    ['tableau de poussée vide', { poussee: [] }],
    ['points dans le désordre', { poussee: [tableauFictif({ points: [...tableauFictif().points].reverse() })] }],
    ['hélice du tableau, profil_3d faux', { poussee: [tableauFictif({ helice: { diametre_po: 5, pas_po: 4, pales: 3, profil_3d: false } })] }],
    ['hélice du tableau sans pas', { poussee: [tableauFictif({ helice: { diametre_po: 5, pales: 3 } })] }],
    ['gaz au-dessus de 100 %', { poussee: [tableauFictif({ points: [{ gaz_pct: 110, poussee_g: 1, courant_a: 1 }] })] }],
  ])('refuse les caractéristiques de moteur : %s', (_cas, caracteristiques) => {
    expect(accepte(moteurFictif({}, caracteristiques))).toBe(false);
  });

  it.each([
    ['chassis', { formats_camera: ['geante'] }],
    ['chassis', { helice_conseillee_po: '5' }],
    ['camera', { format: '20 mm' }],
    ['chassis', { entraxes_pile_mm: [30.5, 30.5] }],
    ['chassis', { entraxe_moteur_mm: [[16, 16]] }],
    ['esc', { s_min: 6, s_max: 3 }],
    ['fc', { s_min: 6, s_max: 3 }],
    ['camera', { tension_min_v: 25, tension_max_v: 5 }],
    ['vtx', { tension_min_v: 25, tension_max_v: 5 }],
    ['batterie', { capacite_ah: 1.3 }],
    ['batterie', { chimie: 'nimh' }],
    ['batterie', { chimie: 'Li-ion' }],
    ['helice', { chimie: 'lipo' }],
    ['helice', { pales: 1 }],
    ['helice', { profil_3d: false }],
    ['helice', { profil_3d: 'oui' }],
    ['helice', { profil3d: true }],
    ['moteur', { profil_3d: true }],
    ['recepteur', { kv: 1900 }],
  ])('refuse des caractéristiques de « %s » mal formées : %j', (categorie, caracteristiques) => {
    expect(accepte(pieceMinimale(categorie, { caracteristiques }))).toBe(false);
  });
});

it.each(['lipo', 'lihv', 'li_ion'])('type de batterie %s : accepté (ticket 041-14b)', (chimie) => {
  expect(accepte(pieceMinimale('batterie', { caracteristiques: { s: 6, chimie } }))).toBe(true);
});

it('hélice de vol 3D : acceptée sur la pièce et sur l’hélice d’un essai (ticket 048)', () => {
  const helice = { diametre_po: 5, pas_po: 3.5, pales: 3, profil_3d: true };
  expect(accepte(pieceMinimale('helice', { caracteristiques: helice }))).toBe(true);
  expect(accepte(moteurFictif({}, { poussee: [tableauFictif({ helice })] }))).toBe(true);
});

describe('réserves (ADR 0005)', () => {
  const avecReserves = (reserves: unknown) =>
    moteurFictif({ source: { type: 'mesure_porteur', verifie_le: '2026-12-01', reserves } });

  it('accepte plusieurs codes connus', () => {
    expect(champsRefuses(avecReserves(['s_max_deduit', 'courant_bref']))).toEqual([]);
  });

  it.each([
    ['liste vide', [], 'source.reserves'],
    ['code en double', ['s_max_deduit', 's_max_deduit'], 'source.reserves'],
    ['code inconnu', ['poids_incertain'], 'source.reserves.0'],
  ])('refuse : %s', (_cas, reserves, champ) => {
    expect(champsRefuses(avecReserves(reserves))).toEqual([champ]);
  });
});

describe('rôles intégrés refusés (ADR 0011)', () => {
  it.each([
    ['liste vide', 'fc', { roles_integres: [] }, 'roles_integres'],
    ['liste vide', 'vtx', { roles_integres: [] }, 'roles_integres'],
    ['rôle en double', 'fc', { roles_integres: ['esc', 'esc'] }, 'roles_integres'],
    ['rôle en double', 'vtx', { roles_integres: ['camera', 'camera'] }, 'roles_integres'],
    ['rôle inconnu', 'fc', { roles_integres: ['aimant'] }, 'roles_integres.0'],
    ['rôle impossible pour un FC', 'fc', { roles_integres: ['camera'] }, 'roles_integres.0'],
    ['rôle impossible pour un VTX', 'vtx', { roles_integres: ['recepteur'] }, 'roles_integres.0'],
    ['courant sans rôle intégré', 'fc', { courant_continu_a: 12 }, 'courant_continu_a'],
    ['courant sans ESC intégré', 'fc', { roles_integres: ['vtx'], courant_continu_a: 12 }, 'courant_continu_a'],
    ['format sans caméra intégrée', 'vtx', { format: 'nano' }, 'format'],
    ['rôles sur une pièce qui n’est pas hôte', 'esc', { roles_integres: ['recepteur'] }, ''],
  ])('%s (%s) : %j', (_cas, categorie, caracteristiques, champ) => {
    const chemin = ['caracteristiques', champ].filter(Boolean).join('.');
    expect(champsRefuses(pieceMinimale(categorie, { caracteristiques }))).toEqual([chemin]);
  });
});

describe('fichier', () => {
  it.each(['2026.12', '2026.13.1', '2026-12-01', ''])('refuse la version « %s »', (versionCatalogue) => {
    expect(schemaFichierCatalogue.safeParse({ versionCatalogue, pieces: [] }).success).toBe(false);
  });
});
