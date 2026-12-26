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
  'bat.etat.changer',
  'bat.etat.echec',
  'bat.etat.echec_illisible',
  'bat.etat.garder_gonflee',
  'bat.etat.titre',
  'bat.etat.titre_batterie',
  'bat.fiche.bouton_cycle',
  'bat.fiche.caracteristiques',
  'bat.fiche.cycles',
  'bat.fiche.menu.a11y',
  'bat.fiche.section',
  'bat.fiche.tension_repos',
  'bat.fiche.tension_repos.erreur',
  'bat.fiche.tension_repos.unite',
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
  'bat.liste.titre',
  'bat.liste.tri.achat',
  'bat.liste.tri.cycles',
  'bat.liste.tri.etat',
  'bat.liste.vide',
  'bat.lot.illisibles_one',
  'bat.lot.illisibles_other',
  'bat.lot.rien',
  'bat.lot.tout',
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
  'bat.scan.gonflee.lien',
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
  expect(tableau).toHaveLength(34);
  const textes = aplatir(fr.bat, 'bat').filter(([cle]) => !TEXTES_D_ECRAN.includes(cle) && !BLOCS_D_ECRAN.test(cle));
  expect(Object.fromEntries(textes)).toEqual(Object.fromEntries(tableau));
});

it('glossaire de la batterie gonflée = tableau §6.6', () => {
  const [, texte] = /^\| `glossaire\.batterie_gonflee` \| [^|]* \| ([^|]*) \|\r?$/m.exec(readFileSync(`${process.cwd()}/docs/besoins.md`, 'utf8'))!;
  expect(fr.glossaire.batterie_gonflee).toBe(texte);
});
