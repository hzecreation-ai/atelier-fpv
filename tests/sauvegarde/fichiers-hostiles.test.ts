/** Fichiers abîmés, étrangers ou piégés : tous refusés avant toute écriture (`analyserSauvegarde` ne reçoit pas la base). */
import { i18n } from '@/i18n';
import { aCleEnDouble } from '@/sauvegarde/controle';
import { TAILLE_MAX, VERSION_FORMAT } from '@/sauvegarde/format';
import { analyserSauvegarde } from '@/sauvegarde/import';

import reference from './reference-v1.json';

type Fichier = typeof reference;
const TEXTE = JSON.stringify(reference);

/** Refus du fichier de référence après une modification. */
function refusApres(modifier: (fichier: Fichier) => unknown) {
  const fichier = structuredClone(reference);
  modifier(fichier);
  return refusDe(JSON.stringify(fichier));
}
function refusDe(texte: string) {
  const analyse = analyserSauvegarde(texte);
  if (analyse.valide) return null;
  // Chaque refus a un texte, entièrement rempli.
  const { cle } = analyse.refus;
  const message = String(i18n.t(cle as never, ('parametres' in analyse.refus ? analyse.refus.parametres : {}) as never));
  expect(i18n.exists(cle)).toBe(true);
  expect(message).not.toMatch(/\{\{|undefined/);
  return analyse.refus;
}
const refus = (motif: string) => ({ cle: `sauvegarde.refus.${motif}` });
const invalide = (table: string, ligne: number, champ: string) => ({
  cle: 'sauvegarde.refus.donnee_invalide',
  parametres: { table, ligne, champ },
});
/** Remplace une valeur dans le texte, pour ce que `JSON.stringify` ne sait pas écrire. */
function remplacer(de: string, par: string) {
  expect(TEXTE).toContain(de);
  return TEXTE.replace(de, () => par);
}

it('le fichier de référence est valable, avec ou sans marque d’ordre des octets, et mis en page', () => {
  expect(refusDe(TEXTE)).toBeNull();
  expect(refusDe(`\uFEFF${TEXTE}`)).toBeNull();
  expect(refusDe(JSON.stringify(reference, null, 2))).toBeNull();
});

describe('fichier illisible ou étranger', () => {
  it('tronqué, à n’importe quel endroit', () => {
    for (let fin = 0; fin < TEXTE.length; fin += 97) expect(refusDe(TEXTE.slice(0, fin))).toEqual(refus('illisible'));
    expect(refusDe(TEXTE.slice(0, -1))).toEqual(refus('illisible'));
  });

  it.each(['null', '[]', '3', '"texte"', '{}', '{"format":"autre"}', '{"format":["atelier-fpv-sauvegarde"]}', '{"__proto__":{"format":"atelier-fpv-sauvegarde"}}'])(
    'd’une autre appli : %s',
    (texte) => expect(refusDe(texte)).toEqual(refus('autre_appli')),
  );

  it('trop gros : refusé sans être lu', () => {
    const lecture = jest.spyOn(JSON, 'parse');
    const analyse = analyserSauvegarde(' '.repeat(TAILLE_MAX + 1));
    expect(lecture).not.toHaveBeenCalled();
    lecture.mockRestore();
    expect(analyse).toEqual({ valide: false, refus: refus('trop_gros') });
  });

  it('imbrication démesurée', () => {
    const profond = '['.repeat(5000) + ']'.repeat(5000);
    expect(refusDe(remplacer('"photos":{', `"piege":${profond},"photos":{`))).toEqual(refus('illisible'));
  });
});

describe('version', () => {
  it('plus récente : demande de mettre l’appli à jour, même si le contenu a changé de forme', () => {
    const fichier = { format: reference.format, versionFormat: VERSION_FORMAT + 1, nouveau: true };
    expect(refusDe(JSON.stringify(fichier))).toEqual(refus('version_recente'));
  });

  it.each([0, -1, 1.5, '1', null, undefined, 1e300])('inconnue : %s', (versionFormat) => {
    expect(refusApres((f) => Object.assign(f, { versionFormat }))).toEqual(refus('illisible'));
  });

  it('plus ancienne : convertie étape par étape, puis validée en entier', () => {
    const migrations = {
      1: (f: Record<string, unknown>) => ({ ...f, versionAppli: `${f.versionAppli}+1` }),
      2: (f: Record<string, unknown>) => ({ ...f, versionAppli: `${f.versionAppli}+2` }),
    };
    const analyse = analyserSauvegarde(TEXTE, { version: 3, migrations });
    expect(analyse).toMatchObject({ valide: true, sauvegarde: { versionFormat: 3, versionAppli: '0.1.0+1+2' } });

    const fautive = { 1: (f: Record<string, unknown>) => ({ ...f, donnees: {} }) };
    expect(analyserSauvegarde(TEXTE, { version: 2, migrations: fautive })).toEqual({ valide: false, refus: refus('illisible') });
    const enErreur = { 1: () => { throw new TypeError('forme inattendue'); } };
    expect(analyserSauvegarde(TEXTE, { version: 2, migrations: enErreur })).toEqual({ valide: false, refus: refus('illisible') });
  });
});

describe('structure', () => {
  it.each<[string, (f: Fichier) => unknown]>([
    ['table absente', (f) => Reflect.deleteProperty(f.donnees, 'cycles')],
    ['table inconnue', (f) => Object.assign(f.donnees, { crashs: [] })],
    ['table qui n’est pas une liste', (f) => Object.assign(f.donnees, { cycles: {} })],
    ['champ inconnu à la racine', (f) => Object.assign(f, { bonus: 1 })],
    ['date d’export impossible', (f) => Object.assign(f, { exporteLe: '2026-02-30T00:00:00Z' })],
    ['photos absentes', (f) => Reflect.deleteProperty(f, 'photos')],
    ['photo d’un quad absent', (f) => Object.assign(f.photos, { inconnu: Object.values(f.photos)[0] })],
    ['photo dont la clé est un chemin', (f) => Object.assign(f.photos, { '../../x': Object.values(f.photos)[0] })],
    ['photo qui n’est pas un JPEG', (f) => Object.assign(f.photos, { [Object.keys(f.photos)[0]]: 'PHN2Zz4=' })],
  ])('%s', (_cas, modifier) => expect(refusApres(modifier)).toEqual(refus('illisible')));

  it('clé en double, y compris écrite avec un échappement', () => {
    expect(refusDe(remplacer('"cycles":[', '"cycles":[],"cycles":['))).toEqual(refus('illisible'));
    expect(refusDe(remplacer('"etat":"bonne"', '"etat":"gonflee","\\u0065tat":"bonne"'))).toEqual(refus('illisible'));
  });

  it('reconnaît une clé en double sans se tromper sur les textes', () => {
    expect(aCleEnDouble('{"a":{"b":1},"c":[{"b":1},{"b":2}],"d":"a","e":["a","a"]}')).toBe(false);
    expect(aCleEnDouble('{"a":"\\"a\\":\\\\","b":"{\\"b\\":1,\\"b\\":2}"}')).toBe(false);
    expect(aCleEnDouble('{"a\\\\":1, "x":[{}], "a\\\\" \n\t: 2}')).toBe(true);
  });

  it('`__proto__` refusé partout, sans toucher aux prototypes', () => {
    const piege = '"__proto__":{"pirate":true},';
    for (const debut of ['"donnees":{', '"photos":{', '"instantane":{', '"caracteristiques":{']) {
      expect(refusDe(remplacer(debut, debut + piege))).toEqual(refus('illisible'));
    }
    expect(refusDe(remplacer('"photos":{', `"photos":{"\\u005f_proto__":{},`))).toEqual(refus('illisible'));
    expect(({} as Record<string, unknown>).pirate).toBeUndefined();
  });
});

describe('lignes', () => {
  it.each<[string, (f: Fichier) => unknown, ReturnType<typeof invalide>]>([
    ['mauvais type', (f) => Object.assign(f.donnees.batteries[1], { s: '6' }), invalide('batteries', 2, 's')],
    ['ligne nulle', (f) => (f.donnees.builds as unknown[]).push(null), invalide('builds', 3, '?')],
    ['champ inconnu', (f) => Object.assign(f.donnees.builds[0], { '<b>x</b>': 1 }), invalide('builds', 1, '?')],
    ['champ absent', (f) => Reflect.deleteProperty(f.donnees.quads[0], 'notes'), invalide('quads', 1, 'notes')],
    ['code de batterie trop court', (f) => Object.assign(f.donnees.batteries[0], { code: 'ABC' }), invalide('batteries', 1, 'code')],
    ['code avec un caractère interdit', (f) => Object.assign(f.donnees.batteries[0], { code: 'ABCDEFG0' }), invalide('batteries', 1, 'code')],
    ['code en double', (f) => Object.assign(f.donnees.batteries[1], { code: f.donnees.batteries[0].code }), invalide('batteries', 2, 'code')],
    ['identifiant en double', (f) => f.donnees.cycles.push(f.donnees.cycles[0]), invalide('cycles', 3, 'id')],
    ['identifiant dangereux', (f) => Object.assign(f.donnees.quads[0], { id: '../../x' }), invalide('quads', 1, 'id')],
    ['association en double', (f) => f.donnees.batteriesQuads.push(f.donnees.batteriesQuads[0]), invalide('batteriesQuads', 3, 'quad_id')],
    ['réglage en double', (f) => f.donnees.reglages.push(f.donnees.reglages[0]), invalide('reglages', 3, 'cle')],
    ['deux moteurs dans un build', (f) => f.donnees.buildPieces.push({ ...f.donnees.buildPieces[1], id: 'autre' }), invalide('buildPieces', 5, 'role')],
    ['deux moteurs dans un quad', (f) => f.donnees.quadPieces.push({ ...f.donnees.quadPieces[2], id: 'autre' }), invalide('quadPieces', 4, 'role')],
    ['caractéristiques d’une autre catégorie', (f) => Object.assign(f.donnees.piecesPerso[0], { categorie: 'vtx' }), invalide('piecesPerso', 1, 'caracteristiques')],
    ['catégorie héritée des objets', (f) => Object.assign(f.donnees.piecesPerso[0], { categorie: 'constructor' }), invalide('piecesPerso', 1, 'categorie')],
    ['pièce sans poids ni origine', (f) => Object.assign(f.donnees.piecesPerso[0], { poids_g: null }), invalide('piecesPerso', 1, 'poids_g')],
    ['référence à moitié remplie', (f) => Object.assign(f.donnees.buildPieces[1], { ref_type: null }), invalide('buildPieces', 2, 'ref_id')],
    ['pièce sans référence', (f) => Object.assign(f.donnees.quadPieces[1], { ref_type: null, ref_id: null }), invalide('quadPieces', 2, 'ref_id')],
    ['historique vide', (f) => Object.assign(f.donnees.quadHistorique[0], { piece_retiree: null, piece_posee: null }), invalide('quadHistorique', 1, 'piece_posee')],
    ['instantané au poids en texte', (f) => Object.assign(f.donnees.quadPieces[0], { instantane: { poids_g: '12' } }), invalide('quadPieces', 1, 'instantane')],
    ['date en texte libre', (f) => Object.assign(f.donnees.cycles[0], { date: 'hier' }), invalide('cycles', 1, 'date')],
  ])('%s', (_cas, modifier, attendu) => expect(refusApres(modifier)).toEqual(attendu));

  it.each([
    ['buildPieces', 'build_id'],
    ['quads', 'build_origine_id'],
    ['quadPieces', 'quad_id'],
    ['quadHistorique', 'quad_id'],
    ['cycles', 'batterie_id'],
    ['cycles', 'quad_id'],
    ['batteriesQuads', 'batterie_id'],
    ['batteriesQuads', 'quad_id'],
    ['resistancesInternes', 'batterie_id'],
    ['evenementsBatteries', 'batterie_id'],
  ] as const)('renvoi vers une ligne absente : %s.%s', (table, champ) => {
    expect(refusApres((f) => Object.assign(f.donnees[table][0], { [champ]: 'absent' }))).toEqual(invalide(table, 1, champ));
  });

  it.each(['buildPieces', 'quadPieces'] as const)('renvoi vers une pièce perso absente : %s', (table) => {
    expect(refusApres((f) => Object.assign(f.donnees[table][1], { ref_type: 'perso', ref_id: 'absente' }))).toEqual(
      invalide(table, 2, 'ref_id'),
    );
  });

  it('accepte une pièce du catalogue inconnue : la fiche peut venir d’un catalogue plus récent', () => {
    expect(refusApres((f) => Object.assign(f.donnees.quadPieces[1], { ref_type: 'catalogue', ref_id: 'piece-future' }))).toBeNull();
  });

  it('état inconnu : message dédié', () => {
    expect(refusApres((f) => Object.assign(f.donnees.batteries[1], { etat: 'neuve' }))).toEqual({
      cle: 'sauvegarde.refus.etat_inconnu',
      parametres: { table: 'batteries', ligne: 2, champ: 'etat' },
    });
    const ligne = reference.donnees.evenementsBatteries.findIndex((e) => e.type === 'etat') + 1;
    expect(refusApres((f) => Object.assign(f.donnees.evenementsBatteries[ligne - 1], { valeur: 'neuve' }))).toEqual({
      cle: 'sauvegarde.refus.etat_inconnu',
      parametres: { table: 'evenementsBatteries', ligne, champ: 'valeur' },
    });
  });

  it('nombres : NaN et Infinity ne sont pas du JSON, 1e999 est infini', () => {
    const poids = '"poids_g":198.4';
    expect(refusDe(remplacer(poids, '"poids_g":NaN'))).toEqual(refus('illisible'));
    expect(refusDe(remplacer(poids, '"poids_g":Infinity'))).toEqual(refus('illisible'));
    expect(refusDe(remplacer(poids, '"poids_g":1e999'))).toEqual(refus('illisible'));
    expect(refusDe(remplacer('"ancien_champ":[1', '"ancien_champ":[-1e999'))).toEqual(refus('illisible'));
    expect(refusDe(remplacer(poids, '"poids_g":-1'))).toEqual(invalide('batteries', 1, 'poids_g'));
  });
});
