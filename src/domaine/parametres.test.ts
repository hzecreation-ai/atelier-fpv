import {
  CAPACITE_UTILISABLE,
  ECART_MAX_HELICE,
  FACTEURS_STYLE_VOL,
  MARGE_TEMPS_VOL,
  NOMBRE_MOTEURS,
  PUISSANCE_VOL_CALME_W_PAR_KG,
  SEUILS_POUSSEE_POIDS,
  TENSION_NOMINALE_ELEMENT_V,
} from './parametres';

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

  it('compte 4 moteurs et garde les seuils poussée/poids 2, 3, 5 et 8 (décision A5)', () => {
    expect(NOMBRE_MOTEURS).toBe(4);
    expect(SEUILS_POUSSEE_POIDS).toEqual({ juste_des: 2, tranquille_des: 3, freestyle_des: 5, freestyle_jusqua: 8 });
  });

  it('garde les valeurs du temps de vol à confirmer par le PO (ticket 003)', () => {
    expect(MARGE_TEMPS_VOL).toEqual({ tableau: 0.15, repli: 0.5 });
    expect(PUISSANCE_VOL_CALME_W_PAR_KG).toBe(170);
    expect(TENSION_NOMINALE_ELEMENT_V).toBe(3.7);
  });

  it('limite la poussée approchée à 4 % de diamètre et 15 % de pas (besoins §7)', () => {
    expect(ECART_MAX_HELICE).toEqual({ diametre_po: 0.04, pas_po: 0.15 });
  });
});
