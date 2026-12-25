/**
 * Trois quads 3,5 pouces faits de pièces du catalogue livré (ticket 007). Poids, poussée et courant
 * attendus sont calculés à la main depuis les fiches des fabricants : une donnée changée par erreur
 * dans le catalogue fait échouer le test.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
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

const LEGER_4S = buildDuCatalogue('E3 1404 4S, ESC et FC séparés', [
  'chassis-iflight-aos-3-5-v5-1', 'moteur-emax-e3-1404-3700kv', 'helice-hqprop-durable-t3-5x2-5x3',
  'esc-speedybee-blheli-s-35a-mini-4-en-1', 'fc-axisflying-argus-mini-f7', 'batterie-tattu-r-line-4s-650-95c',
  'camera-foxeer-micro-razer', 'vtx-iflight-borg-race-200mw', 'recepteur-geprc-elrs-nano',
]);
// Récepteur intégré au FC, caméra intégrée à l'unité DJI.
const FREESTYLE_6S = buildDuCatalogue('C224 2750KV 6S, 3,6 pouces', [
  'chassis-axisflying-manta-3-6-squashed-x', 'moteur-axisflying-c224-2750kv', 'helice-gemfan-hurricane-3630-3',
  'esc-axisflying-argus-mini-55a-4-en-1', 'fc-iflight-borg-mini-f7-rx', 'batterie-tattu-r-line-v5-6s-1050-150c',
  'vtx-dji-o4-air-unit-pro',
]);
// ESC intégré à la carte AIO, caméra intégrée à l'unité DJI.
const CINEWHOOP_AIO = buildDuCatalogue('C206 V1 6S, cinewhoop AIO', [
  'chassis-geprc-cl35-v3', 'moteur-axisflying-c206-v1-1960kv', 'helice-gemfan-d90-3',
  'fc-geprc-taker-f722-aio-45a-32bit', 'batterie-tbs-graphene-6s-850-80c', 'vtx-dji-o4-air-unit-pro',
  'recepteur-geprc-elrs-nano',
]);

const niveaux = (build: BuildResolu) =>
  Object.fromEntries(controlerCompatibilite(build).map(({ controle, niveau }) => [controle, niveau]));

const TOUT_OK = {
  helice: 'ok', entraxe_moteur: 'ok', entraxe_pile: 'ok', esc: 'ok', elements: 'ok', kv: 'ok', camera: 'ok', decharge: 'ok',
};

// Courant : droite entre (0 g, 0 A) et la première mesure du tableau, plus haute que poids ÷ 4.
describe('quads 3,5 pouces complets du catalogue', () => {
  it.each<[string, BuildResolu, { poids_g: number; poussee_g: number; courant_a: number; minutes: number }]>([
    // 81 + 4 × 9,9 + 4 × 1,55 + 7 + 5 + 82 + 4,5 + 3,5 + 0,6 ; 4 × 420 g ;
    // 1,78 × 57,35 ÷ 112 ; 0,52 Ah ÷ (× 4 × 2) × 60
    [LEGER_4S.nom, LEGER_4S, { poids_g: 229.4, poussee_g: 1680, courant_a: 0.91146, minutes: 4.2789 }],
    // 120 + 4 × 23,5 + 4 × 2,3 + 11 + 6,8 + 186 + 32 ; 4 × 1294,38 g ; 2,85 × 114,75 ÷ 201,65 ; 0,84 Ah
    [FREESTYLE_6S.nom, FREESTYLE_6S, { poids_g: 459, poussee_g: 5177.52, courant_a: 1.62181, minutes: 3.8846 }],
    // 126,8 + 4 × 22 + 4 × 2,3 + 9,2 + 147 + 32 + 0,6 ; 4 × 869 g ; 3,13 × 103,2 ÷ 217 ; 0,68 Ah
    [CINEWHOOP_AIO.nom, CINEWHOOP_AIO, { poids_g: 412.8, poussee_g: 3476, courant_a: 1.48855, minutes: 3.4261 }],
  ])('%s', (_nom, build, attendu) => {
    expect(poidsTotal(build).avecBatterie).toMatchObject({ manquants: [] });
    expect(poidsTotal(build).avecBatterie.valeur).toBeCloseTo(attendu.poids_g, 6);
    expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo(attendu.poussee_g / attendu.poids_g, 4);
    expect(courantStationnaire(build)).toMatchObject({ lecture: 'sous_tableau', manquants: [] });
    expect(courantStationnaire(build).valeur).toBeCloseTo(attendu.courant_a, 4);
    expect(tempsVol(build, 'freestyle').valeur).toBeCloseTo(attendu.minutes, 3);
  });

  it('4S et 6S : les 8 contrôles sont ok', () => {
    expect(niveaux(LEGER_4S)).toEqual(TOUT_OK);
    expect(niveaux(FREESTYLE_6S)).toEqual(TOUT_OK);
  });

  it('cinewhoop AIO : seule la batterie est trop juste (68 A pour 79,6 A)', () => {
    expect(niveaux(CINEWHOOP_AIO)).toEqual({ ...TOUT_OK, decharge: 'orange' });
    const decharge = controlerCompatibilite(CINEWHOOP_AIO).find((r) => r.controle === 'decharge');
    expect(decharge?.message.parametres).toMatchObject({ batterie_a: 68, moteurs_a: 79.6 });
  });
});

// Essai publié avec cette hélice : 17,22 A en 2S. En 4S, le courant dépasse sans doute les 19,8 A de la fiche.
it.failing('BUG-008 : 6000KV en 4S, un ESC de 35 A n’est pas « ok »', () => {
  const build = buildDuCatalogue('E3 1404 6000KV 4S', [
    'chassis-iflight-aos-3-5-v5-1', 'moteur-emax-e3-1404-6000kv', 'helice-hqprop-durable-t3-5x2-5x3',
    'fc-geprc-taker-f722-aio-35a-32bit', 'batterie-tattu-r-line-4s-650-95c',
  ]);
  expect(niveaux(build).esc).not.toBe('ok');
});
