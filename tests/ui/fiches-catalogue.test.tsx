/**
 * Fiche de CHAQUE pièce du catalogue livré (ticket 013) : elle s'affiche, ne cache aucun manque et
 * ne montre ni nom de champ ni note d'équipe. Ne dépend pas du nombre de pièces.
 */
import { render, screen } from '@testing-library/react-native';

import { chargerCatalogue, creerCatalogue } from '@/catalogue/chargeur';
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES, schemasCaracteristiques, type PieceCatalogue } from '@/catalogue/schema';
import { i18n } from '@/i18n';
import fr from '@/i18n/fr.json';
import type { PiecePrete } from '@/pieces';
import { lignesFiche } from '@/ui/catalogue/caracteristiques';
import { FichePiece } from '@/ui/catalogue/FichePiece';
import { insecable } from '@/ui/nombres';
import { ThemeAtelier } from '@/ui/theme';

jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItemSync: () => null, setItemSync: () => {} },
}));

const MANQUE = fr.commun.donnee_manquante;
const lignes = (categorie: string, caracteristiques: object = {}) => {
  const catalogue = creerCatalogue([fichierFictif([pieceMinimale(categorie, { caracteristiques })])]);
  return lignesFiche(catalogue.pieces[0], i18n.t).map(({ libelle, valeur }) => [libelle, valeur ?? MANQUE]);
};

/** Sans correction. */
const telleQuelle = (piece: PieceCatalogue): PiecePrete => ({
  piece,
  origine: 'catalogue',
  reference: { ref_type: 'catalogue', ref_id: piece.id },
  catalogue: piece,
  champsCorriges: [],
  caracteristiquesRefusees: false,
});

/** Tous les textes affichés. */
function textes(noeud: unknown): string[] {
  if (typeof noeud === 'string') return [noeud];
  if (Array.isArray(noeud)) return noeud.flatMap(textes);
  return noeud && typeof noeud === 'object' && 'children' in noeud ? textes(noeud.children) : [];
}

const champs = Object.values(schemasCaracteristiques).flatMap((schema) => Object.keys(schema.shape));
const NOM_DE_CHAMP = new RegExp(`(?:${[...champs, 'tension_v', 'gaz_pct'].filter((nom) => nom.includes('_')).join('|')})`);

