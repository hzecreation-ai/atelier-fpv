/** Hélices de 2 à 3 pouces (041-12, second lot) : valeurs publiées, nombre de pales écrit sur la page ou dans le nom, jamais de faux « ok ». */
import { chargerCatalogue } from '@/catalogue/chargeur';
import type { PieceCatalogueDe } from '@/catalogue/schema';
import { pousseeMaxDuBuild } from '@/domaine/calcul/poussee';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { LigneBuild } from '@/domaine/modele/build';

const TAILLES = ['2po', '2.5po', '3po'] as const;

/** Relues sur les pages : poids, diamètre, pas, pales, taille. */
const AJOUTS = [
  ['hqprop-t3x1-8x3', 1.2, 3, 1.8, 3, '3po'],
  ['hqprop-durable-t3x2x3', 1.2, 3, 2, 3, '3po'],
  ['hqprop-3x3x3', 1.55, 3, 3, 3, '3po'],
  ['hqprop-t3x3x3', 1.48, 3, 3, 3, '3po'],
  ['hqprop-durable-t3x2-5x3', 1.35, 3, 2.5, 3, '3po'],
  ['hqprop-durable-t3x1-5x3', 1.13, 3, 1.5, 3, '3po'],
  ['hqprop-t3x2', 0.95, 3, 2, 2, '3po'],
  ['hqprop-t3x1-6x3', 1.3, 3, 1.6, 3, '3po'],
  ['hqprop-t3x2-9x3', 1.7, 3, 2.9, 3, '3po'],
  ['hqprop-t2-8x2-4x3', 1.83, 2.8, 2.4, 3, '3po'],
  ['hqprop-d76mm-3', 2, 2.99, 3, 3, '3po'],
  ['hqprop-dt76mm-3-v2', 1.65, 2.99, 3, 3, '3po'],
  ['hqprop-dt76mm-4', 1.99, 2.99, 3, 4, '3po'],
  ['hqprop-dt63mm-3-v2', 1.13, 2.48, 2.5, 3, '2.5po'],
  ['hqprop-dt63mm-4', 1.28, 2.48, 1.5, 4, '2.5po'],
  ['hqprop-dt63mm-5', 1.53, 2.48, 1.5, 5, '2.5po'],
  ['hqprop-t2-5x1-9x3', 0.88, 2.5, 1.9, 3, '2.5po'],
  ['hqprop-t2-5x2x3-v2s', 1.2, 2.5, 2, 3, '2.5po'],
  ['hqprop-rt2-5x2-1x3', 1.16, 2.5, 2.1, 3, '2.5po'],
  ['hqprop-tr2-5x2-5x3', 1.15, 2.5, 2.5, 3, '2.5po'],
  ['hqprop-2-5x1-1x3', 0.6, 2.5, 1.1, 3, '2.5po'],
  ['hqprop-t2-2x1-6x3', 0.67, 2.2, 1.6, 3, '2po'],
  ['hqprop-t51mm-4', 0.6, 2, 1.5, 4, '2po'],
  ['hqprop-t51mm-6', 0.94, 2, 1.5, 6, '2po'],
  ['hqprop-ultralight-2x0-8x3', 0.4, 2, 0.8, 3, '2po'],
  ['gemfan-flash-2540-3', 0.98, 2.5, 2.4, 3, '2.5po'],
  ['gemfan-3016-3', 1.18, 3, 1.5, 3, '3po'],
  ['gemfan-3018-2', 0.83, 3, 1.6, 2, '3po'],
  ['gemfan-d76-5', 3, 3, 3, 5, '3po'],
  ['gemfan-hurricane-3020-3', 1.3, 3, 2, 3, '3po'],
  ['gemfan-windancer-3028-3', 1.49, 3, 2.1, 3, '3po'],
  ['gemfan-flash-3052-3', 1.65, 3, 3.5, 3, '3po'],
  ['gemfan-3029-3', 1.7, 3, 2.9, 3, '3po'],
  ['gemfan-dyh-2828-3', 1.7, 2.8, 2.8, 3, '3po'],
  ['gemfan-d63-3', 1.4, 2.5, 3, 3, '2.5po'],
  ['gemfan-d63-5', 1.76, 2.5, 1.65, 5, '2.5po'],
  ['gemfan-d2-5-3', 1.2, 2.5, 2.4, 3, '2.5po'],
  ['gemfan-hurricane-2520-3', 1, 2.5, 2, 3, '2.5po'],
  ['gemfan-2512-3', 0.8, 2.51, 1.2, 3, '2.5po'],
  ['gemfan-2609-3', 0.56, 2.56, 0.9, 3, '2.5po'],
  ['gemfan-2216s-3', 0.8, 2.2, 1.6, 3, '2po'],
  ['gemfan-2023-3', 0.88, 2.05, 2.3, 3, '2po'],
  ['gemfan-d51-2020-4', 0.91, 1.98, 2, 4, '2po'],
  ['gemfan-d51-5', 0.996, 2.01, 1.9, 5, '2po'],
  ['gemfan-hurricane-2009-3', 0.4, 2, 0.9, 3, '2po'],
  ['gemfan-hurricane-2008-2', 0.3, 2, 0.8, 2, '2po'],
] as const;

