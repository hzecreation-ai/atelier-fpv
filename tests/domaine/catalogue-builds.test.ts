/**
 * Trois quads 5 pouces faits de pièces du catalogue livré (ticket 006), avec trois moteurs
 * différents. Poids, poussée et courant attendus sont calculés à la main depuis les fiches des
 * fabricants : une donnée changée par erreur dans le catalogue fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';

function buildDuCatalogue(nom: string, ids: readonly string[]): BuildResolu {
  return {
    id: nom,
    nom,
    lignes: ids.map((id) => {
      const piece = chargerCatalogue().pieceParId(id);
      if (!piece) throw new Error(`Pièce absente du catalogue : ${id}`);
      // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
      return { role: piece.categorie, quantite: 1, piece } as LigneBuild;
    }),
  };
}

const BLACKBIRD = buildDuCatalogue('BlackBird V4 6S', [
  'chassis-axisflying-manta-5', 'moteur-axisflying-blackbird-v4-2307-3-1960kv', 'helice-gemfan-hurricane-mck-51466-3-v2',
  'esc-geprc-taker-h60-bls-60a-4-en-1', 'fc-geprc-gep-f722-hd-v2', 'batterie-tattu-r-line-v6-6s-1480-160c',
  'camera-foxeer-micro-toothless-3', 'vtx-geprc-maten-5-8g-1-6w', 'recepteur-geprc-elrs-nano-2-4g-pa100',
]);
const AF2207_5 = buildDuCatalogue('AF2207.5 6S lourd', [
  'chassis-iflight-nazgul-evoque-f5-v3', 'moteur-axisflying-af2207-5-1960kv', 'helice-hqprop-juicy-j40-5-1x4x3',
  'esc-iflight-blitz-e55r-4-en-1', 'fc-iflight-borg-f7-mini', 'batterie-tattu-r-line-v6-st-6s-1600-160c',
  'camera-foxeer-mini-cat-4', 'vtx-geprc-maten-5-8g-3w-pro-v2', 'recepteur-iflight-elrs-diversity-2-4g-250mw',
]);
const XING_E_4S = buildDuCatalogue('XING-E Pro 4S', [
  'chassis-tbs-source-one-v6-5po', 'moteur-iflight-xing-e-pro-2207-2450kv', 'helice-hqprop-racing-r31-5-1x3-1x3',
  'esc-speedybee-bls-50a-30x30-4-en-1', 'fc-speedybee-f405-v3-30x30', 'batterie-tattu-r-line-v5-4s-1300-150c',
  'camera-hdzero-micro-v3', 'vtx-hdzero-freestyle-v2', 'recepteur-tbs-elrs-es4',
]);

// Courant : droite entre (0 g, 0 A) et la première mesure du tableau, plus haute que poids ÷ 4.
describe('quads complets du catalogue', () => {
  it.each<[string, BuildResolu, { poids_g: number; poussee_g: number; courant_a: number; minutes: number }]>([
    // 133 + 4 × 34,74 + 4 × 4,2 + 14,9 + 8,1 + 212 + 8,5 + 17,5 + 0,7 ; 4 × 1856 g ;
    // 3,94 × 137,615 ÷ 374,6 ; 1,184 Ah ÷ (× 4 × 2) × 60
    [BLACKBIRD.nom, BLACKBIRD, { poids_g: 550.46, poussee_g: 7424, courant_a: 1.44742, minutes: 6.1351 }],
    // 256 + 4 × 33,9 + 4 × 3,4 + 15,3 + 6,9 + 240 + 11,8 + 35,6 + 3,3 ; 4 × 1041 g ;
    // 4,5 × 179,525 ÷ 182 ; 1,28 Ah. Temps court : essai du fabricant bien moins favorable.
    [AF2207_5.nom, AF2207_5, { poids_g: 718.1, poussee_g: 4164, courant_a: 4.43880, minutes: 2.1627 }],
    // 136,5 + 4 × 33,8 + 4 × 4,2 + 13,8 + 9,6 + 156 + 7,5 + 22,3 + 0,76 ; 4 × 1391 g ;
    // 7,33 × 124,615 ÷ 483 ; 1,04 Ah
    [XING_E_4S.nom, XING_E_4S, { poids_g: 498.46, poussee_g: 5564, courant_a: 1.89116, minutes: 4.1245 }],
  ])('%s', (_nom, build, attendu) => {
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(attendu.poids_g, 6);
    expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo(attendu.poussee_g / attendu.poids_g, 4);
    expect(courantStationnaire(build)).toMatchObject({ lecture: 'sous_tableau', manquants: [] });
    expect(courantStationnaire(build).valeur).toBeCloseTo(attendu.courant_a, 4);
    expect(tempsVol(build, 'freestyle').valeur).toBeCloseTo(attendu.minutes, 3);
  });
});
