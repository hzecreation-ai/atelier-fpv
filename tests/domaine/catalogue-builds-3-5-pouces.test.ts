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
  'esc-hakrc-bls-35a-4-en-1', 'fc-axisflying-argus-mini-f7', 'batterie-tattu-r-line-4s-650-95c',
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
    // 81 + 4 × 9,9 + 4 × 1,55 + 6,1 + 5 + 82 + 4,5 + 3,5 + 0,6 ; 4 × 420 g ;
    // 1,78 × 57,125 ÷ 112 ; 0,52 Ah ÷ (× 4 × 2) × 60
    [LEGER_4S.nom, LEGER_4S, { poids_g: 228.5, poussee_g: 1680, courant_a: 0.90788, minutes: 4.29573 }],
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

  it('4S et 6S : les 8 contrôles sont ok, sauf la décharge si le taux de la batterie est douteux (064)', () => {
    expect(niveaux(LEGER_4S)).toEqual(TOUT_OK);
    expect(niveaux(FREESTYLE_6S)).toEqual({ ...TOUT_OK, decharge: 'non_verifie' });
    // Même quad, avec une batterie dont la page écrit « continu ».
    const batterie = chargerCatalogue().pieceParId('batterie-cnhl-ultra-black-6s-1050-150c')!;
    const lignes = FREESTYLE_6S.lignes.map((l) => (l.role === 'batterie' ? ({ ...l, piece: batterie } as LigneBuild) : l));
    expect(niveaux({ ...FREESTYLE_6S, lignes })).toEqual(TOUT_OK);
  });

  it('cinewhoop AIO : ESC non vérifié, « 45A » sans « par moteur » (BUG-011) ; batterie un peu juste (68 A pour 79,6 A, soit 85 %)', () => {
    expect(niveaux(CINEWHOOP_AIO)).toEqual({ ...TOUT_OK, esc: 'non_verifie', decharge: 'non_verifie' }); // orange avant le palier du ticket 062
    const decharge = controlerCompatibilite(CINEWHOOP_AIO).find((r) => r.controle === 'decharge');
    expect(decharge?.message).toMatchObject({ cle: 'cal.decharge.proche', parametres: { batterie_a: 68, moteurs_a: 79.6 } });
  });
});

// BUG-008 : la fiche d'un moteur essayé seulement à moins de S que le build ne donne jamais « ok ».
describe('BUG-008 : exemples du PO', () => {
  const T3_5X2_5X3 = 'helice-hqprop-durable-t3-5x2-5x3';

  /** ESC et batterie aux valeurs de l'exemple, le reste vient du catalogue. */
  function controler(controle: 'esc' | 'decharge', moteur: string, helice: string, s: number, esc_a = 35) {
    const { lignes, ...build } = buildDuCatalogue(`${moteur}, ${s}S`, [moteur, helice]);
    const resultat = controlerCompatibilite({
      ...build,
      lignes: [
        ...lignes,
        { role: 'esc', quantite: 1, piece: { id: 'esc', categorie: 'esc', nom: 'ESC', caracteristiques: { courant_continu_a: esc_a } } } as LigneBuild,
        { role: 'batterie', quantite: 1, piece: { id: 'batterie', categorie: 'batterie', nom: 'Batterie', caracteristiques: { s, capacite_mah: 850, c: 95 } } } as LigneBuild,
      ],
    }).find((r) => r.controle === controle);
    if (!resultat) throw new Error(`Contrôle absent : ${controle}`);
    return resultat;
  }

  it.each<[moteur: string, helice: string, s: number, esc_a: number, niveau: string, courant_a: number | null]>([
    ['moteur-emax-e3-1404-4800kv', T3_5X2_5X3, 4, 15, 'rouge', 16.9],
    ['moteur-emax-e3-1404-4800kv', T3_5X2_5X3, 4, 20, 'orange', 16.9],
    ['moteur-emax-e3-1404-4800kv', T3_5X2_5X3, 4, 35, 'non_verifie', null],
    ['moteur-emax-e3-1404-6000kv', T3_5X2_5X3, 4, 35, 'non_verifie', null],
    ['moteur-emax-e3-1404-6000kv', 'helice-gemfan-hurricane-3520-3', 4, 35, 'non_verifie', null],
    ['moteur-emax-e3-1404-6000kv', T3_5X2_5X3, 3, 35, 'non_verifie', null],
    ['moteur-emax-e3-1404-4800kv', T3_5X2_5X3, 3, 35, 'ok', 16.17],
    ['moteur-axisflying-c224-2750kv', 'helice-gemfan-hurricane-3630-3', 5, 45, 'ok', 34],
    ['moteur-geprc-speedx2-2207e-1960kv', 'helice-hqprop-juicy-j40-5-1x4x3', 6, 55, 'ok', 44.57],
  ])('contrôle 4 : %s, %s, %iS, ESC %i A : %s', (moteur, helice, s, esc_a, niveau, courant_a) => {
    const { niveau: obtenu, message, complements } = controler('esc', moteur, helice, s, esc_a);
    expect(obtenu).toBe(niveau);
    if (courant_a !== null) {
      expect(message.parametres).toEqual({ esc: esc_a, moteur: courant_a });
    }
    // Une alerte sur un minimum le dit, avec le texte déjà fixé par le PO.
    expect(complements.some((c) => c.cle === 'cal.esc.source_partielle')).toBe(niveau === 'rouge' || niveau === 'orange');
  });

  it('contrôle 8 : 6000KV en 4S, 80,75 A pour 79,2 A au moins', () => {
    expect(controler('decharge', 'moteur-emax-e3-1404-6000kv', T3_5X2_5X3, 4)).toMatchObject({
      niveau: 'non_verifie', manquants: [{ donnee: 'courant_max_a' }],
    });
  });

  it('build complet, ESC de 35 A et batterie du catalogue', () => {
    const build = buildDuCatalogue('E3 1404 6000KV 4S', [
      'chassis-iflight-aos-3-5-v5-1', 'moteur-emax-e3-1404-6000kv', T3_5X2_5X3,
      'esc-hakrc-bls-35a-4-en-1', 'fc-axisflying-argus-mini-f7', 'batterie-tattu-r-line-4s-650-95c',
    ]);
    // Le courant de l'ESC est prouvé : seul celui du moteur manque.
    expect(controlerCompatibilite(build).find((r) => r.controle === 'esc')).toMatchObject({
      niveau: 'non_verifie', manquants: [{ role: 'moteur', donnee: 'courant_max_a' }],
    });
  });
});
