/**
 * Tous les écrans de l'appli, avec leurs états utiles (033, accessibilité). La clé est le fichier de `app/`.
 * Un écran ajouté sans sa ligne ici fait échouer `tests/ui/accessibilite.test.tsx`.
 */
import fr from '@/i18n/fr.json';
import { cleLicence, groupesLicences, type EntreeLicence } from '@/licences';

import { CATALOGUE, type Ids } from './atelier-complet';

/** Ce que fait le pilote une fois l'écran ouvert. Le nom est le début de ce que lit le lecteur d'écran. */
export type Geste =
  | { appui: string; role?: 'button' | 'radio' | 'checkbox' }
  | { champ: string; texte: string }
  /** Devant la caméra. */
  | { qr: string };

export interface EtatEcran {
  nom: string;
  adresse: (ids: Ids) => string;
  gestes?: readonly Geste[];
  /** Téléphone sans aucune donnée du pilote. */
  vide?: true;
  /** Base illisible. */
  panne?: true;
  camera?: 'refusee';
  notifications?: 'bloquee' | 'a_demander';
  /** Fichier rendu par le téléphone à « Importer une sauvegarde ». */
  fichier?: 'valable' | 'abime';
  /** Pourquoi cet état peut se passer de titre. */
  sansTitre?: string;
}

const { bat, build, cal, cat, commun, perso, quad, sauvegarde } = fr;
const appui = (nom: string, role?: 'radio' | 'checkbox'): Geste => ({ appui: nom, role });
const SAISIE_BATTERIE: readonly Geste[] = [{ champ: cat.champ.s, texte: '6' }, { champ: cat.champ.capacite_mah, texte: '1300' }];
const ALERTE = 'alerte rouge';
const ENTREES = groupesLicences().flatMap(({ data }) => data);
const lienLicence = (choisie: (entree: EntreeLicence) => boolean) => `/plus/licences/${encodeURIComponent(cleLicence(ENTREES.find(choisie)!))}`;
const NOM_LE_PLUS_LONG = Math.max(...ENTREES.map(({ nom }) => nom.length));

