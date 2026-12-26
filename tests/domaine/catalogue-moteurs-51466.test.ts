/**
 * Moteurs essayés avec une « 51466 » sans marque (ticket 039). Valeurs relevées par la QA sur les
 * images du fabricant, sans regarder le catalogue : les sommes repèrent un point changé par erreur.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceMoteur } from '@/domaine/modele/piece';

/** Tout le quad sauf les moteurs : 136,5 + 4 × 4,05 + 14,9 + 10,5 + 203 + 4,5 + 7 + 0,6 g. */
const AUTRES_PIECES = [
  'chassis-tbs-source-one-v6-5po', 'helice-gemfan-hurricane-mck-51466-3', 'esc-geprc-taker-h60-bls-60a-4-en-1',
  'fc-speedybee-f405-v4-30x30', 'batterie-tattu-r-line-v6-6s-1300-160c-st', 'camera-foxeer-micro-razer',
  'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
];

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}

function quad(moteur: string, autres: readonly string[] = AUTRES_PIECES): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = [moteur, ...autres].map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return { id: moteur, nom: moteur, lignes };
}

const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((r) => [r.controle, r.niveau]));
const somme = (valeurs: readonly number[]) => valeurs.reduce((total, v) => total + v, 0);
const poidsAutres_g = somme(AUTRES_PIECES.map((id) => piece(id).poids_g * (id.startsWith('helice-') ? 4 : 1)));

// Poids, poussée et courant à 30 %, puis à 100 %, sommes des huit poussées et des huit courants.
describe.each([
  ['ae2207-v2-1750kv', 35.2, 189.2, 1.6, 1633.5, 32.46, 7091.8, 110.04],
  ['ae2207-v2-1860kv', 35.13, 212.3, 2.3, 1675.6, 36.01, 7317.1, 130.66],
  ['ae2207-v2-1960kv', 35.2, 209.9, 2.44, 1702.7, 38.65, 7427.8, 138.77],
  ['ae2207-v2-2100kv', 35.5, 253.6, 2.37, 1798.2, 46.07, 8469.4, 162.6],
  ['ae2306-5-v2-1860kv', 33.45, 201, 2.11, 1670, 36.86, 7124, 128.35],
  ['ae2505-1750kv', 37.2, 195, 3.26, 1232.07, 35.68, 5322.05, 126],
  ['ae2505-2050kv', 37.5, 223.53, 3.84, 1421.71, 47.66, 6321.54, 169.21],
  ['af2406-x-1860kv', 35.1, 358, 4.17, 1826, 40.95, 8628, 161.72],
  ['af2406-x-2080kv', 35.1, 470, 5.54, 1929, 47.44, 9853, 194.06],
])('%s', (nom, poids_g, poussee30_g, courant30_a, poussee100_g, courant100_a, sommePoussees_g, sommeCourants_a) => {
  const id = `moteur-axisflying-${nom}`;

  it('a les mesures publiées', () => {
    const essais = (piece(id) as PieceMoteur).caracteristiques.poussee ?? [];
    expect(essais).toHaveLength(1);
    const { points } = essais[0];
    expect(points.map((p) => p.gaz_pct)).toEqual([30, 40, 50, 60, 70, 80, 90, 100]);
    expect(points[7]).toMatchObject({ poussee_g: poussee100_g, courant_a: courant100_a });
    expect(somme(points.map((p) => p.poussee_g))).toBeCloseTo(sommePoussees_g, 6);
    expect(somme(points.map((p) => p.courant_a))).toBeCloseTo(sommeCourants_a, 6);
  });

  it('donne le rapport, le courant et le temps de vol calculés à la main', () => {
    const build = quad(id);
    const total_g = poidsAutres_g + 4 * poids_g;
    // Un quart du poids, sous la première mesure : droite entre (0 g, 0 A) et le point à 30 %.
    const courant_a = (courant30_a * total_g) / 4 / poussee30_g;
    expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
    expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * poussee100_g) / total_g, 4);
    expect(courantStationnaire(build).valeur).toBeCloseTo(courant_a, 4);
    // 80 % de 1,3 Ah, courant doublé en freestyle.
    expect(tempsVol(build, 'freestyle').valeur).toBeCloseTo((1.04 / (4 * courant_a * 2)) * 60, 3);
  });

  it('demande un ESC de 20 % au-dessus du courant mesuré', () => {
    expect(niveaux(quad(id)).esc).toBe('ok');
    const esc50 = AUTRES_PIECES.map((p) => (p.startsWith('esc-') ? 'esc-speedybee-bls-50a-30x30-4-en-1' : p));
    expect(niveaux(quad(id, esc50)).esc).toBe(courant100_a * 1.2 <= 50 ? 'ok' : 'orange');
  });
});

it('AE2306.5 V2 1960KV, sans tableau : poussée manquante, temps de vol par le repli', () => {
  const build = quad('moteur-axisflying-ae2306-5-v2-1960kv');
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'manquante' });
  expect(tempsVol(build, 'freestyle')).toMatchObject({ explication: { cle: 'cal.temps_vol.repli' } });
});

// Trois courants arrondis à 0,1 A peuvent tomber juste par hasard sur 8 ou 9 points : il en faut aussi la moitié, du plus court des deux (ticket 050).
it('aucun essai ne répète les mesures d’un autre moteur', () => {
  const moteurs = chargerCatalogue().rechercher('', { categorie: 'moteur' }) as readonly PieceMoteur[];
  const essais = moteurs.flatMap((m) =>
    (m.caracteristiques.poussee ?? []).map((t) => ({ id: m.id, points: t.points.map((p) => `${p.gaz_pct} % ${p.courant_a} A`) })),
  );
  expect(essais.length).toBeGreaterThan(9);
  const repetes = essais.flatMap((a, i) =>
    essais.slice(i + 1).filter((b) => b.id !== a.id && a.points.filter((p) => b.points.includes(p)).length >= Math.max(3, Math.min(a.points.length, b.points.length) / 2)).map((b) => [a.id, b.id]),
  );
  expect(repetes).toEqual([]);
});
