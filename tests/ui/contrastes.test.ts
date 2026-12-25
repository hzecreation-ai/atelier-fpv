/**
 * @jest-environment node
 *
 * Contrastes calculés d'après les jetons (formule WCAG 2.x) : seuils du ticket 012,
 * et valeurs annoncées par le tableau §3.2 de docs/design/identite.md.
 */
import { APPARENCES, JETONS, type Couleur } from '@/ui/theme/jetons';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

function luminance(hexa: string): number {
  const [r, v, b] = [1, 3, 5].map((debut) => {
    const canal = parseInt(hexa.slice(debut, debut + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

const SEUILS: [minimum: number, dessus: Couleur[], dessous: Couleur[]][] = [
  [7, ['texte'], ['fond', 'surface', 'surface2', 'trait']],
  [7, ['fond'], ['texte']],
  [7, ['surPlein'], ['rouge', 'gris']],
  [4.5, ['texte2'], ['fond', 'surface', 'surface2']],
  [4.5, ['surAccent'], ['accent', 'accentAppui']],
  [4.5, ['accent', 'rouge', 'orange', 'vert', 'gris'], ['fond', 'surface']],
  [3, ['bordure'], ['fond', 'surface']],
];
const PAIRES = SEUILS.flatMap(([minimum, dessus, dessous]) =>
  dessus.flatMap((a) => dessous.map((b) => [a, b, minimum] as const)),
);

it('formule : noir sur blanc 21:1, gris #767676 sur blanc 4,54:1', () => {
  expect(contraste('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  expect(contraste('#767676', '#FFFFFF')).toBeCloseTo(4.54, 2);
});

describe.each(APPARENCES)('thème %s', (apparence) => {
  const { couleurs } = JETONS[apparence];
  it.each(PAIRES)('%s sur %s : au moins %d:1', (dessus, dessous, minimum) => {
    expect(contraste(couleurs[dessus], couleurs[dessous])).toBeGreaterThanOrEqual(minimum);
  });
});

it('le tableau §3.2 annonce toutes ces paires, au dixième près', () => {
  const identite = readFileSync(`${process.cwd()}/docs/design/identite.md`, 'utf8');
  const section = identite.slice(identite.indexOf('### 3.2'), identite.indexOf('### 3.3'));
  const lignes = [...section.matchAll(/^\| `(\w+)`[^|]*? sur `(\w+)`[^|]*\| ([\d,]+):1 \| ([\d,]+):1 \|/gm)];
  expect(lignes.map(([, a, b]) => `${a}/${b}`).sort()).toEqual(PAIRES.map(([a, b]) => `${a}/${b}`).sort());
  for (const [, dessus, dessous, ...annonces] of lignes) {
    APPARENCES.forEach((apparence, i) => {
      const { couleurs } = JETONS[apparence];
      const calcule = contraste(couleurs[dessus as Couleur], couleurs[dessous as Couleur]);
      expect(Math.abs(calcule - Number(annonces[i].replace(',', '.')))).toBeLessThanOrEqual(0.051);
    });
  }
});
