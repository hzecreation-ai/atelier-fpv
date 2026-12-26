/**
 * @jest-environment node
 *
 * Textes de sécurité des batteries : `fr.json` doit reprendre mot pour mot le tableau de
 * `docs/besoins.md` §6.6 (relu par le product-owner). Un texte change donc aux deux endroits.
 */
import fr from '../../src/i18n/fr.json';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('fs') as { readFileSync(chemin: string, format: 'utf8'): string };

function aplatir(noeud: object, prefixe: string): [string, string][] {
  return Object.entries(noeud).flatMap(([cle, valeur]: [string, string | object]) =>
    typeof valeur === 'string'
      ? [[`${prefixe}.${cle}`, valeur] as [string, string]]
      : aplatir(valeur, `${prefixe}.${cle}`),
  );
}

/** Textes sans consigne de sécurité ; ceux du 024a sont comparés à la maquette par `tests/i18n/textes-batteries.test.ts`. */
const TEXTES_D_ECRAN = [
  'bat.charge.erreur',
  'bat.charge.notee',
  'bat.etat.changer',
  'bat.etat.echec',
  'bat.etat.echec_illisible',
  'bat.etat.garder_gonflee',
  'bat.etat.titre',
  'bat.etat.titre_batterie',
  'bat.fiche.bouton_cycle',
  'bat.fiche.bouton_cycle.a11y_one',
  'bat.fiche.bouton_cycle.a11y_other',
  'bat.fiche.caracteristiques',
  'bat.fiche.cycle_facultatif',
  'bat.fiche.cycle_note',
  'bat.fiche.cycle_note_refus',
  'bat.fiche.cycle_note_refus_plus_chargee',
  'bat.fiche.cycle_retire',
  'bat.fiche.cycle_retire_chargee',
  'bat.fiche.cycles',
  'bat.fiche.dernier_cycle',
  'bat.fiche.dernier_cycle_aujourdhui',
  'bat.fiche.imprimer_qr',
  'bat.fiche.dernier_cycle_hier',
  'bat.fiche.duree',
  'bat.fiche.duree.erreur',
  'bat.fiche.duree.minutes',
  'bat.fiche.duree.secondes',
  'bat.fiche.erreur_cycle',
  'bat.fiche.erreur_retrait',
  'bat.fiche.menu.a11y',
  'bat.fiche.moins_un',
  'bat.fiche.moins_un.a11y',
  'bat.fiche.moins_un.aucun',
  'bat.fiche.quad',
  'bat.fiche.quad.aucun',
  'bat.fiche.section',
  'bat.fiche.tension_repos',
  'bat.fiche.tension_repos.aide',
  'bat.fiche.tension_repos.erreur',
  'bat.fiche.tension_repos.unite',
  'bat.fiche.valeur_refusee_perdue',
  'bat.fiche.valeurs_non_enregistrees',
  'bat.fiche.vol_deja_fait',
  'bat.fiche.vol_deja_fait.aide_gonflee',
  'bat.fiche.vol_deja_fait.aide_retiree',
  'bat.illisible.titre',
  'bat.liste.chargee_aujourdhui',
  'bat.liste.chargee_depuis_one',
  'bat.liste.chargee_depuis_other',
  'bat.liste.chargee_sans_date',
  'bat.liste.cycles_one',
  'bat.liste.cycles_other',
  'bat.liste.erreur',
  'bat.liste.ligne.a11y',
  'bat.liste.ligne.capacite.a11y_one',
  'bat.liste.ligne.capacite.a11y_other',
  'bat.liste.ligne.cycles.a11y_one',
  'bat.liste.ligne.cycles.a11y_other',
  'bat.liste.ligne.elements.a11y_one',
  'bat.liste.ligne.elements.a11y_other',
  'bat.liste.ligne.taux.a11y',
  'bat.liste.menu.a11y',
  'bat.liste.scanner',
  'bat.liste.titre',
  'bat.liste.tri.achat',
  'bat.liste.tri.cycles',
  'bat.liste.tri.etat',
  'bat.liste.vide',
  'bat.lot.chargees_one',
  'bat.lot.chargees_other',
  'bat.lot.charger',
  'bat.lot.illisibles_one',
  'bat.lot.illisibles_other',
  'bat.lot.rien',
  'bat.lot.stockees_one',
  'bat.lot.stockees_other',
  'bat.lot.stocker',
  'bat.lot.stocker_aide',
  'bat.lot.tout',
  'bat.lot.valider_charger_one',
  'bat.lot.valider_charger_other',
  'bat.lot.valider_stocker_one',
  'bat.lot.valider_stocker_other',
  'bat.lot.vide_charger',
  'bat.lot.vide_stockage',
  'bat.modifier',
  'bat.modifier.numero_aide',
  'bat.planche.aucune',
  'bat.planche.consigne',
  'bat.planche.continuer',
  'bat.planche.erreur',
  'bat.planche.identiques',
  'bat.planche.impression_impossible',
  'bat.planche.imprimer',
  'bat.planche.pages_one',
  'bat.planche.pages_other',
  'bat.planche.partage_impossible',
  'bat.planche.partager',
  'bat.planche.pdf_titre_one',
  'bat.planche.pdf_titre_other',
  'bat.planche.pdf_trait',
  'bat.planche.resume_one',
  'bat.planche.resume_other',
  'bat.planche.titre',
  'bat.planche.vide',
  'bat.rappel.canal',
  'bat.rappel.demande.erreur',
  'bat.rappel.demande.non',
  'bat.rappel.demande.oui',
  'bat.rappel.demande.texte_one',
  'bat.rappel.demande.texte_other',
  'bat.rappel.demande.titre',
  'bat.rappel.erreur',
  'bat.rappel.inconnu',
  'bat.rappel.refuse',
  'bat.rappel.reglage',
  'bat.rappel.reglage.choisir',
  'bat.rappel.reglage.delai',
  'bat.rappel.reglage.erreur',
  'bat.rappel.reglage.erreur_ecriture',
  'bat.rappel.reglage.garder',
  'bat.rappel.reglage.heure',
  'bat.rappel.reglage.illisible',
  'bat.rappel.reglage.jours_one',
  'bat.rappel.reglage.jours_other',
  'bat.rappel.reglage.moins.a11y',
  'bat.rappel.reglage.plus.a11y',
  'bat.ri.ajouter',
  'bat.ri.aucune',
  'bat.ri.date',
  'bat.ri.date_future',
  'bat.ri.derniere_lisible',
  'bat.ri.element',
  'bat.ri.enregistrer',
  'bat.ri.erreur',
  'bat.ri.erreur_remise',
  'bat.ri.erreur_suppression',
  'bat.ri.illisible_one',
  'bat.ri.illisible_other',
  'bat.ri.ligne_erreur',
  'bat.ri.ligne_illisible',
  'bat.ri.milliohms.a11y',
  'bat.ri.par_element',
  'bat.ri.somme',
  'bat.ri.somme.a11y',
  'bat.ri.supprimee',
  'bat.ri.supprimer',
  'bat.ri.titre',
  'bat.ri.total',
  'bat.ri.unite.a11y',
  'bat.ri.valeur.a11y',
  'bat.ri.vide',
  'bat.scan.autre_code',
  'bat.scan.camera_erreur',
  'bat.scan.camera_refusee',
  'bat.scan.creer',
  'bat.scan.gonflee.lien',
  'bat.scan.inconnu',
  'bat.scan.inconnu.aide',
  'bat.scan.lampe',
  'bat.scan.lampe.allumer_a11y',
  'bat.scan.lampe.eteindre_a11y',
  'bat.scan.liste',
  'bat.scan.ouvrir_reglages',
  'bat.scan.rescanner',
  'bat.scan.suivante',
  'bat.scan.viser',
  'bat.stockage.erreur',
  'bat.stockage.note',
  'bat.supprimer',
  'bat.supprimer.echec',
  'bat.supprimer.question',
  'bat.supprimer.refusee',
  'bat.supprimer.refusee_aide',
  'bat.supprimer.retirer',
  // Consignes de sécurité d'`identite.md` §8, hors du tableau : comparées par `tests/i18n/textes-batteries.test.ts`.
  'bat.scan.gonflee.resume',
  'bat.scan.retiree.resume',
];
/** Formulaire d'ajout : aucun de ses textes ne parle de sécurité. */
const BLOCS_D_ECRAN = /^bat\.(ajout|chimie)\./;

