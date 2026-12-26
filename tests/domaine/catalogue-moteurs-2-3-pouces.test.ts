/**
 * Moteurs 2 à 3 pouces du ticket 041-13. Valeurs figées une fois comparées au texte de chaque page :
 * elles repèrent une donnée changée, ou ajoutée, par erreur.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { rapportPousseePoids } from '@/domaine/calcul/rapport';
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { PieceMoteur } from '@/domaine/modele/piece';

const AUTRES_PIECES = [
  'chassis-iflight-aos-3-5-v5-1', 'esc-speedybee-blheli-s-35a-mini-4-en-1', 'fc-axisflying-argus-mini-f7',
  'batterie-tattu-r-line-4s-650-95c', 'camera-foxeer-micro-razer', 'vtx-iflight-borg-race-200mw', 'recepteur-geprc-elrs-nano',
];
const GF_D90 = 'helice-gemfan-d90-3';

function piece(id: string) {
  const trouvee = chargerCatalogue().pieceParId(id);
  if (!trouvee) throw new Error(`Pièce absente du catalogue : ${id}`);
  return trouvee;
}
const moteur = (nom: string) => piece(`moteur-${nom}`) as PieceMoteur;

function quad(nom: string): BuildResolu {
  // La catégorie de la pièce est son rôle ; TypeScript ne relie pas les deux unions.
  const lignes = [`moteur-${nom}`, GF_D90, ...AUTRES_PIECES].map((id) => ({ role: piece(id).categorie, quantite: 1, piece: piece(id) }) as LigneBuild);
  return { id: nom, nom, lignes };
}
const niveaux = (build: BuildResolu) => Object.fromEntries(controlerCompatibilite(build).map((c) => [c.controle, c.niveau]));

// Tailles, poids, courant maximal, entraxe, S minimal et maximal ; null : donnée volontairement absente.
type Ligne = [string, string, number, number | null, number | null, number | null, number | null];
it.each<Ligne>([
  ['t-motor-f2004-1700kv', '5po', 16.4, null, null, null, 6],
  ['t-motor-f2004-3000kv', '3po 5po', 16.4, null, null, 4, 5],
  ['t-motor-f2203-5-1500kv', '5po', 19.7, 19.5, null, null, 6],
  ['t-motor-f2203-5-2850kv', '3po', 19.7, 31.4, null, 4, 6],
  ['t-motor-f2203-5-3550kv', '3po 3.5po', 19.5, null, null, 3, 4],
  ['t-motor-f1203-7000kv', '2po 2.5po 3po', 5.25, 10.85, 9, 2, 3],
  ['t-motor-f1204-5000kv', '2.5po 3po', 6.9, 6, null, 2, 3],
  ['t-motor-f1204-6500kv', '2.5po 3po', 6.9, null, null, 2, 3],
  ['t-motor-f1303-5000kv', '3po', 6.1, 7.45, null, 2, 3],
  ['t-motor-dyh1408-3988kv', '3po', 15, 20.8, 12, null, 4],
  ['geprc-speedx2-1102-10000kv', '75mm 2po', 2.83, 7.45, 6.6, null, 2],
  ['geprc-speedx2-1303-5-5500kv', '2po 2.5po', 6.5, 8.7, 9, 2, 4],
  ['geprc-speedx2-1303-5-3800kv', '2po 2.5po', 6.5, 6.3, 9, 4, 6],
  ['geprc-speedx2-1404-4600kv', '2po 2.5po 3po', 10.5, 14.3, 9, 3, 4],
  ['geprc-speedx2-1404-3850kv', '3po', 10.5, null, 9, null, 4],
  ['geprc-speedx2-1104-7500kv', '2po', 5.2, null, 9, 2, 3],
  ['geprc-speedx2-1202-5-10000kv', '2po 2.5po 3po', 4.53, null, 9, 1, 2],
  ['geprc-speedx2-1202-5-15000kv', '2po 2.5po 3po', 4.53, null, 9, null, 1],
  ['geprc-gr1408-2500kv', '3po', 15.2, null, null, 2, 4],
  ['geprc-gr1408-3750kv', '3po', 15.2, null, null, 2, 4],
  ['iflight-xing2-1404-3000kv', '3po', 9.1, 13.8, 9, 3, 4],
  ['iflight-xing2-1404-3800kv', '3po', 9.1, 15.84, 9, 3, 4],
  ['iflight-xing2-1404-4600kv', '3po', 9.1, 17.99, 9, 3, 4],
  ['iflight-vyro-1202-11500kv', '2po', 4.5, null, 9, null, 2],
  ['vci-spark-1103-11000kv', '2po 2.5po', 4.4, 12.1, 9, null, 2],
  ['vci-spark-1103-7500kv', '2po 2.5po', 4.5, 8.5, 9, null, 3],
  ['vci-spark-1104-5400kv', '2.5po 3po', 5.2, 8.14, 9, null, 3],
  ['vci-spark-1104-7100kv', '3po', 5.3, 9.98, 9, null, 2],
  ['vci-spark-1106-4500kv', '2.5po', 6.9, 9.11, 9, null, 4],
  ['vci-spark-1106-6100kv', '2.5po', 6.8, 12.05, 9, null, 3],
  ['vci-spark-1203-10000kv', '2po 2.5po', 4.8, 11.31, 9, null, 2],
  ['vci-spark-1204-5600kv', '2.5po 3po', 5.8, 8.45, 9, 3, 4],
  ['vci-spark-1206-4800kv', '2.5po', 7.6, 9.75, 9, null, 4],
  ['vci-spark-1206-6700kv', '2.5po', 7.4, 12.92, 9, null, 3],
  ['vci-spark-1408-2750kv', '3po', 16.4, 17.2, 12, null, 6],
  ['vci-spark-1408-3900kv', '3po', 16.2, 21.92, 12, null, 4],
  ['vci-spark-1507-2-2600kv', '3po', 14.9, 17.07, 12, null, 6],
  ['vci-spark-1507-2-3900kv', '3po', 14.8, null, 12, null, 4],
  ['vci-spark-1805-4-3850kv', '3po', 16.8, 28.24, 12, null, 4],
  ['happymodel-ex1103-11000kv', '75mm 2po', 3.8, null, null, null, 2],
  ['happymodel-ex1202-5-11500kv', '2.5po 3po', 4.4, null, 9, null, 1],
  ['happymodel-ex1202-5-8000kv', '2po', 4.4, null, 9, 2, 3],
  ['happymodel-ex1404-3500kv', '3po 3.5po', 9, null, 9, 3, 4],
  ['sub250-1304-6000kv', '2po 2.5po 3po', 8.4, null, 9, 3, 4],
  ['sub250-1404-4500kv', '2.5po 3po', 10, null, 9, null, 4],
  ['skystars-koko-1404-4600kv', '3po', 9, null, 9, 3, 4],
  ['brotherhobby-tc-1404-3800kv', '3po', 8.7, null, 9, null, 4],
  ['rcinpower-gts-v3-1304-8000kv', '2po 2.5po', 7.7, null, 9, null, 2],
  ['flyfish-rc-flash-1303-5-5500kv', '2po 2.5po 3po', 7.5, null, 9, null, 3],
])('%s, sans tableau utilisable : valeurs publiées, rien d’inventé', (nom, tailles, poids_g, courant, entraxe, sMin, sMax) => {
  const { classes, poids_g: poids } = piece(`moteur-${nom}`);
  const c = moteur(nom).caracteristiques;
  expect([classes.join(' '), poids]).toEqual([tailles, poids_g]);
  expect([c.courant_max_a ?? null, c.entraxe_mm ?? null, c.s_min ?? null, c.s_max ?? null]).toEqual([courant, entraxe && [entraxe, entraxe], sMin, sMax]);
  expect(piece(`moteur-${nom}`).nom).toContain(`${c.taille} `);
  const build = quad(nom);
  expect(rapportPousseePoids(build)).toMatchObject({ qualite: 'manquante' });
  expect(tempsVol(build, 'freestyle')).toMatchObject({ explication: { cle: 'cal.temps_vol.repli' } });
  // Une donnée absente ne donne jamais « ok ».
  if (courant === null) expect(niveaux(build)).toMatchObject({ esc: 'non_verifie', decharge: 'non_verifie' });
  if (entraxe === null) expect(niveaux(build)).toMatchObject({ entraxe_moteur: 'non_verifie' });
});

// Ses tableaux publiés sont calculés par le fabricant à partir d'un autre essai : ils ne doivent pas revenir.
it('F2203.5 3550KV : essais non mesurés, donc ni tableau, ni courant, ni hélice rapprochée', () => {
  const { classes, source } = piece('moteur-t-motor-f2203-5-3550kv');
  const c = moteur('t-motor-f2203-5-3550kv').caracteristiques;
  expect(classes).toEqual(['3po', '3.5po']);
  expect([c.poussee, c.courant_max_a, source?.reserves]).toEqual([undefined, undefined, undefined]);
});

it.each(['geprc-speedx2-1002-25000kv', 'geprc-speedx2-1002-18000kv', 'geprc-speedx2-1003-14800kv', 'sub250-m2-1002-14000kv', 'sub250-m2-1002-21000kv'])(
  '%s, annoncé pour 1,6 à 2 pouces : proposé en 75 mm et en 2 pouces',
  (nom) => expect(piece(`moteur-${nom}`).classes).toEqual(['75mm', '2po']),
);

it.each([['geprc-speedx2-1404-3000kv', 10], ['geprc-speedx2-1404-4600kv', 14.3]])('%s : « /3″ » lu comme 3 secondes', (nom, courant) => {
  expect(moteur(nom).caracteristiques.courant_max_a).toBe(courant);
  expect(piece(`moteur-${nom}`).source?.reserves).toEqual(['courant_bref']);
});

/*
 * Deux vrais essais d'un moteur ne sont jamais proportionnels à chaque point : l'un serait calculé, pas mesuré.
 * Revue 041-13 : les deux essais D90 du F2203.5 3550KV l'étaient (× 1,333) ; ils ont été retirés.
 * Il faut la poussée ET le courant : sur 4 points, une seule des deux peut l'être par hasard (P2207 V3 1750KV et C206 V1).
 */
it('aucun essai du catalogue n’est la copie d’un autre à un facteur près', () => {
  const essais = chargerCatalogue().pieces.flatMap((p) =>
    p.categorie === 'moteur' ? (p.caracteristiques.poussee ?? []).map((e) => ({ nom: `${p.nom} ${e.s}S`, points: new Map(e.points.map((q) => [q.gaz_pct, q])) })) : [],
  );
  const copies = essais.flatMap((a, i) =>
    essais.slice(i + 1).flatMap((b) => {
      const communs = [...a.points.values()].flatMap((p) => {
        const autre = b.points.get(p.gaz_pct);
        return autre && p.poussee_g > 0 && p.courant_a > 0 ? [{ g: autre.poussee_g / p.poussee_g, a: autre.courant_a / p.courant_a }] : [];
      });
      const ecart = (rapports: number[]) => Math.max(...rapports) / Math.min(...rapports);
      const copie = communs.length >= 4 && ecart(communs.map((c) => c.g)) < 1.005 && ecart(communs.map((c) => c.a)) < 1.03;
      return copie ? [`${a.nom} / ${b.nom}`] : [];
    }),
  );
  expect(copies).toEqual([]);
});
