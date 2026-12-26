/**
 * Résultats du moteur pour les tailles d'avant le lot 041-11 (whoops, 3,5 pouces, 5 pouces, diamètre inconnu).
 * Les données sont écrites ici, pas lues au catalogue : une correction du catalogue ne change rien.
 */
import { tempsVol } from '@/domaine/calcul/temps-vol';
import { controlerKv } from '@/domaine/compatibilite/electrique';
import type { BuildResolu } from '@/domaine/modele/build';

/** 1,8 pouce : plus grande hélice de whoop du catalogue. 1,89 et 3,3 : juste hors des nouvelles règles. */
const DIAMETRES_PO = [1.2, 1.38, 1.57, 1.77, 1.8, 1.89, 3.3, 3.5, 3.6, 4, 4.8, 5, 5.1, 5.2, undefined];
const KV = [1950, 3500, 5500, 14000, 26000];

/** Quad de poids réaliste pour son S ; taille de moteur connue, sans quoi une 40 mm n'a pas de « ok » KV (BUG-019) ; mesures à 0,6, 1,6 et 4 fois le vol stationnaire, à 3 g/W ou 1,5 g/W. */
export function quadTaille(diametre_po: number | undefined, s: number, g_par_w?: number, kv = 1950): BuildResolu {
  const poids_g = { 1: 30, 2: 60, 3: 180, 4: 250, 6: 650 }[s] ?? 300;
  const points = [0.6, 1.6, 4].map((k, i) => {
    const poussee_g = (k * poids_g) / 4;
    return { gaz_pct: [25, 50, 100][i], poussee_g, courant_a: poussee_g / (g_par_w ?? 1) / (3.7 * s) };
  });
  const dimensions = { diametre_po, pas_po: 2, pales: 3 };
  const poussee = g_par_w && diametre_po ? [{ helice: { ...dimensions, diametre_po }, s, points }] : undefined;
  return {
    id: 'q', nom: 'Quad',
    lignes: [
      { role: 'chassis', quantite: 1, piece: { id: 'c', categorie: 'chassis', nom: 'Châssis', poids_g: poids_g - 9, caracteristiques: {} } },
      { role: 'fc', quantite: 1, piece: { id: 'f', categorie: 'fc', nom: 'AIO', poids_g: 0.5, caracteristiques: { roles_integres: ['esc', 'vtx', 'recepteur'] } } },
      { role: 'moteur', quantite: 4, piece: { id: 'm', categorie: 'moteur', nom: 'Moteur', poids_g: 1, caracteristiques: { taille: '0802', kv, poussee } } },
      { role: 'helice', quantite: 4, piece: { id: 'h', categorie: 'helice', nom: 'Hélice', poids_g: 1, caracteristiques: dimensions } },
      { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo', poids_g: 0.5, caracteristiques: { s, capacite_mah: 1000 } } },
    ],
  };
}

/** Une ligne lisible par cas. */
export function resultatsTaillesActuelles(): string[] {
  return DIAMETRES_PO.flatMap((diametre) => [
    ...[1, 4, 6].flatMap((s) =>
      [undefined, 3, 1.5, 6].map((g_par_w) => {
        const { valeur, fourchette_min: f, qualite, explication } = tempsVol(quadTaille(diametre, s, g_par_w), 'freestyle');
        const minutes = [valeur, f?.basse, f?.haute].map((n) => n?.toFixed(4)).join(' ');
        return `temps ${diametre} po ${s}S ${g_par_w ?? 'sans'} g/W : ${minutes} ${qualite} ${explication.cle}`;
      }),
    ),
    ...[1, 2, 3, 4, 5, 6].map((s) => {
      const avis = KV.map((kv) => {
        const { niveau, message } = controlerKv(quadTaille(diametre, s, undefined, kv));
        return `${niveau} ${message.parametres.min ?? '-'} ${message.parametres.max ?? '-'}`;
      });
      return `kv ${diametre} po ${s}S : ${avis.join(', ')}`;
    }),
  ]);
}