export const ECRANS: Readonly<Record<string, readonly EtatEcran[]>> = {
  '(onglets)/atelier': [
    { nom: 'rempli', adresse: () => '/atelier' },
    { nom: 'vide', adresse: () => '/atelier', vide: true },
    { nom: 'erreur', adresse: () => '/atelier', panne: true },
  ],
  '(onglets)/batteries': [
    { nom: 'rempli, dont gonflée', adresse: () => '/batteries' },
    { nom: 'rappels coupés, tri ouvert', adresse: () => '/batteries', notifications: 'bloquee', gestes: [appui('Tri')] },
    { nom: 'menu', adresse: () => '/batteries', gestes: [appui(bat.liste['menu.a11y'])] },
    { nom: 'vide', adresse: () => '/batteries', vide: true },
    { nom: 'erreur', adresse: () => '/batteries', panne: true },
  ],
  '(onglets)/builds': [
    { nom: 'rempli', adresse: () => '/builds' },
    { nom: 'vide', adresse: () => '/builds', vide: true },
    { nom: 'erreur', adresse: () => '/builds', panne: true },
  ],
  '(onglets)/plus/index': [{ nom: 'rempli', adresse: () => '/plus' }],
  '(onglets)/plus/a-propos': [{ nom: 'rempli', adresse: () => '/plus/a-propos' }],
  '(onglets)/plus/glossaire': [{ nom: 'rempli', adresse: () => '/plus/glossaire' }],
  '(onglets)/plus/licences/index': [{ nom: 'rempli', adresse: () => '/plus/licences' }],
  '(onglets)/plus/licences/[cle]': [
    { nom: 'nom le plus long', adresse: () => lienLicence(({ nom }) => nom.length === NOM_LE_PLUS_LONG) },
    { nom: 'sans mention de copyright', adresse: () => lienLicence(({ sans_copyright }) => sans_copyright === true) },
    { nom: 'plusieurs textes', adresse: () => lienLicence(({ textes }) => textes.length > 1) },
  ],
  '(onglets)/plus/catalogue': [
    { nom: 'rempli', adresse: () => '/plus/catalogue' },
    { nom: 'recherche', adresse: () => '/plus/catalogue', gestes: [{ champ: cat.recherche, texte: '2207 1855' }] },
    { nom: 'recherche sans résultat', adresse: () => '/plus/catalogue', gestes: [{ champ: cat.recherche, texte: 'zzzz' }] },
    { nom: 'pièces du pilote illisibles', adresse: () => '/plus/catalogue', panne: true },
  ],
  '(onglets)/plus/rappel': [
    { nom: 'rempli', adresse: () => '/plus/rappel' },
    { nom: 'rappels coupés', adresse: () => '/plus/rappel', notifications: 'bloquee' },
    { nom: 'erreur', adresse: () => '/plus/rappel', panne: true },
  ],
  '(onglets)/plus/sauvegarde': [
    { nom: 'rempli', adresse: () => '/plus/sauvegarde' },
    { nom: 'rappels coupés', adresse: () => '/plus/sauvegarde', notifications: 'bloquee' },
    { nom: 'vide', adresse: () => '/plus/sauvegarde', vide: true },
    { nom: 'erreur', adresse: () => '/plus/sauvegarde', panne: true },
  ],
  'batteries/ajouter': [
    { nom: 'erreurs', adresse: () => '/batteries/ajouter', gestes: [{ champ: bat.ajout.numero, texte: ' ' }, appui('Enregistrer')] },
    { nom: 'série', adresse: () => '/batteries/ajouter', gestes: [appui(bat.ajout['plus.a11y'])] },
    { nom: 'une ajoutée', adresse: () => '/batteries/ajouter', gestes: [...SAISIE_BATTERIE, { champ: bat.ajout.numero, texte: 'FREESTYLE-6S-12' }, appui('Enregistrer')] },
    { nom: 'série ajoutée', adresse: () => '/batteries/ajouter', gestes: [...SAISIE_BATTERIE, appui(bat.ajout['plus.a11y']), appui('Enregistrer')] },
    { nom: 'abandon', adresse: () => '/batteries/ajouter', gestes: [appui(bat.ajout['plus.a11y']), appui(commun.annuler)] },
    { nom: 'erreur', adresse: () => '/batteries/ajouter', panne: true },
  ],
  'batteries/marquer/[sens]': [
    { nom: 'charger', adresse: () => '/batteries/marquer/charger', gestes: [appui('Batterie B-04', 'checkbox')] },
    { nom: 'stocker, rien de coché', adresse: () => '/batteries/marquer/stocker' },
    { nom: 'vide', adresse: () => '/batteries/marquer/charger', vide: true },
  ],
  'batteries/planche/index': [
    { nom: 'rempli', adresse: () => '/batteries/planche', gestes: [appui('Batterie B-07', 'checkbox')] },
    { nom: 'vide', adresse: () => '/batteries/planche', vide: true },
  ],
  'batteries/planche/apercu': [
    { nom: 'rempli', adresse: ({ bonne, neuve }) => `/batteries/planche/apercu?ids=${bonne},${neuve}` },
    { nom: 'vide', adresse: () => '/batteries/planche/apercu' },
  ],
  'batteries/scanner': [
    { nom: 'viser', adresse: () => '/batteries/scanner' },
    { nom: 'autre code', adresse: () => '/batteries/scanner', gestes: [{ qr: 'https://exemple.test' }], sansTitre: 'police agrandie : la place va à l’image' },
    { nom: 'étiquette inconnue', adresse: () => '/batteries/scanner', gestes: [{ qr: 'AFPV:B:ZZZZZZZ2' }] },
    { nom: 'caméra refusée', adresse: () => '/batteries/scanner', camera: 'refusee' },
  ],
  'batteries/[id]/etat': [
    { nom: 'bonne', adresse: ({ bonne }) => `/batteries/${bonne}/etat` },
    { nom: 'à surveiller', adresse: ({ surveillee }) => `/batteries/${surveillee}/etat` },
    { nom: 'gonflée', adresse: ({ gonflee }) => `/batteries/${gonflee}/etat` },
    { nom: 'gonflée, question', adresse: ({ gonflee }) => `/batteries/${gonflee}/etat`, gestes: [appui(bat.etat.bonne, 'radio')] },
    { nom: 'illisible', adresse: ({ illisible }) => `/batteries/${illisible}/etat` },
  ],
  'batteries/[id]/index': [
    { nom: 'cycle noté', adresse: ({ bonne }) => `/batteries/${bonne}`, gestes: [appui('+1 cycle')] },
    { nom: 'à surveiller', adresse: ({ surveillee }) => `/batteries/${surveillee}` },
    { nom: 'gonflée', adresse: ({ gonflee }) => `/batteries/${gonflee}` },
    { nom: 'retirée', adresse: ({ retiree }) => `/batteries/${retiree}` },
    { nom: 'menu', adresse: ({ neuve }) => `/batteries/${neuve}`, gestes: [appui(bat.fiche['menu.a11y'])] },
    { nom: 'retirée, menu', adresse: ({ retiree }) => `/batteries/${retiree}`, gestes: [appui(bat.fiche['menu.a11y'])] },
    {
      nom: 'gonflée, suppression',
      adresse: ({ gonflee }) => `/batteries/${gonflee}`,
      gestes: [appui(bat.fiche['menu.a11y']), appui('Supprimer')],
    },
  ],
  'batteries/[id]/modifier': [{ nom: 'rempli', adresse: ({ bonne }) => `/batteries/${bonne}/modifier` }],
  'batteries/[id]/resistance/ajouter': [
    { nom: 'erreur', adresse: ({ bonne }) => `/batteries/${bonne}/resistance/ajouter`, gestes: [appui(bat.ri.enregistrer)] },
    { nom: 'par élément', adresse: ({ bonne }) => `/batteries/${bonne}/resistance/ajouter`, gestes: [appui(bat.ri.par_element, 'radio')] },
  ],
  'batteries/[id]/resistance/index': [
    { nom: 'mesure ouverte', adresse: ({ bonne }) => `/batteries/${bonne}/resistance`, gestes: [appui('18,2 milliohms')] },
    { nom: 'vide', adresse: ({ neuve }) => `/batteries/${neuve}/resistance` },
    { nom: 'gonflée', adresse: ({ gonflee }) => `/batteries/${gonflee}/resistance` },
  ],
  'build/[id]/ajouter/[role]': [{ nom: 'erreurs', adresse: ({ vide }) => `/build/${vide}/ajouter/moteur`, gestes: [appui(perso.enregistrer)] }],
  'build/[id]/choisir/[role]': [
    { nom: 'pièce en place', adresse: ({ complet }) => `/build/${complet}/choisir/fc` },
    { nom: 'sans résultat', adresse: ({ vide }) => `/build/${vide}/choisir/moteur`, gestes: [{ champ: cat.recherche, texte: 'zzzz' }] },
  ],
  'build/[id]/comparer/index': [{ nom: 'rempli', adresse: ({ complet }) => `/build/${complet}/comparer` }],
  'build/[id]/comparer/[autre]': [
    { nom: ALERTE, adresse: ({ complet, alerte }) => `/build/${complet}/comparer/${alerte}?premier=${complet}` },
    { nom: 'incomplet', adresse: ({ complet, incomplet }) => `/build/${complet}/comparer/${incomplet}?premier=${complet}` },
  ],
  'build/[id]/divers': [
    { nom: 'erreurs', adresse: ({ vide }) => `/build/${vide}/divers`, gestes: [appui(build.divers.valider)] },
    { nom: 'modifier', adresse: ({ complet, divers }) => `/build/${complet}/divers?ligne=${divers}` },
  ],
  'build/[id]/glossaire': [{ nom: 'rempli', adresse: ({ complet }) => `/build/${complet}/glossaire` }],
  'build/[id]/index': [
    { nom: 'complet', adresse: ({ complet }) => `/build/${complet}` },
    { nom: ALERTE, adresse: ({ alerte }) => `/build/${alerte}` },
    { nom: 'incomplet, poussée à vérifier', adresse: ({ incomplet }) => `/build/${incomplet}` },
    { nom: 'vide', adresse: ({ vide }) => `/build/${vide}` },
    { nom: 'pièce introuvable', adresse: ({ introuvable }) => `/build/${introuvable}` },
    { nom: 'menu', adresse: ({ complet }) => `/build/${complet}`, gestes: [appui(build.menu.a11y)] },
    { nom: 'suppression', adresse: ({ complet }) => `/build/${complet}`, gestes: [appui(build.menu.a11y), appui(build.menu.supprimer)] },
  ],
  'build/[id]/origine': [
    { nom: 'complet', adresse: ({ complet }) => `/build/${complet}/origine` },
    { nom: 'incomplet', adresse: ({ incomplet }) => `/build/${incomplet}/origine` },
  ],
  'build/[id]/piece/[piece]': [{ nom: 'corrigée', adresse: ({ vide }) => `/build/${vide}/piece/${CATALOGUE.moteur}` }],
  'build/[id]/poussee': [
    { nom: 'erreur', adresse: ({ complet }) => `/build/${complet}/poussee`, gestes: [appui(cal.poussee.utiliser)] },
    {
      nom: 'douteuse',
      adresse: ({ complet }) => `/build/${complet}/poussee`,
      gestes: [{ champ: cal.poussee.saisie_libelle, texte: '6000' }],
    },
  ],
  'build/[id]/resultats': [
    { nom: 'complet', adresse: ({ complet }) => `/build/${complet}/resultats` },
    { nom: ALERTE, adresse: ({ alerte }) => `/build/${alerte}/resultats` },
    { nom: 'incomplet, poussée à vérifier', adresse: ({ incomplet }) => `/build/${incomplet}/resultats` },
    { nom: 'vide', adresse: ({ vide }) => `/build/${vide}/resultats` },
  ],
  'build/[id]/valider': [
    { nom: ALERTE, adresse: ({ alerte }) => `/build/${alerte}/valider` },
    { nom: 'pièce introuvable', adresse: ({ introuvable }) => `/build/${introuvable}/valider` },
    {
      nom: 'nom manquant',
      adresse: ({ vide }) => `/build/${vide}/valider`,
      gestes: [{ champ: quad.champ.nom, texte: ' ' }, appui(quad.valider.creer)],
    },
  ],
  'catalogue/ajouter': [{ nom: 'erreurs', adresse: () => '/catalogue/ajouter', gestes: [appui(perso.enregistrer)] }],
  'catalogue/mes-pieces': [
    { nom: 'rempli', adresse: () => '/catalogue/mes-pieces' },
    { nom: 'vide', adresse: () => '/catalogue/mes-pieces', vide: true },
    { nom: 'erreur', adresse: () => '/catalogue/mes-pieces', panne: true },
  ],
  'catalogue/modifier/[id]': [
    { nom: 'pièce corrigée', adresse: () => `/catalogue/modifier/${CATALOGUE.moteur}` },
    { nom: 'pièce du pilote', adresse: ({ perso: id }) => `/catalogue/modifier/${id}` },
    { nom: 'châssis', adresse: () => `/catalogue/modifier/${CATALOGUE.chassis}` },
  ],
  'catalogue/piece/[id]': [
    { nom: 'corrigée', adresse: () => `/catalogue/piece/${CATALOGUE.moteur}` },
    { nom: 'pièce du pilote', adresse: ({ perso: id }) => `/catalogue/piece/${id}` },
  ],
  'catalogue/[categorie]': [
    { nom: 'filtre ouvert', adresse: () => '/catalogue/vtx', gestes: [appui('Quad')] },
    { nom: 'sans résultat', adresse: () => '/catalogue/vtx', gestes: [{ champ: cat.recherche, texte: 'zzzz' }] },
  ],
  demonstration: [{ nom: 'rempli', adresse: () => '/demonstration', sansTitre: 'écran de développement, jamais diffusé' }],
  'quad/[id]/ajouter/[role]': [{ nom: 'vide', adresse: ({ quad: id }) => `/quad/${id}/ajouter/camera` }],
  'quad/[id]/batteries/choisir': [{ nom: 'rempli, dont gonflée', adresse: ({ quad: id }) => `/quad/${id}/batteries/choisir` }],
  'quad/[id]/batteries/index': [{ nom: 'rempli, dont gonflée', adresse: ({ quad: id }) => `/quad/${id}/batteries` }],
  'quad/[id]/choisir/[role]': [{ nom: 'remplacer', adresse: ({ quad: id, moteurMonte }) => `/quad/${id}/choisir/moteur?montee=${moteurMonte}` }],
  'quad/[id]/corriger/[piece]': [
    {
      nom: 'erreur',
      adresse: ({ quad: id, moteurMonte }) => `/quad/${id}/corriger/${moteurMonte}`,
      gestes: [{ champ: 'Poids', texte: 'abc' }, appui(build.divers.enregistrer)],
    },
  ],
  'quad/[id]/divers': [
    { nom: 'erreurs', adresse: ({ quad: id }) => `/quad/${id}/divers`, gestes: [appui(quad.divers.ajouter)] },
    { nom: 'corriger', adresse: ({ quad: id, diversMonte }) => `/quad/${id}/divers?corrige=${diversMonte}` },
  ],
  'quad/[id]/historique': [{ nom: 'rempli', adresse: ({ quad: id }) => `/quad/${id}/historique` }],
  'quad/[id]/index': [
    { nom: 'pesé, batterie gonflée', adresse: ({ quad: id }) => `/quad/${id}` },
    { nom: 'sans pièce', adresse: ({ quadVide }) => `/quad/${quadVide}` },
    { nom: 'pièce et photo abîmées', adresse: ({ quadAbime }) => `/quad/${quadAbime}` },
    { nom: 'photo', adresse: ({ quadVide }) => `/quad/${quadVide}`, gestes: [appui(quad.photo.ajouter)] },
    { nom: 'suppression', adresse: ({ quadVide }) => `/quad/${quadVide}`, gestes: [appui(quad.menu.a11y), appui(quad.menu.supprimer)] },
  ],
  'quad/[id]/notes': [{ nom: 'rempli', adresse: ({ quad: id }) => `/quad/${id}/notes` }],
  'quad/[id]/pesee': [
    { nom: 'écart', adresse: ({ quad: id }) => `/quad/${id}/pesee` },
    { nom: 'avec la batterie', adresse: ({ quad: id }) => `/quad/${id}/pesee`, gestes: [{ champ: quad.pesee.champ, texte: '890' }] },
    {
      nom: 'erreur',
      adresse: ({ quad: id }) => `/quad/${id}/pesee`,
      gestes: [{ champ: quad.pesee.champ, texte: '' }, appui(quad.pesee.enregistrer)],
    },
  ],
  'quad/[id]/piece/[piece]': [
    { nom: 'moteur', adresse: ({ quad: id, moteurMonte }) => `/quad/${id}/piece/${moteurMonte}` },
    { nom: 'illisible', adresse: ({ quadAbime, abimee }) => `/quad/${quadAbime}/piece/${abimee}` },
  ],
  'quad/[id]/voir/[voir]': [{ nom: 'rempli', adresse: ({ quad: id }) => `/quad/${id}/voir/${CATALOGUE.moteur}` }],
  'sauvegarde/importer': [
    { nom: 'pertes', adresse: () => '/plus/sauvegarde', fichier: 'valable', gestes: [appui(sauvegarde.import.choisir)] },
    { nom: 'refus', adresse: () => '/plus/sauvegarde', fichier: 'abime', gestes: [appui(sauvegarde.import.choisir)] },
    {
      nom: 'bilan',
      adresse: () => '/plus/sauvegarde',
      fichier: 'valable',
      vide: true,
      gestes: [appui(sauvegarde.import.choisir), appui('Importer')],
    },
  ],
};
