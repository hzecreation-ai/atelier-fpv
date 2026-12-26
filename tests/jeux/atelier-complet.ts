/**
 * Téléphone rempli pour montrer chaque écran dans ses états utiles (033, accessibilité) : batteries de tous les états,
 * builds complet, en alerte, incomplet, vide et abîmé, quads pesé, vide et abîmé, pièces du pilote.
 */
import type { BaseSql } from '@/donnees/base';
import type { Depots } from '@/donnees/depots';
import type { Role } from '@/donnees/types';
import { ajouterPiece, corrigerPiece, saisirPoussee } from '@/pieces';
import { monterDivers, monterPiece } from '@/quads/changements';
import { validerBuild } from '@/quads/validation';

type Pieces = Partial<Record<Role, string>>;

export const CATALOGUE: Pieces & { moteur: string } = {
  chassis: 'chassis-tbs-source-one-v6-5po',
  moteur: 'moteur-iflight-xing2-2207-1855kv',
  helice: 'helice-gemfan-hurricane-mck-51466-3',
  fc: 'fc-speedybee-f405-v4-30x30',
  esc: 'esc-speedybee-bls-55a-30x30',
  batterie: 'batterie-tattu-r-line-v6-6s-1300-160c-st',
  camera: 'camera-foxeer-micro-toothless-3',
  vtx: 'vtx-speedybee-tx-ultra',
  recepteur: 'recepteur-geprc-elrs-nano',
};
const NOM_LONG = 'Freestyle 5 pouces 6S du printemps, châssis de réserve et moteurs refaits';
const JOUR_MS = 864e5;

export type Ids = Awaited<ReturnType<typeof remplirAtelierComplet>>;

