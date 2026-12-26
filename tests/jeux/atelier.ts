import type { creerDepotsDeTest } from '../baseSqlJs';

type Depots = Awaited<ReturnType<typeof creerDepotsDeTest>>['depots'];

/** Début d'un JPEG, en base64. */
export const PHOTO = '/9j/4AAQSkZJRgABAQAAAQABAAD/';
export const CHEMIN_PHOTO = 'photos/hibou.jpg';

/** Remplit **toutes** les tables, avec des champs vides et des lignes archivées. */
export async function remplirAtelier(depots: Depots) {
  const moteur = await depots.piecesPerso.creer({
    categorie: 'moteur',
    nom: 'Moteur « Été » 2207 \u{1F681}',
    marque: "L'Atelier; DROP TABLE quad",
    poids_g: 32.5,
    prix_centimes: 1999,
    caracteristiques: {
      kv: 1950,
      entraxe_mm: [16, 16],
      poussee: [
        {
          helice: { diametre_po: 5.1, pas_po: 3.6, pales: 3 },
          s: 6,
          points: [{ gaz_pct: 50, poussee_g: 640, courant_a: 9.8 }, { gaz_pct: 100, poussee_g: 1650, courant_a: 41 }],
        },
      ],
    },
  });
  const sansPoids = await depots.piecesPerso.creer({
    categorie: 'chassis',
    nom: 'Châssis corrigé',
    caracteristiques: {},
    id_catalogue_origine: 'cha-exemple',
  });
  await depots.piecesPerso.archiver(sansPoids.id);

  const build = await depots.builds.creer({ nom: 'Hibou', notes: 'ligne 1\nligne 2', style_vol: 'freestyle', poussee_saisie_g: 1500.5, poussee_saisie_pour: 'perso:id-1|-|6' });
  await depots.builds.creer({ nom: '' });
  // Ordre volontairement différent de celui des rôles.
  await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 2, libelle_divers: 'Sangle', poids_divers_g: 0.1 });
  await depots.builds.poserPiece(build.id, { role: 'moteur', ref_type: 'perso', ref_id: moteur.id, quantite: 4 });
  await depots.builds.poserPiece(build.id, { role: 'divers', quantite: 1, libelle_divers: 'GoPro' });
  await depots.builds.poserPiece(build.id, { role: 'chassis', ref_type: 'catalogue', ref_id: 'cha-exemple', quantite: 1 });

  const quad = await depots.quads.creer(
    { nom: 'Hibou', photo_chemin: CHEMIN_PHOTO, build_origine_id: build.id, date_construction: '2026-12-20', poids_pese_g: 612.3, poids_pese_le: '2026-12-21T09:30:00.000Z' },
    [
      { role: 'moteur', ref_type: 'perso', ref_id: moteur.id, quantite: 4, instantane: { ...moteur } },
      { role: 'divers', quantite: 1, instantane: { libelle_divers: 'Sangle' } },
      { role: 'chassis', ref_type: 'catalogue', ref_id: 'cha-exemple', quantite: 1, instantane: { nom: 'Châssis', poids_g: 120 } },
    ],
  );
  const [posee] = (await depots.quads.listerPieces(quad.id)).lignes;
  await depots.quads.remplacerPiece(
    posee.id,
    { role: 'moteur', ref_type: 'catalogue', ref_id: 'mot-neuf', quantite: 4, instantane: { nom: 'Neuf', ancien_champ: [1, null] } },
    'Crash',
  );
  const ancien = await depots.quads.creer({ nom: 'Ancien' });
  await depots.quads.archiver(ancien.id);

  const [b1, b2] = await depots.batteries.creerSerie([
    { code: 'ABCDEFG2', numero: 'B-001', nom: 'Verte', s: 6, capacite_mah: 1100, c: 120, chimie: 'li_ion', marque: 'M', date_achat: '2026-11-02', prix_centimes: 0, poids_g: 198.4 },
    { code: 'ABCDEFG3', numero: 'B-001', s: 1, capacite_mah: 300 },
  ]);
  await depots.cycles.ajouter(b1.id, { quad_id: quad.id, duree_vol_s: 0, tension_repos_mv_par_element: 3750 });
  await depots.cycles.ajouter(b1.id);
  await depots.cycles.annulerDernier(b1.id);
  await depots.batteries.marquerChargee(b1.id);
  await depots.batteries.marquerEnStockage(b2.id);
  await depots.batteries.changerEtat(b2.id, 'gonflee');
  await depots.batteriesQuads.associer(b2.id, quad.id);
  await depots.batteriesQuads.associer(b1.id, quad.id);
  await depots.resistancesInternes.ajouter({ batterie_id: b1.id, valeur_totale_mohm: 12.6, valeurs_par_element_mohm: [2.1, 2, 2.2, 2.1, 2.1, 2.1] });
  await depots.resistancesInternes.ajouter({ batterie_id: b1.id, valeur_totale_mohm: 13 });
  await depots.reglages.ecrire('rappel_sauvegarde', 'mensuel');
  await depots.reglages.ecrire('jours_rappel_stockage', '3');

  return { moteur, build, quad, ancien, b1, b2 };
}
