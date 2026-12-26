/**
 * BUG-017, BUG-018 et BUG-019, revue + QA : les règles du PO réécrites ici d'après ses tableaux, sans les paramètres ni
 * le code testés, puis comparées à chaque centième de pouce.
 */
import { controlerKv } from '@/domaine/compatibilite/electrique';
import { controlerHelice } from '@/domaine/compatibilite/mecanique';
import type { BuildResolu } from '@/domaine/modele/build';

const build = (pieces: Record<string, object>) =>
  ({
    id: 'q', nom: 'Whoop',
    lignes: Object.entries(pieces).map(([role, caracteristiques]) => ({
      role, quantite: 1, piece: { id: role, categorie: role, nom: role, poids_g: 1, caracteristiques },
    })),
  }) as unknown as BuildResolu;

/** Taille lue en mm : 31, 35, 40 ou 45 à 0,8 mm au plus, sinon le mm entier. Calcul en centièmes de mm. */
function lireMm(centiemesDePouce: number): number {
  const centiemes = centiemesDePouce * 25.4;
  return [31, 35, 40, 45].find((mm) => Math.abs(centiemes - mm * 100) < 80.0001) ?? Math.round(centiemes / 100);
}

/** Haut de la plage et rouge des 40 mm, par nombre d'éléments. */
const QUARANTE: Record<number, [number, number]> = { 1: [25_000, 31_300], 2: [14_000, 17_500], 3: [11_000, 13_800] };

function kvAttendu(mm: number, s: number, kv: number, taille?: string): string {
  const [haut, rouge] = QUARANTE[s] ?? [];
  if (haut === undefined || rouge === undefined) return 'non_verifie';
  if (mm <= 35) {
    if (s > 1) return mm >= 31 && kv > rouge ? 'orange' : 'non_verifie';
    if (kv > 30_000) return kv > 37_500 ? 'rouge' : 'orange';
    return mm >= 32 && kv > haut ? 'non_verifie' : 'ok';
  }
  if (kv > haut) return kv > rouge ? 'rouge' : 'orange';
  return mm > 40 || !taille || /^0[67]/.test(taille) ? 'non_verifie' : 'ok';
}

it('KV : règle du PO de 0,8 à 1,81 pouce, en 1S à 6S, autour de chaque seuil, selon la taille du moteur', () => {
  const seuils = [11_000, 13_800, 14_000, 17_500, 25_000, 30_000, 31_300, 37_500].flatMap((kv) => [kv, kv + 1]);
  const ecarts: string[] = [];
  for (let po = 80; po <= 181; po += 1) {
    for (const s of [1, 2, 3, 4, 5, 6]) {
      for (const kv of [1_000, ...seuils, 90_000]) {
        for (const taille of [undefined, '0603', '0702', '0802', '1102', '2207']) {
          const { niveau } = controlerKv(build({ moteur: { kv, taille }, helice: { diametre_po: po / 100 }, batterie: { s } }));
          const attendu = lireMm(po) > 45 ? 'non_verifie' : kvAttendu(lireMm(po), s, kv, taille);
          if (niveau !== attendu) ecarts.push(`${po / 100} po ${s}S ${kv} KV ${taille} : ${niveau}, attendu ${attendu}`);
        }
      }
    }
  }
  expect(ecarts).toEqual([]);
});

it('hélice et châssis : règle du PO pour chaque couple de 0,8 à 2,2 pouces ; « ok » seulement si la taille lue tient', () => {
  const ecarts: string[] = [];
  for (let chassis = 80; chassis <= 220; chassis += 1) {
    for (let helice = 80; helice <= 220; helice += 1) {
      const enMm = lireMm(chassis) <= 45;
      // Même taille lue, 1 mm de trop ou plus : tailles réelles (BUG-019). En centièmes de mm, sans bruit.
      const reelles = enMm && lireMm(helice) === lireMm(chassis) && Math.round((helice - chassis) * 254) >= 1000;
      const [h, c] = enMm && !reelles ? [lireMm(helice), lireMm(chassis)] : [helice, chassis];
      const part = (h - c) / c;
      const attendus = {
        helice_max_po: part <= 0 ? 'ok' : part <= 0.03 ? 'orange' : 'rouge',
        helice_conseillee_po: part <= 0 ? 'ok' : part <= 0.03 ? 'non_verifie' : part <= 0.1 ? 'orange' : 'rouge',
      };
      for (const [champ, attendu] of Object.entries(attendus)) {
        const { niveau, message } = controlerHelice(build({ chassis: { [champ]: chassis / 100 }, helice: { diametre_po: helice / 100 } }));
        const unite = enMm ? 'cal.taille_helice.mm' : 'cal.taille_helice.po';
        const unites = [message.textes?.helice, message.textes?.chassis].map((t) => t?.[0].cle);
        if (niveau !== attendu || unites.some((u) => u !== unite)) ecarts.push(`${champ} ${chassis} / ${helice} : ${niveau} ${unites}, attendu ${attendu}`);
      }
    }
  }
  expect(ecarts).toEqual([]);
});
