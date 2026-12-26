/** BUG-016, revue + QA : tailles touchées par la lecture en mm vendus, et hélices saisies par le pilote. */
import { controlerCompatibilite } from '@/domaine/compatibilite/controler';
import { controlerKv } from '@/domaine/compatibilite/electrique';
import type { BuildResolu, LigneBuild } from '@/domaine/modele/build';
import type { Piece } from '@/domaine/modele/piece';
import { REPERES_KV } from '@/domaine/parametres';
import { ajouterPiece, chargerPieces, corrigerPiece } from '@/pieces';
import { controler, pieceAjoutee, SAISIE_VIDE } from '@/ui/pieces/saisie';

import { creerDepotsDeTest } from '../baseSqlJs';

const HELICE = (diametre_po: number) =>
  ({ id: 'h', categorie: 'helice', nom: 'Hélice', poids_g: 0.3, caracteristiques: { diametre_po } }) as Piece;

function build(helice: Piece, s: number, kv: number, s_max?: number): BuildResolu {
  const lignes = [
    { role: 'moteur', quantite: 4, piece: { id: 'm', categorie: 'moteur', nom: 'Moteur', poids_g: 2, caracteristiques: { taille: '0802', kv, s_max } } },
    { role: 'helice', quantite: 4, piece: helice },
    { role: 'batterie', quantite: 1, piece: { id: 'b', categorie: 'batterie', nom: 'Lipo', poids_g: 9, caracteristiques: { s, capacite_mah: 300 } } },
  ];
  return { id: 'q', nom: 'Whoop', lignes: lignes as LigneBuild[] };
}

it('au centième de pouce, de 0,5 à 8 : seuls 1,4 et 1,8 changent de ligne par rapport au mm entier', () => {
  const changees = new Set<number>();
  for (let centiemes = 50; centiemes <= 800; centiemes += 1) {
    const po = centiemes / 100;
    const tailles = { mm: Math.round(po * 25.4), po };
    const ligne = REPERES_KV.find((r) => tailles[r.unite] >= r.diametre_min && tailles[r.unite] <= r.diametre_max);
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const repere = ligne?.reperes.find((r) => r.s === s);
      const min = repere?.kv_min;
      // Au-dessus du rouge, le message cite toujours la ligne de l'hélice (BUG-018).
      if (controlerKv(build(HELICE(po), s, (repere?.kv_rouge ?? 0) + 1)).message.parametres.min !== min) changees.add(po);
    }
  }
  expect([...changees]).toEqual([1.4, 1.8]);
});

describe('hélice du pilote, du formulaire au contrôle', () => {
  const RESULTATS = [[1, 30000], [1, 36000], [2, 14000], [3, 14000]] as const;
  const resultats = (helice: Piece) =>
    RESULTATS.map(([s, kv]) => {
      const { niveau, message } = controlerKv(build(helice, s, kv));
      return [niveau, message.textes?.taille[0].parametres.taille];
    });

  it.each([
    [['1,4', '1,38'], [['non_verifie', 35], ['orange', 35], ['non_verifie', 35], ['orange', 35]]],
    [['1,8', '1,77'], [['orange', 45], ['rouge', 45], ['non_verifie', 45], ['rouge', 45]]],
  ])('ajoutée en %j pouce : même résultat', async (textes, attendu) => {
    const { depots } = await creerDepotsDeTest();
    for (const texte of textes) {
      const saisie = { ...SAISIE_VIDE, categorie: 'helice' as const, nom: texte, poids: '0,3', lignes: { 'cat.champ.diametre_po': [texte] } };
      const lue = controler(saisie);
      expect(lue.erreurs).toEqual([]);
      const id = await ajouterPiece(depots, pieceAjoutee(saisie, lue));
      expect(resultats((await chargerPieces(depots)).lire('perso', id)!.piece)).toEqual(attendu);
    }
  });

  it('pièce du catalogue corrigée de 1,4 à 1,42 pouce : lue 36 mm', async () => {
    const { depots } = await creerDepotsDeTest();
    await corrigerPiece(depots, 'helice-gemfan-35mm-3', { caracteristiques: { diametre_po: 1.42 } });
    const { piece } = (await chargerPieces(depots)).lire('catalogue', 'helice-gemfan-35mm-3')!;
    expect(resultats(piece)).toEqual([['orange', 36], ['rouge', 36], ['ok', 36], ['rouge', 36]]);
  });
});

it.each([1.38, 1.4, 1.77, 1.8])('moteur annoncé 1S monté en 2S avec une hélice de %s pouce : rouge au contrôle des éléments', (po) => {
  const controles = controlerCompatibilite(build(HELICE(po), 2, 22000, 1));
  expect(controles.find((c) => c.controle === 'elements')?.niveau).toBe('rouge');
});
