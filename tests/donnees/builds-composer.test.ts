/** Dépôt des builds : ce que l'écran « Composer un build » (015) lui demande de plus. */
import type { BaseSql } from '@/donnees/base';
import type { Depots } from '@/donnees/depots';
import { TABLES } from '@/donnees/tables';

import { creerDepotsDeTest } from '../baseSqlJs';

let base: BaseSql;
let depots: Depots;
beforeEach(async () => {
  ({ base, depots } = await creerDepotsDeTest());
});

const noms = async () => (await depots.builds.lister()).map(({ nom }) => nom).sort();
const esc = (ref_id: string) => ({ role: 'esc', ref_type: 'catalogue', ref_id, quantite: 1 }) as const;
const SANGLE = { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 6 } as const;

describe('dupliquer', () => {
  it('copie toute la ligne et toutes les pièces ; seuls changent identifiants, nom et dates', async () => {
    const original = await depots.builds.creer({
      nom: 'A', notes: 'n', style_vol: 'course', poussee_saisie_g: 1500, poussee_saisie_pour: 'catalogue:m|perso:h|6',
    });
    await depots.builds.poserPiece(original.id, esc('e'));
    await depots.builds.poserPiece(original.id, SANGLE);
    const avant = (await depots.builds.lire(original.id))!;
    // Une colonne ajoutée plus tard doit être remplie ici : sinon, rien ne prouverait qu'elle est copiée.
    for (const colonne of Object.keys(TABLES.build.colonnes)) expect(avant).toHaveProperty(colonne, expect.anything());
    const lignes = await depots.builds.listerPieces(original.id);

    const copie = await depots.builds.dupliquer(original.id, 'A (copie)');
    const { id, cree_le, modifie_le } = copie;
    expect(id).not.toBe(original.id);
    expect(copie).toEqual({ ...avant, id, nom: 'A (copie)', cree_le, modifie_le });
    const copiees = await depots.builds.listerPieces(id);
    expect(copiees).toEqual(lignes.map((ligne, i) => ({ ...ligne, id: copiees[i].id, build_id: id })));

    await depots.builds.poserPiece(id, esc('autre'));
    await depots.builds.retirerPiece(copiees[1].id);
    expect(await depots.builds.listerPieces(original.id)).toEqual(lignes);
    expect(await depots.builds.lire(original.id)).toEqual(avant);
  });

  it('build absent : refusé, rien de créé', async () => {
    await expect(depots.builds.dupliquer('absent', 'X')).rejects.toThrow('introuvable');
    expect(await noms()).toEqual([]);
  });

  it('la copie d’un build vide n’est pas prise pour un build jamais touché', async () => {
    const { id } = await depots.builds.creer({ nom: 'A' });
    await depots.builds.modifier(id, { nom: 'Projet' });
    await depots.builds.dupliquer(id, 'Projet (copie)');
    await depots.builds.supprimerJamaisTouches();
    expect(await noms()).toEqual(['Projet', 'Projet (copie)']);
  });
});

it('builds jamais touchés : effacés ; renommé, vidé après coup ou avec un divers : gardés', async () => {
  await depots.builds.creer({ nom: 'jamais touché', style_vol: 'freestyle' });
  const renomme = await depots.builds.creer({ nom: 'x' });
  await depots.builds.modifier(renomme.id, { nom: 'renommé' });
  const vide = await depots.builds.creer({ nom: 'vidé' });
  await depots.builds.retirerPiece((await depots.builds.poserPiece(vide.id, esc('e'))).id);
  await depots.builds.poserPiece((await depots.builds.creer({ nom: 'divers' })).id, SANGLE);
  await depots.builds.supprimerJamaisTouches();
  expect(await noms()).toEqual(['divers', 'renommé', 'vidé']);
});

it('un build qui contient une pièce n’est jamais effacé, même si ses deux dates sont égales', async () => {
  const { id } = await depots.builds.creer({ nom: 'Plein' });
  await depots.builds.poserPiece(id, { role: 'divers', libelle_divers: 'Sangle', poids_divers_g: 6, quantite: 1 });
  await base.executer('UPDATE build SET modifie_le = cree_le');
  await depots.builds.supprimerJamaisTouches();
  expect(await depots.builds.lister()).toHaveLength(1);
});

it('supprimer si vide : jamais avec une pièce, ni sous un autre nom', async () => {
  const plein = await depots.builds.creer({ nom: 'N' });
  await depots.builds.poserPiece(plein.id, SANGLE);
  await depots.builds.supprimerSiVide(plein.id, 'N');
  const renomme = await depots.builds.creer({ nom: 'Autre' });
  await depots.builds.supprimerSiVide(renomme.id, 'N');
  await depots.builds.supprimerSiVide((await depots.builds.creer({ nom: 'Vide' })).id, 'Vide');
  expect(await noms()).toEqual(['Autre', 'N']);
});

it('lignes de tous les builds en une lecture', async () => {
  const a = await depots.builds.creer({ nom: 'A' });
  const b = await depots.builds.creer({ nom: 'B' });
  const lignes = [await depots.builds.poserPiece(a.id, esc('e')), await depots.builds.poserPiece(b.id, SANGLE)];
  expect(await depots.builds.listerToutesPieces()).toEqual(lignes);
});

describe('remettre une ligne (« Annuler »)', () => {
  it('à la place de celle qui l’a remplacée, à l’identique', async () => {
    const { id } = await depots.builds.creer({ nom: 'A' });
    const avant = await depots.builds.poserPiece(id, { ...esc('e'), quantite: 3 });
    await depots.builds.poserPiece(id, esc('f'));
    await depots.builds.remettrePiece(avant);
    expect(await depots.builds.listerPieces(id)).toEqual([avant]);
  });

  it('un divers revient sans remplacer les autres', async () => {
    const { id } = await depots.builds.creer({ nom: 'A' });
    const sangle = await depots.builds.poserPiece(id, SANGLE);
    const vis = await depots.builds.poserPiece(id, { ...SANGLE, libelle_divers: 'Vis' });
    await depots.builds.retirerPiece(sangle.id);
    await depots.builds.remettrePiece(sangle);
    expect(await depots.builds.listerPieces(id)).toEqual(expect.arrayContaining([sangle, vis]));
  });

  it('une pièce déjà introuvable revient aussi', async () => {
    const { id } = await depots.builds.creer({ nom: 'A' });
    await base.executer(
      "INSERT INTO build_piece (id, build_id, role, ref_type, ref_id, quantite) VALUES ('l', ?, 'esc', 'perso', 'disparue', 1)",
      [id],
    );
    const [perdue] = await depots.builds.listerPieces(id);
    await depots.builds.retirerPiece(perdue.id);
    await depots.builds.remettrePiece(perdue);
    expect(await depots.builds.listerPieces(id)).toEqual([perdue]);
  });

  it('build supprimé entre-temps : échoue, sans ligne orpheline', async () => {
    const { id } = await depots.builds.creer({ nom: 'A' });
    const ligne = await depots.builds.poserPiece(id, esc('e'));
    await depots.builds.supprimer(id);
    await expect(depots.builds.remettrePiece(ligne)).rejects.toThrow('introuvable');
    expect(await depots.builds.listerToutesPieces()).toEqual([]);
  });
});