async function verifier(piece: PieceCatalogue) {
  const rendu = await render(<FichePiece prete={telleQuelle(piece)} />, { wrapper: ThemeAtelier });
  const lus = textes(screen.toJSON()).map((texte) => texte.replace(/\u00A0/g, ' '));
  const tout = lus.join('\n');
  expect(lus.filter((texte) => texte.trim() === '' || /^(0|ok|-)$/i.test(texte.trim()))).toEqual([]);
  expect(tout).not.toMatch(/undefined|null|NaN|\{\{/);
  expect(tout).not.toMatch(/(^|[^\d,.])0\s?(g|A|V|S|C|mm|mAh|pouces)\b/m);
  expect(tout).not.toMatch(NOM_DE_CHAMP);
  const reserves = (piece.source.reserves ?? []).map((code) => fr.cat.reserve[code]);
  expect(lus).toEqual(expect.arrayContaining(reserves));
  // Une remarque peut être écrite comme le texte d'une réserve : elle n'est cherchée que hors des réserves.
  const reste = lus.filter((texte) => !reserves.includes(texte)).join('\n');
  if (piece.source.remarque) expect(reste).not.toContain(piece.source.remarque);
  await rendu.unmount();
}

// Le premier rendu charge les composants (environ 1 s) : il est fait hors des tests (BUG-010).
beforeAll(async () => {
  await verifier(chargerCatalogue().pieces[0]);
}, 30_000);

// Délai large : un rendu par pièce, et le catalogue grandit (jusqu'à 1 500 pièces).
it.each(CATEGORIES)('%s : chaque pièce du catalogue', async (categorie) => {
  for (const piece of chargerCatalogue().pieces.filter((p) => p.categorie === categorie)) {
    try {
      await verifier(piece);
    } catch (erreur) {
      throw new Error(piece.id, { cause: erreur });
    }
  }
}, 60_000);

describe('données absentes', () => {
  it.each([
    ['chassis', ["Taille d'hélice annoncée", 'Entraxe des trous moteur', 'Entraxe de la pile FC/ESC', 'Tailles de caméra acceptées']],
    ['moteur', ['Taille', 'KV', 'Entraxe des trous moteur', 'Courant maximal', 'Batteries acceptées']],
    ['helice', ['Diamètre', 'Pas', 'Nombre de pales']],
    ['esc', ['Courant continu par moteur', 'Batteries acceptées', 'Entraxe de fixation']],
    ['fc', ['Batteries acceptées', 'Entraxe de fixation']],
    ['batterie', ["Nombre d'éléments (S)", 'Capacité', 'Taux de décharge (C)', 'Type de batterie']],
    ['camera', ['Taille de la caméra']],
    ['vtx', ['Alimentation', 'Entraxe de fixation']],
    ['recepteur', []],
  ])('%s sans aucune donnée', (categorie, libelles) => {
    expect(lignes(categorie)).toEqual(libelles.map((libelle) => [libelle, MANQUE]));
  });
});

describe('valeurs', () => {
  it('châssis : une taille d’hélice suffit ; tous les entraxes et formats', () => {
    expect(lignes('chassis', { helice_max_po: 5.1 })[0]).toEqual(['Hélice maximale annoncée', insecable('5,1 pouces')]);
    expect(lignes('chassis', { helice_max_po: 5.1 })[1][0]).toBe('Entraxe des trous moteur');
    expect(
      lignes('chassis', {
        helice_max_po: 5.1,
        helice_conseillee_po: 5,
        entraxe_moteur_mm: [16, 16],
        autres_entraxes_moteur_mm: [[19, 19]],
        entraxes_pile_mm: [
          [20, 20],
          [30.5, 30.5],
        ],
        formats_camera: ['micro', '20mm'],
      }),
    ).toEqual([
      ['Hélice maximale annoncée', insecable('5,1 pouces')],
      ["Taille d'hélice annoncée", insecable('5 pouces')],
      ['Entraxe des trous moteur', insecable('16 × 16 mm, 19 × 19 mm')],
      ['Entraxe de la pile FC/ESC', insecable('20 × 20 mm, 30,5 × 30,5 mm')],
      ['Tailles de caméra acceptées', insecable('micro (19 mm), 20 mm')],
    ]);
  });

  it.each<[Parameters<typeof lignes>[0], string]>([
    ['moteur', 'Entraxe des trous moteur'],
    ['esc', 'Entraxe de fixation'],
    ['fc', 'Entraxe de fixation'],
    ['vtx', 'Entraxe de fixation'],
  ])('%s : tous les entraxes sur une ligne', (categorie, libelle) => {
    expect(lignes(categorie, { entraxe_mm: [30.5, 30.5], autres_entraxes_mm: [[20, 20]] })).toContainEqual([
      libelle,
      insecable('30,5 × 30,5 mm, 20 × 20 mm'),
    ]);
  });

  it('VTX : une plage suffit ; format seulement avec une caméra intégrée', () => {
    expect(lignes('vtx', { s_min: 2, s_max: 6 })).toEqual([
      ['Batteries acceptées', '2S à 6S'],
      ['Entraxe de fixation', MANQUE],
    ]);
    expect(lignes('vtx', { tension_min_v: 7, tension_max_v: 26.4, roles_integres: ['camera'] })).toEqual([
      ['Alimentation', insecable('7 à 26,4 V')],
      ['Entraxe de fixation', MANQUE],
      ['Taille de la caméra', MANQUE],
    ]);
  });

  it('batterie, plages d’une seule borne, courant de l’ESC intégré', () => {
    expect(lignes('batterie', { s: 6, capacite_mah: 1300, c: 160 }).map(([, valeur]) => valeur)).toEqual([
      '6S',
      '1\u202F300\u00A0mAh',
      '160C',
      MANQUE,
    ]);
    expect(lignes('camera', { tension_min_v: 5 })[1]).toEqual(['Alimentation', insecable('à partir de 5 V')]);
    expect(lignes('fc', { s_min: 1, s_max: 1, roles_integres: ['esc'] })).toEqual([
      ['Batteries acceptées', '1S seulement'],
      ['Entraxe de fixation', MANQUE],
      ['Courant continu par moteur', MANQUE],
    ]);
  });

  it('poids sous le gramme : jamais arrondi', async () => {
    const [piece] = creerCatalogue([fichierFictif([pieceMinimale('helice', { poids_g: 0.16 })])]).pieces;
    await render(<FichePiece prete={telleQuelle(piece)} />, { wrapper: ThemeAtelier });
    expect(screen.getByText('0,16\u00A0g')).toBeTruthy();
    expect(screen.getByLabelText("Poids d'une seule hélice, 0,16 gramme")).toBeTruthy();
  });
});