/** `depots` et `base` : ceux d'une base neuve, à l'heure du jour. */
export async function remplirAtelierComplet(depots: Depots & Parameters<typeof validerBuild>[0], base: BaseSql) {
  const batterie = async (code: string, numero: string, plus: object = {}) =>
    (await depots.batteries.creer({ code, numero, s: 6, capacite_mah: 1300, c: 160, ...plus })).id;
  const bonne = await batterie('ABCDEFG2', 'B-07', { nom: 'Verte', marque: 'Tattu', chimie: 'lipo' });
  const surveillee = await batterie('ABCDEFG3', 'B-04');
  const gonflee = await batterie('ABCDEFG4', 'B-03');
  const retiree = await batterie('ABCDEFG5', 'B-02', { s: 4 });
  const illisible = await batterie('ABCDEFG6', 'B-01');
  const neuve = await batterie('ABCDEFG7', 'B-09', { nom: NOM_LONG });

  const noter = async (id: string, nombre: number) => {
    for (let i = 0; i < nombre; i += 1) await depots.cycles.ajouter(id);
  };
  await noter(bonne, 4);
  await noter(gonflee, 2);
  await noter(retiree, 3);
  for (const [jours, total] of [[60, 14], [30, 15.5], [2, 18.2]]) {
    await depots.resistancesInternes.ajouter({
      batterie_id: bonne,
      date: new Date(Date.now() - jours * JOUR_MS).toISOString(),
      valeur_totale_mohm: total,
      valeurs_par_element_mohm: [2.1, 2, 2.2, 2.1, 2.1, total - 10.5],
    });
  }
  await depots.resistancesInternes.ajouter({ batterie_id: gonflee, valeur_totale_mohm: 40 });
  await depots.batteries.marquerChargee(bonne);
  await depots.batteries.marquerChargee(gonflee);
  await depots.batteries.changerEtat(surveillee, 'a_surveiller');
  await depots.batteries.changerEtat(gonflee, 'gonflee');
  await depots.batteries.changerEtat(retiree, 'retiree');
  await base.executerScript(
    `PRAGMA ignore_check_constraints = ON;
     UPDATE batterie SET etat = 'neuve' WHERE id = '${illisible}';
     UPDATE batterie SET chargee_depuis = '${new Date(Date.now() - 4 * JOUR_MS).toISOString()}' WHERE id = '${gonflee}';
     PRAGMA ignore_check_constraints = OFF`,
  );

  const perso = await ajouterPiece(depots, {
    categorie: 'moteur', nom: 'Moteur maison 2207', marque: null, poids_g: 33, prix_centimes: 1990, caracteristiques: { kv: 1900 },
  });
  await corrigerPiece(depots, CATALOGUE.moteur, { poids_g: 35, prix_centimes: 2190 });

  const creerBuild = async (nom: string, pieces: Pieces) => {
    const { id } = await depots.builds.creer({ nom, style_vol: 'freestyle' });
    for (const [role, ref_id] of Object.entries(pieces)) {
      await depots.builds.poserPiece(id, { role: role as Role, ref_type: 'catalogue', ref_id, quantite: role === 'moteur' || role === 'helice' ? 4 : 1 });
    }
    return id;
  };
  const complet = await creerBuild(NOM_LONG, CATALOGUE);
  const divers = (await depots.builds.poserPiece(complet, { role: 'divers', libelle_divers: 'GoPro', poids_divers_g: 165, quantite: 1 })).id;
  /** « Vapor-D5 » des maquettes 016 à 018 : une alerte rouge, une orange. */
  const alerte = await creerBuild('Vapor-D5', {
    ...CATALOGUE, chassis: 'chassis-geprc-vapor-d5', esc: 'esc-speedybee-bls-35a-mini-v2-4-en-1', camera: 'camera-foxeer-mini-toothless-3',
  });
  const { chassis, moteur, helice, batterie: batteriePrevue } = CATALOGUE;
  const incomplet = await creerBuild('Incomplet', { chassis, moteur, helice });
  await saisirPoussee(depots, incomplet, 1500);
  // La poussée saisie ne vaut plus pour ce moteur : « À vérifier ».
  await depots.builds.poserPiece(incomplet, { role: 'moteur', ref_type: 'perso', ref_id: perso, quantite: 4 });
  const vide = await creerBuild('À composer', {});
  const introuvable = await creerBuild('Pièce disparue', { chassis, batterie: batteriePrevue });
  await base.executer("UPDATE build_piece SET ref_id = 'chassis-disparu' WHERE build_id = ? AND role = 'chassis'", [introuvable]);

  const valider = async (build: string, nom: string) => (await validerBuild(depots, build, { nom, date_construction: '2026-11-02' }))!;
  const quad = await valider(complet, NOM_LONG);
  await monterPiece(depots, quad, 'esc', { ref_type: 'catalogue', ref_id: 'esc-speedybee-bls-35a-mini-v2-4-en-1' });
  await monterDivers(depots, quad, { nom: 'Antenne', poids_g: 12, prix_centimes: null });
  await monterDivers(depots, quad, { nom: 'Sangle', poids_g: 6, prix_centimes: 300 });
  await monterPiece(depots, quad, 'esc', { ref_type: 'catalogue', ref_id: CATALOGUE.esc! });
  await depots.quads.peser(quad, 690);
  await depots.quads.modifier(quad, { notes: 'Hélices changées après la chute.\nÀ revoir : serrage du bras avant.' });
  for (const id of [bonne, gonflee, retiree]) await depots.batteriesQuads.associer(id, quad).catch(() => {});
  await base.executer('INSERT OR IGNORE INTO batterie_quad (batterie_id, quad_id) VALUES (?, ?), (?, ?), (?, ?)', [
    gonflee, quad, retiree, quad, illisible, quad,
  ]);
  const quadVide = await valider(vide, 'Projet');
  const quadAbime = await valider(introuvable, 'Abîmé').catch(() => null);
  const autre = quadAbime ?? (await valider(incomplet, 'Abîmé'));
  await depots.quads.modifier(autre, { photo_chemin: 'photos/disparue.jpg' });
  const lues = await base.lire<{ id: string; role: Role; quad_id: string }>('SELECT id, role, quad_id FROM quad_piece ORDER BY rowid');
  const montee = (quadId: string, role: Role) => lues.find((ligne) => ligne.quad_id === quadId && ligne.role === role)!.id;
  const abimee = montee(autre, 'chassis');
  await base.executer("UPDATE quad_piece SET instantane = '{}' WHERE id = ?", [abimee]);

  return {
    bonne, surveillee, gonflee, retiree, illisible, neuve,
    perso, complet, alerte, incomplet, vide, introuvable, divers,
    quad, quadVide, quadAbime: autre, abimee,
    moteurMonte: montee(quad, 'moteur'), diversMonte: montee(quad, 'divers'),
  };
}