it('bloc « bat » de fr.json = tableau §6.6 des besoins', () => {
  const besoins = readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8');
  const section = besoins.slice(besoins.indexOf('### 6.6'));
  const tableau = [...section.matchAll(/^\| `(bat\.[^`]+)` \| [^|]* \| ([^|]*) \|\r?$/gm)].map(
    ([, cle, texte]) => [cle, texte.replace(/\{(\w+)\}/g, '{{$1}}')],
  );
  expect(tableau).toHaveLength(40);
  const textes = aplatir(fr.bat, 'bat').filter(([cle]) => !TEXTES_D_ECRAN.includes(cle) && !BLOCS_D_ECRAN.test(cle));
  expect(Object.fromEntries(textes)).toEqual(Object.fromEntries(tableau));
});

it('décharge de peu insuffisante (062) = tableau §6.6', () => {
  const besoins = readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8');
  const section = besoins.slice(besoins.indexOf('### 6.6'));
  const lignes = [...section.matchAll(/^\| `cal\.([^`]+)` \| [^|]* \| ([^|]*) \|\r?$/gm)].map(([, cle, texte]) => [cle, texte]);
  expect(lignes).toEqual([['decharge.proche', fr.cal.decharge.proche.replace(/\{\{(\w+)(?:, number)?\}\}/g, '{$1}')]]);
});

it.each(['batterie_gonflee', 'tension_stockage', 'types'] as const)('glossaire, %s = tableau §6.6', (cle) => {
  const [, texte] = new RegExp(`^\\| \`glossaire\\.${cle}\` \\| [^|]* \\| ([^|]*) \\|\\r?$`, 'm').exec(readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8'))!;
  expect(fr.glossaire[cle]).toBe(texte);
});
