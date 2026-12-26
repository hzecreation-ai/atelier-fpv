/**
 * Licences de ce que l'appli embarque (054a). `licences.json` est produit par `npm run licences` : ne pas le modifier
 * à la main. Les parties natives n'y sont pas encore (054b) : leur groupe est absent de l'écran, sans message.
 */
import donnees from './licences.json';

export interface EntreeLicence {
  nom: string;
  version: string;
  /** Identifiants SPDX. */
  licences: string[];
  /** L'auteur ne donne pas de mention de copyright : l'écran le dit. */
  sans_copyright?: boolean;
  /** Clés de `textes`, dans l'ordre d'affichage. */
  textes: string[];
}

/** Noms d'usage, les mêmes dans toutes les langues ; la vérification refuse toute autre licence. */
const NOMS: Record<string, string> = {
  MIT: 'MIT',
  ISC: 'ISC',
  'Apache-2.0': 'Apache 2.0',
  'OFL-1.1': 'OFL 1.1',
  'BSD-2-Clause': 'BSD 2 clauses',
  'BSD-3-Clause': 'BSD 3 clauses',
  '0BSD': '0BSD',
};

const TEXTES: Record<string, string> = donnees.textes;

export const GROUPES_LICENCES: { groupe: 'police_icones' | 'bibliotheques'; data: EntreeLicence[] }[] = [
  { groupe: 'police_icones', data: donnees.police_icones },
  { groupe: 'bibliotheques', data: donnees.bibliotheques },
];

/** Deux versions du même paquet sont deux entrées. */
export const cleLicence = ({ nom, version }: EntreeLicence) => `${nom}@${version}`;

export const trouverLicence = (cle: string) =>
  GROUPES_LICENCES.flatMap(({ data }) => data).find((entree) => cleLicence(entree) === cle);

export const nommerLicences = ({ licences }: EntreeLicence) => licences.map((id) => NOMS[id] ?? id).join(', ');

export const textesDe = ({ textes }: EntreeLicence) => textes.map((id) => TEXTES[id]);
