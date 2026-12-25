/**
 * Temps de vol de trois quads réalistes, calculés à la main. Le 5 pouces est fait des vraies
 * pièces du catalogue embarqué ; les deux autres ont des valeurs inventées mais plausibles.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { StyleVol } from '@/domaine/parametres';

import { helice, moteur, tableau } from '../jeux/builds';

const IDS_5_POUCES = [
  'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing2-2207-1855kv', 'helice-gemfan-hurricane-51433-3',
  'esc-speedybee-bls-55a-30x30', 'fc-speedybee-f405-v4-30x30', 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
];

const CINQ_POUCES: BuildResolu = {
  id: 'b5', nom: '5 pouces 6S du catalogue',
  lignes: IDS_5_POUCES.map((id) => {
    const piece = chargerCatalogue().pieceParId(id);
    // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
    return { role: piece?.categorie, quantite: 1, piece } as LigneBuild;
  }),
};

/** Quad réduit aux lignes utiles : `reste_g` regroupe tout sauf moteurs, hélices et batterie. */
function quad(
  reste_g: number, moteur_g: number, helice_g: number, dimensions: [number, number, number],
  batterie: { poids_g: number; s: number; capacite_mah: number }, mesures: [number, number, number][],
): BuildResolu {
  const { poids_g, ...caracteristiques } = batterie;
  const points = mesures.map(([gaz_pct, poussee_g, courant_a]) => ({ gaz_pct, poussee_g, courant_a }));
  return {
    id: 'q', nom: 'Quad',
    lignes: [
      { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: reste_g - 1, caracteristiques: {} } },
      { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 1, caracteristiques: {} } },
      { role: 'moteur', quantite: 4, piece: { ...moteur([{ ...tableau(...dimensions, batterie.s, null), points }]), poids_g: moteur_g } },
      { role: 'helice', quantite: 4, piece: { ...helice(...dimensions), poids_g: helice_g } },
      { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo', poids_g, caracteristiques } },
    ],
  };
}

// 90,1 + 4 × 14,2 + 4 × 1,9 + 78,5 = 233 g
const TROIS_POUCES_ET_DEMI = quad(90.1, 14.2, 1.9, [3.5, 2, 3], { poids_g: 78.5, s: 4, capacite_mah: 850 }, [[50, 150, 3], [100, 462, 15]]);
// 9,8 + 4 × 1,45 + 4 × 0,16 + 8,2 = 24,44 g
const WHOOP = quad(9.8, 1.45, 0.16, [1.22, 0.8, 3], { poids_g: 8.2, s: 1, capacite_mah: 300 }, [[50, 8, 0.8], [100, 18.5, 2.6]]);

describe('temps de vol de quads réalistes', () => {
  it.each<[string, BuildResolu, number, number, Record<StyleVol, number>]>([
    // 527,2 ÷ 4 = 131,8 g ; 8,23 × 131,8 ÷ 864 ; 1,04 Ah ÷ (× 4 × style) × 60
    ['5 pouces 6S 1300 mAh', CINQ_POUCES, 527.2, 1.255456, { calme: 10.3548, freestyle: 6.2129, course: 4.1419 }],
    // 58,25 g ; 3 × 58,25 ÷ 150 ; 0,68 Ah
    ['3,5 pouces 4S 850 mAh', TROIS_POUCES_ET_DEMI, 233, 1.165, { calme: 7.2961, freestyle: 4.3777, course: 2.9185 }],
    // 6,11 g ; 0,8 × 6,11 ÷ 8 ; 0,24 Ah
    ['whoop 65 mm 1S 300 mAh', WHOOP, 24.44, 0.611, { calme: 4.91, freestyle: 2.946, course: 1.964 }],
  ])('%s', (_nom, build, poids_g, courant_a, minutes) => {
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(poids_g, 6);
    const courant = courantStationnaire(build);
    expect(courant).toMatchObject({ qualite: 'approchee', explication: { cle: 'cal.courant.sous_tableau' } });
    expect(courant.valeur).toBeCloseTo(courant_a, 5);
    for (const style of ['calme', 'freestyle', 'course'] as const) {
      const temps = tempsVol(build, style);
      expect(temps.qualite).toBe('approchee');
      expect(temps.valeur).toBeCloseTo(minutes[style], 3);
    }
  });
});
