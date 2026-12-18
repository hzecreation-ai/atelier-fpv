import { CAPACITE_UTILISABLE, FACTEURS_STYLE_VOL } from './parametres';

describe('parametres', () => {
  it('garde une capacité utilisable de 80 % (besoins §7)', () => {
    expect(CAPACITE_UTILISABLE).toBe(0.8);
  });

  it.each([
    ['calme', 1.2],
    ['freestyle', 2],
    ['course', 3],
  ] as const)('facteur de style « %s » = %s (décision A6)', (style, attendu) => {
    expect(FACTEURS_STYLE_VOL[style]).toBe(attendu);
  });

  it('classe les styles du plus calme au plus nerveux', () => {
    expect(FACTEURS_STYLE_VOL.calme).toBeLessThan(FACTEURS_STYLE_VOL.freestyle);
    expect(FACTEURS_STYLE_VOL.freestyle).toBeLessThan(FACTEURS_STYLE_VOL.course);
  });
});
