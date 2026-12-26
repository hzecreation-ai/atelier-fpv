import { agrandissementMax, TYPOGRAPHIE, type VarianteTexte } from './jetons';

const taille = (variante: VarianteTexte, fontScale: number) =>
  TYPOGRAPHIE[variante].fontSize * Math.min(fontScale, agrandissementMax(variante, fontScale) ?? fontScale);
/** Police du téléphone, de 1 à 3,5. */
const POLICES = Array.from({ length: 51 }, (_, i) => 1 + i / 20);

it('titre > titre de section > texte courant, à toutes les tailles', () => {
  for (const police of POLICES) {
    expect(taille('titre', police)).toBeGreaterThan(taille('titreSection', police));
    expect(taille('titreSection', police)).toBeGreaterThan(taille('corps', police));
  }
});

it('jusqu’à × 1,3, rien n’est réduit ; à × 2, les tailles du designer', () => {
  for (const variante of Object.keys(TYPOGRAPHIE) as VarianteTexte[]) {
    expect(taille(variante, 1.3)).toBeCloseTo(TYPOGRAPHIE[variante].fontSize * 1.3);
  }
  expect([taille('titre', 2), taille('titreSection', 2), taille('corps', 2)].map((t) => Math.round(t * 10) / 10)).toEqual([36.4, 35, 34]);
});

it('texte courant, valeurs et petits textes : aucun plafond', () => {
  for (const variante of ['corps', 'valeur', 'petit'] as const) expect(agrandissementMax(variante, 3.5)).toBeUndefined();
});
