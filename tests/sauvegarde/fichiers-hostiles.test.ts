/** Fichiers illisibles dans leur ensemble, étrangers ou piégés : refusés avant toute écriture (`analyserSauvegarde` ne reçoit pas la base). */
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
  expect(i18n.exists(analyse.refus)).toBe(true);
  return analyse.refus;
}
const refus = (motif: string) => `sauvegarde.refus.${motif}`;
/** Remplace une valeur dans le texte, pour ce que `JSON.stringify` ne sait pas écrire. */
function remplacer(de: string, par: string) {
  expect(TEXTE).toContain(de);
  return TEXTE.replace(de, () => par);
}

it('le fichier de référence est valable, avec ou sans marque d’ordre des octets, et mis en page', () => {
  for (const texte of [TEXTE, `\uFEFF${TEXTE}`, JSON.stringify(reference, null, 2)]) {
    expect(analyserSauvegarde(texte)).toMatchObject({ valide: true, dejaNotes: [], trouves: [] });
  }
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
    ['manques absents', (f) => Reflect.deleteProperty(f, 'manques')],
    ['manques qui ne sont pas une liste', (f) => Object.assign(f, { manques: {} })],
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

it('nombres : NaN et Infinity ne sont pas du JSON, 1e999 est infini', () => {
  const poids = '"poids_g":198.4';
  for (const valeur of ['NaN', 'Infinity', '1e999', '-1e999']) {
    expect(refusDe(remplacer(poids, `"poids_g":${valeur}`))).toEqual(refus('illisible'));
  }
  expect(refusDe(remplacer('"ancien_champ":[1', '"ancien_champ":[-1e999'))).toEqual(refus('illisible'));
});
