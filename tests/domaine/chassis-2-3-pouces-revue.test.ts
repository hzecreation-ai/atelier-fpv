/**
 * Revue du lot châssis (041-12) : chaque « ok » mécanique avec une vraie pièce du catalogue est comparé à ce que
 * la page du châssis publie. Table relue sur les pages sans reprendre celle du développeur ; règle réécrite à part.
 */
import { chargerCatalogue } from '@/catalogue/chargeur';
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import type { BuildResolu } from '@/domaine/modele/build';
import type { CategoriePiece } from '@/domaine/modele/piece';

import { buildCompatible } from '../jeux/compatibilite';

/** Hélice en pouces, trous de moteur, pile et caméra écrits sur la page ; liste vide : rien, ou contradictoire. */
type Publie = [helice_po: number | null, moteur: number[], pile: number[], camera: string[]];

const PAGES: Record<string, Publie> = {
  'geprc-cl30-v3': [3, [9], [25.5], ['20mm']],
  'geprc-cl30-v2-o3': [3, [9], [25.5], ['micro', '20mm']],
  'geprc-cl30': [3, [9], [], ['nano', 'micro']],
  'geprc-ct30': [3, [12], [25.5], ['micro']],
  'geprc-ct30-o3': [3, [12], [25.5], ['20mm']],
  'geprc-cr-cinerun-3': [3, [9], [], []],
  'geprc-skip-3': [3, [9], [], []],
  'geprc-cl25': [2.5, [9], [25.5], ['micro', '20mm']],
  'geprc-cl25-v2': [2.5, [9], [25.5], ['20mm']],
  'geprc-ct25': [2.5, [9], [25.5], ['micro', '20mm']],
  'geprc-ct25-v2': [2.5, [9], [25.5], ['20mm']],
  'geprc-ds25': [2.5, [9], [25.5], ['20mm']],
  'geprc-skip-2-5': [null, [9], [], []],
  'geprc-ds22': [2.2, [9], [25.5], ['20mm']],
  'geprc-cl20': [2, [9], [25.5], ['20mm']],
  'geprc-ds20': [2, [6.6], [25.5], ['micro', '20mm']],
  'geprc-rp-2': [2, [9], [], []],
  'geprc-px3': [3, [], [], []],
  'geprc-px2-5': [2.5, [], [], []],
  'axisflying-cineon-c25': [2.5, [], [], []],
  'armattan-tadpole-3': [3, [], [], ['nano']],
  'armattan-tadpole-2-5': [2.5, [], [], ['nano']],
  'newbeedrone-cinemah': [3, [12], [20], []],
  'kd-drones-kd30': [3, [9, 12], [20, 25.5], []],
  'kd-drones-kd25': [2.5, [9, 12], [25.5], []],
  'kd-drones-kd20': [2, [9], [25.5], []],
  'foxeer-foxwhoop-25': [2.5, [9], [], ['nano', 'micro']],
  'betafpv-pavo20-pro-ii-o4-pro': [2.2, [9], [26], ['20mm']],
  'sub250-nanofly20': [2, [6.6], [25.5], ['nano']],
};

const TOLERANCE_PILE_MM = 0.5;
const catalogue = chargerCatalogue();
const pieces = (categorie: CategoriePiece) => catalogue.rechercher('', { categorie });

type Lu = Record<string, unknown>;
const entraxes = (c: Lu) => [c.entraxe_mm, ...((c.autres_entraxes_mm as unknown[] | undefined) ?? [])].filter(Boolean) as number[][];

function niveau(id: string, controle: string, modifs: Parameters<typeof buildCompatible>[0]) {
  const { lignes, ...reste } = buildCompatible(modifs);
  const piece = catalogue.pieceParId(`chassis-${id}`);
  const build = { ...reste, lignes: lignes.map((l) => (l.role === 'chassis' ? { ...l, piece } : l)) } as BuildResolu;
  return controlerCompatibilite(build).find((r) => r.controle === controle)?.niveau;
}

// Ceux de 7 pouces, lus le même jour, ont leurs tests : `pieces-7-pouces-041-15.test.ts`.
it('la table couvre tous les châssis de 2 à 3 pouces lus le 2026-12-27', () => {
  const lus = pieces('chassis').filter((p) => p.source.verifie_le === '2026-12-27' && !p.classes.includes('7po')).map((p) => p.id.replace('chassis-', ''));
  expect([...lus].sort()).toEqual(Object.keys(PAGES).sort());
});

describe.each(Object.entries(PAGES))('%s, avec toutes les pièces du catalogue', (id, [helice_po, moteur, pile, camera]) => {
  it('hélice « ok » : exactement celles qui ne dépassent pas la taille publiée', () => {
    const faux = pieces('helice').filter(({ caracteristiques: c }) => {
      const { diametre_po } = c as { diametre_po?: number };
      const attendu = helice_po !== null && diametre_po !== undefined && diametre_po <= helice_po;
      return (niveau(id, 'helice', { helice: { diametre_po } }) === 'ok') !== attendu;
    });
    expect(faux.map((p) => p.id)).toEqual([]);
  });

  it('moteur « ok » : exactement ceux qui ont un entraxe publié par la page', () => {
    const faux = pieces('moteur').filter(({ caracteristiques }) => {
      const c = caracteristiques as Lu;
      const attendu = entraxes(c).some(([a, b]) => a === b && moteur.includes(a));
      const lu = { entraxe_mm: c.entraxe_mm, autres_entraxes_mm: c.autres_entraxes_mm };
      return (niveau(id, 'entraxe_moteur', { moteur: lu }) === 'ok') !== attendu;
    });
    expect(faux.map((p) => p.id)).toEqual([]);
  });

  it('carte « ok » : exactement celles qui ont un entraxe publié par la page', () => {
    const faux = [...pieces('fc'), ...pieces('esc')].filter(({ caracteristiques }) => {
      const c = caracteristiques as Lu;
      const attendu = entraxes(c).some((e) => pile.some((p) => e.every((cote) => Math.abs(cote - p) <= TOLERANCE_PILE_MM)));
      const lu = { entraxe_mm: c.entraxe_mm, autres_entraxes_mm: c.autres_entraxes_mm };
      return (niveau(id, 'entraxe_pile', { fc: lu, esc: lu }) === 'ok') !== attendu;
    });
    expect(faux.map((p) => p.id)).toEqual([]);
  });

  it('caméra « ok » : seulement un format annoncé par la page', () => {
    const formats = ['nano', 'micro', '20mm', 'mini', 'standard'];
    expect(formats.filter((format) => niveau(id, 'camera', { camera: { format } }) === 'ok')).toEqual(camera);
  });
});
