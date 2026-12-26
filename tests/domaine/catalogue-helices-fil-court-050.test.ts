/**
 * Ticket 050 : hélices citées par les essais et moteurs pesés avec des fils courts.
 * Les sommes des tableaux ajoutés sont figées dans `catalogue-moteurs-5-pouces.test.ts`.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { courantStationnaire } from '@/domaine/calcul/courant';
import { poidsTotal } from '@/domaine/calcul/poids';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceMoteur } from '@/domaine/modele/piece';
import fr from '@/i18n/fr.json';

const AUTRES_PIECES = [
  'chassis-tbs-source-one-v6-5po', 'esc-geprc-taker-h60-bls-60a-4-en-1', 'fc-speedybee-f405-v4-30x30',
  'batterie-tattu-r-line-v6-6s-1300-160c-st', 'camera-foxeer-micro-razer', 'vtx-speedybee-tx-ultra', 'recepteur-geprc-elrs-nano',
];
const T5143S = 'helice-t-motor-t5143s';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}
const moteur = (nom: string) => piece(`moteur-${nom}`) as PieceMoteur;

function quad(nom: string, helice: string): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = [`moteur-${nom}`, helice, ...AUTRES_PIECES].map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return { id: nom, nom, lignes };
}
const total_g = (nom: string, helice: string) =>
  AUTRES_PIECES.reduce((total, id) => total + piece(id).poids_g, 0) + 4 * (piece(`moteur-${nom}`).poids_g + piece(helice).poids_g);
const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

it('T5143S : dimensions et poids publiés', () => {
  expect(piece(T5143S)).toMatchObject({ marque: 'T-Motor', classes: ['5po'], poids_g: 4.1, caracteristiques: { diametre_po: 5.1, pas_po: 4.3, pales: 3 } });
});

it('17 moteurs T-Motor ont un essai avec la T5143S', () => {
  const essais = (chargerCatalogue().rechercher('', { categorie: 'moteur' }) as readonly PieceMoteur[])
    .filter((m) => m.caracteristiques.poussee?.some(({ helice: h }) => h.diametre_po === 5.1 && h.pas_po === 4.3 && h.pales === 3));
  expect(essais).toHaveLength(17);
  expect(essais.every((m) => m.marque === 'T-Motor')).toBe(true);
});

it('P2207 V3 1950KV et T5143S : rapport et courant calculés à la main', () => {
  const build = quad('t-motor-p2207-v3-1950kv', T5143S);
  const poids_g = total_g('t-motor-p2207-v3-1950kv', T5143S);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'exacte', manquants: [] });
  expect(rapportPousseePoids(build).valeur).toBeCloseTo((4 * 1815.3) / poids_g, 4);
  expect(poids_g / 4).toBeLessThan(249.8);
  expect(courantStationnaire(build).valeur).toBeCloseTo((2.7 * poids_g) / 4 / 249.8, 4);
  // 45,1 A mesurés x 1,2 = 54,1 A : l'ESC de 60 A suffit, d'après la mesure et non la fiche (44 A).
  expect(niveaux(build).esc).toBe('ok');
});

it.each<[string, string, number]>([
  ['emax-e3-2207-2100kv', 'helice-gemfan-freestyle-3s', 2050],
  // La Freestyle 4S et la R36 ont les mêmes dimensions : l'essai le plus faible est retenu.
  ['emax-e3-2207-2100kv', 'helice-gemfan-freestyle-4s', 1980],
  ['emax-e3-2207-2100kv', 'helice-hqprop-racing-r36-5-1x3-6x3', 1980],
  ['vci-spark-2306-5-1950kv', 'helice-gemfan-freestyle-3s', 1717],
  ['vci-spark-2306-5-1950kv', 'helice-gemfan-freestyle-4s', 1574],
  ['t-motor-f60pro-v-lv-2020kv', 'helice-hqprop-racing-r35-v2-5-1x3-5x3', 1921.2],
])('%s avec %s : %d g par moteur à plein gaz', (nom, helice, poussee_g) => {
  expect(rapportPousseePoids(quad(nom, helice)).valeur).toBeCloseTo((4 * poussee_g) / total_g(nom, helice), 4);
});

it.each(['t-motor-f60pro-v-lv-1950kv', 't-motor-f60pro-v-lv-2020kv', 'vci-spark-2306-5-1950kv'])('%s : hélice d’essai nommée en partie, réserve affichée', (nom) => {
  expect(piece(`moteur-${nom}`).source?.reserves).toContain('helice_rapprochee');
});

// Tailles, poids, courant, entraxe et S publiés ; null : donnée volontairement absente.
it.each<[string, string, number, number | null, number, number | null, number | null]>([
  ['foxeer-datura-2105-5-3650kv', '3po 3.5po 5po', 20, null, 12, null, null],
  ['rcinpower-aos-supernova-1404-4000kv', '2.5po 3po 3.5po', 10.2, null, 9, 3, 4],
  ['iflight-xing-1303-5000kv', '2po 2.5po 3po', 6.5, 6.13, 9, 3, 4],
  ['rcinpower-gts-v3-1404-6-plus-3850kv', '2.5po 3po', 9, null, 9, 3, 4],
  ['rcinpower-aos-supernova-2207-1980kv', '5po', 31, null, 16, 5, 6],
  ['rcinpower-vanover-v3-2207-2060kv', '5po', 31, null, 16, 5, 6],
])('%s, pesé avec des fils courts : valeurs publiées, réserve, rien d’inventé', (nom, tailles, poids_g, courant, entraxe, sMin, sMax) => {
  const { classes, poids_g: poids, source } = piece(`moteur-${nom}`);
  const c = moteur(nom).caracteristiques;
  expect([classes.join(' '), poids]).toEqual([tailles, poids_g]);
  expect([c.courant_max_a ?? null, c.entraxe_mm, c.s_min ?? null, c.s_max ?? null]).toEqual([courant, [entraxe, entraxe], sMin, sMax]);
  expect(source?.reserves).toContain('poids_fil_court');
  // Supernova 2207 et Vanover : essais publiés proportionnels l'un à l'autre, ils ne doivent pas revenir.
  expect(c.poussee).toBeUndefined();
  const build = quad(nom, T5143S);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'manquante' });
  expect(tempsVol(build, 'freestyle')).toMatchObject({ explication: { cle: 'cal.temps_vol.repli' } });
  if (courant === null) expect(niveaux(build)).toMatchObject({ esc: 'non_verifie', decharge: 'non_verifie' });
  if (sMax === null) expect(niveaux(build)).toMatchObject({ elements: 'non_verifie' });
});

it('fils courts : texte exact du PO ; le poids total compte les quatre moteurs au poids publié', () => {
  expect(fr.cat.reserve.poids_fil_court).toBe('Poids publié avec des fils courts. Avec des fils plus longs, chaque moteur pèsera un peu plus.');
  const nom = 'rcinpower-aos-supernova-2207-1980kv';
  expect(poidsTotal(quad(nom, T5143S)).avecBatterie.valeur).toBeCloseTo(total_g(nom, T5143S), 6);
});

it('AOS Supernova 1404 : taille du stator contradictoire, donc absente', () => {
  expect(moteur('rcinpower-aos-supernova-1404-4000kv').caracteristiques.taille).toBeUndefined();
});

it('Wasp Major V2 1980KV : essais en partie calculés, donc ni tableau, ni courant, ni réserve de courant', () => {
  const nom = 'rcinpower-wasp-major-v2-22-6-6-6-1980kv';
  const { poids_g, source } = piece(`moteur-${nom}`);
  const c = moteur(nom).caracteristiques;
  expect([poids_g, c.kv, c.entraxe_mm, c.s_min, c.s_max]).toEqual([33, 1980, [16, 16], 5, 6]);
  expect([c.poussee, c.courant_max_a, source?.reserves]).toEqual([undefined, undefined, undefined]);
  expect(niveaux(quad(nom, T5143S))).toMatchObject({ esc: 'non_verifie', decharge: 'non_verifie' });
});

// De vrais essais ne suivent pas exactement la tension : ces deux tableaux-là seraient calculés l'un d'après l'autre.
it('aucun moteur n’a deux tensions dont poussées et courants sont tous dans le rapport des tensions, à 1 % près', () => {
  const moteurs = chargerCatalogue().rechercher('', { categorie: 'moteur' }) as readonly PieceMoteur[];
  const calcules = moteurs.flatMap((m) => {
    const essais = m.caracteristiques.poussee ?? [];
    return essais.flatMap((a, i) =>
      essais.slice(i + 1).flatMap((b) => {
        const memeHelice = a.helice.diametre_po === b.helice.diametre_po && a.helice.pas_po === b.helice.pas_po && a.helice.pales === b.helice.pales;
        if (!memeHelice || a.s === b.s) return [];
        const tension = (b.tension_v ?? b.s) / (a.tension_v ?? a.s);
        const ecarts = a.points.flatMap((p) => {
          const q = b.points.find((autre) => autre.gaz_pct === p.gaz_pct);
          return q ? [q.poussee_g / p.poussee_g / tension, q.courant_a / p.courant_a / tension] : [];
        });
        return ecarts.length >= 4 && ecarts.every((e) => Math.abs(e - 1) < 0.01) ? [`${m.nom} ${a.s}S et ${b.s}S`] : [];
      }),
    );
  });
  expect(calcules).toEqual([]);
});

it.each(['t-motor-f60pro-v-lv-1950kv', 't-motor-f60pro-v-lv-2020kv'])('%s : version de la R35 signalée dans la remarque', (nom) => {
  expect(piece(`moteur-${nom}`).source?.remarque).toContain('« HQR 35-3 » rapprochée de la HQProp Racing R35 V2 5.1x3.5x3 ; version non précisée par T-Motor.');
});

it('Datura en 5 pouces et 4S : KV rouge, malgré la taille annoncée', () => {
  const build = quad('foxeer-datura-2105-5-3650kv', T5143S);
  const lignes = build.lignes.map((l) => (l.role === 'batterie' ? { ...l, piece: piece('batterie-tattu-r-line-4s-650-95c') } : l)) as LigneBuild[];
  expect(niveaux({ ...build, lignes }).kv).toBe('rouge');
});