const pieces = chargerCatalogue().pieces;
const estHelice = (p: (typeof pieces)[number]): p is PieceCatalogueDe<'helice'> => p.categorie === 'helice';
const estPetitMoteur = (p: (typeof pieces)[number]): p is PieceCatalogueDe<'moteur'> =>
  p.categorie === 'moteur' && p.classes.some((c) => (TAILLES as readonly string[]).includes(c));
const lot = pieces.filter(estHelice).filter((h) => h.classes.some((c) => (TAILLES as readonly string[]).includes(c)));
const moteurs = pieces.filter(estPetitMoteur);

function build(...choix: (typeof pieces)[number][]) {
  return { id: 'petit', nom: 'petit', lignes: choix.map((piece) => ({ role: piece.categorie, quantite: 1, piece }) as LigneBuild) };
}

it.each(AJOUTS)('%s : valeurs publiées', (id, poids_g, diametre_po, pas_po, pales, classe) => {
  const helice = pieces.find((p) => p.id === `helice-${id}`);
  expect(helice).toMatchObject({ poids_g, classes: [classe], source: { type: 'fabricant', verifie_le: '2026-12-26' } });
  expect(helice?.caracteristiques).toEqual({ diametre_po, pas_po, pales });
});

it('donne une hélice à chaque taille, et le poids d’une seule', () => {
  expect(TAILLES.map((t) => AJOUTS.filter(([, , , , , classe]) => classe === t).length)).toEqual([10, 15, 21]);
  expect(lot).toHaveLength(AJOUTS.length);
  // La six pales de 2 pouces est à 0,94 g, la cinq pales de 3 pouces à 3 g : un sachet de huit dépasserait.
  expect(lot.filter((h) => h.poids_g < 0.3 || h.poids_g > 3).map((h) => h.id)).toEqual([]);
});

// Décision du 2026-12-26 : le suffixe du nom publié (« -3 ») vaut nombre de pales, et la remarque le dit.
it('signale les 18 nombres de pales pris dans le nom, égaux au suffixe', () => {
  const duNom = lot.filter((h) => h.source.remarque?.includes("Nombre de pales d'après le nom."));
  expect(duNom).toHaveLength(18);
  for (const { nom, caracteristiques } of duNom) {
    expect([nom, Number(/\d-(\d)(?= |$)/.exec(nom)?.[1])]).toEqual([nom, caracteristiques.pales]);
  }
});

it('3018-2 : la remarque dit que le poids publié est celui de la paire', () => {
  expect(pieces.find((p) => p.id === 'helice-gemfan-3018-2')?.source.remarque).toContain('Poids publié pour la paire (1,66 g), divisé par deux.');
});

// Le contrôle du KV ne dépend pas des pales : il n'est pas concerné.
it('si le nombre de pales manquait : poussée jamais « exacte », ESC et décharge jamais « ok »', () => {
  const batteries = ['batterie-geprc-4s-lihv-660-90c', 'batterie-tattu-2s-hv-650-95c'].map((id) => pieces.find((p) => p.id === id)!);
  const esc = pieces.find((p) => p.id === 'esc-speedybee-bls-35a-mini-v2-4-en-1')!;
  const sansPales = lot.map((h) => ({ ...h, caracteristiques: { ...h.caracteristiques, pales: undefined } }));
  expect([sansPales.length, moteurs.length > 60]).toEqual([46, true]);
  const fautes: string[] = [];
  for (const helice of sansPales) {
    for (const moteur of moteurs) {
      for (const batterie of batteries) {
        const essai = build(helice, moteur, batterie, esc);
        const niveaux = controlerCompatibilite(essai).filter((c) => ['esc', 'decharge'].includes(c.controle)).map((c) => c.niveau);
        if (niveaux.includes('ok') || pousseeMaxDuBuild(essai).qualite === 'exacte') fautes.push(`${helice.id} + ${moteur.id} + ${batterie.id}`);
      }
    }
  }
  expect(fautes).toEqual([]);
});

it.each(TAILLES)('filtre %s : les hélices de cette taille, et aucune autre', (classe) => {
  const ids = chargerCatalogue().rechercher('', { categorie: 'helice', classe }).map((p) => p.id);
  expect([...ids].sort()).toEqual(AJOUTS.filter((a) => a[5] === classe).map(([id]) => `helice-${id}`).sort());
});
