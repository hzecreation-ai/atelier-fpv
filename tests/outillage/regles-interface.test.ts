/**
 * @jest-environment node
 *
 * Garde-fous des écrans (ticket 012) : couleurs et tailles seulement dans `src/ui/theme`,
 * aucun texte en dur, aucune mise en capitales par style.
 */
import * as ts from 'typescript';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readdirSync, readFileSync } = require('fs') as {
  readdirSync(chemin: string, options: { recursive: true; encoding: 'utf8' }): string[];
  readFileSync(chemin: string, format: 'utf8'): string;
};

const COULEUR = /^#[0-9a-f]{3,8}$|\b(rgb|hsl|hwb)a?\(/i;
const PROPRIETE_COULEUR = /color$/i;
const PROPRIETE_TAILLE =
  /^(fontSize|lineHeight|letterSpacing|(min|max)?(width|height)|(padding|margin)\w*|(row|column)?gap|border\w*(Radius|Width)|top|bottom|left|right|size)$/i;
const ATTRIBUT_LU = /^(accessibilityLabel|accessibilityHint|placeholder|title|texte|titre|libelle|valeur|unite|erreur|raisonDesactive)$/;
const MOT = /\p{L}/u;

/** Défauts d'un fichier d'écran, sous la forme « ligne : défaut ». */
function defauts(code: string): string[] {
  const source = ts.createSourceFile('ecran.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const trouves: string[] = [];
  const signaler = (noeud: ts.Node, defaut: string) =>
    trouves.push(`${source.getLineAndCharacterOfPosition(noeud.getStart()).line + 1} : ${defaut}`);

  const visiter = (noeud: ts.Node) => {
    if (ts.isStringLiteralLike(noeud) && COULEUR.test(noeud.text)) signaler(noeud, 'couleur en dur');
    if (ts.isJsxText(noeud) && MOT.test(noeud.text)) signaler(noeud, 'texte en dur');
    if (ts.isJsxExpression(noeud) && !ts.isJsxAttribute(noeud.parent) && noeud.expression) {
      if (ts.isStringLiteralLike(noeud.expression) && MOT.test(noeud.expression.text)) signaler(noeud, 'texte en dur');
    }
    if (ts.isJsxAttribute(noeud) && ATTRIBUT_LU.test(noeud.name.getText()) && noeud.initializer) {
      const valeur = ts.isJsxExpression(noeud.initializer) ? noeud.initializer.expression : noeud.initializer;
      if (valeur && ts.isStringLiteralLike(valeur)) signaler(noeud, 'texte en dur');
    }
    if (ts.isPropertyAssignment(noeud)) {
      const nom = noeud.name.getText();
      const { initializer: valeur } = noeud;
      if (nom === 'textTransform') signaler(noeud, 'mise en capitales');
      if (nom === 'fontWeight') signaler(noeud, 'graisse en dur');
      if (PROPRIETE_COULEUR.test(nom) && ts.isStringLiteralLike(valeur)) signaler(noeud, 'couleur en dur');
      const nombre = ts.isPrefixUnaryExpression(valeur) ? valeur.operand : valeur;
      if (PROPRIETE_TAILLE.test(nom) && ts.isNumericLiteral(nombre) && Number(nombre.text) !== 0) {
        signaler(noeud, 'taille en dur');
      }
    }
    ts.forEachChild(noeud, visiter);
  };
  visiter(source);
  return trouves;
}

const fichiers = ['app', 'src/ui'].flatMap((dossier) =>
  readdirSync(`${process.cwd()}/${dossier}`, { recursive: true, encoding: 'utf8' })
    .map((nom) => `${dossier}/${nom.replace(/\\/g, '/')}`)
    .filter((nom) => /\.tsx?$/.test(nom) && !/\.test\.tsx?$/.test(nom) && !nom.startsWith('src/ui/theme/')),
);

it('trouve bien les fichiers des écrans', () => {
  expect(fichiers).toEqual(expect.arrayContaining(['app/(onglets)/plus/index.tsx', 'src/ui/composants/Bouton.tsx']));
});

it.each(fichiers)('%s', (fichier) => {
  expect(defauts(readFileSync(`${process.cwd()}/${fichier}`, 'utf8'))).toEqual([]);
});

it.each([
  ["const s = { fond: '#FFF' };", 'couleur en dur'],
  ["const s = { color: 'red' };", 'couleur en dur'],
  ["const s = { a: 'rgba(0, 0, 0, 0.5)' };", 'couleur en dur'],
  ['const s = { marginTop: -12 };', 'taille en dur'],
  ['const s = { fontSize: 15 };', 'taille en dur'],
  ["const s = { textTransform: 'uppercase' };", 'mise en capitales'],
  ["const s = { fontWeight: '600' };", 'graisse en dur'],
  ['const e = <Texte>Ajouter</Texte>;', 'texte en dur'],
  ["const e = <Texte>{'Ajouter'}</Texte>;", 'texte en dur'],
  ['const e = <Bouton texte="Ajouter" />;', 'texte en dur'],
])('détecte %s', (code, defaut) => {
  expect(defauts(code)).toEqual([`1 : ${defaut}`]);
});
