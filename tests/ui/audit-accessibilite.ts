/**
 * Règles d'accessibilité contrôlées sur le rendu d'un écran (identite.md §3.2 et §3.4, ticket 033) : contrastes, zones
 * tactiles, noms, rôles et états pour le lecteur d'écran, textes jamais tronqués sans être lus en entier.
 * Ce qui dépend de la mise en page réelle (largeurs, chevauchements, défilement) se vérifie sur captures ou sur le téléphone.
 */
import type { screen } from 'expo-router/testing-library';
import { Dimensions, StyleSheet } from 'react-native';

import { sansLiant } from '@/ui/textes';
import { agrandissementMax, JETONS, TYPOGRAPHIE, type Apparence, type VarianteTexte } from '@/ui/theme/jetons';

import { contraste } from './contraste';

type Element = ReturnType<typeof screen.getByRole>;
type Style = Record<string, unknown>;

const TACTILES = ['button', 'link', 'radio', 'checkbox', 'tab'];
const ZONE = 48;
export const SANS_TITRE = 'écran sans titre';
/** Grand texte au sens des WCAG : 24 px, ou 18,66 px en gras. */
const GRAND = 24;
/** Très gros chiffres : les seuls à pouvoir être réduits ou coupés. */
const GROS: readonly VarianteTexte[] = ['compteur', 'rapport', 'rapportPetitEcran', 'boutonCycle'];
const MOT = /[\p{L}\p{N}]/u;
/** Glyphes des jeux d'icônes, rangés dans la zone à usage privé. */
const GLYPHE = /^[\u{E000}-\u{F8FF}\u{F0000}-\u{10FFFF}]$/u;

const style = (e: Element) => (StyleSheet.flatten(e.props.style) ?? {}) as Style;
const parents = (e: Element) => {
  const liste: Element[] = [];
  for (let p = e.parent; p; p = p.parent) liste.push(p);
  return liste;
};
const enfants = (e: Element) => e.children.filter((enfant): enfant is Element => typeof enfant !== 'string');
const textes = (e: Element): string => e.children.map((enfant) => (typeof enfant === 'string' ? enfant : textes(enfant))).join('');
const tous = (e: Element): Element[] => [e, ...enfants(e).flatMap(tous)];
const muet = (e: Element) => e.props.importantForAccessibility === 'no-hide-descendants' && e.props.accessibilityElementsHidden === true;
const role = (e: Element) => e.props.accessibilityRole ?? e.props.role;
const simple = (texte: string) => sansLiant(texte).replace(/\s/g, ' ').trim();
const estLu = (e: Element) => e.props.accessible === true;

/** Défauts d'un écran rendu, un par ligne ; vide si tout est conforme. */
export function auditer(racine: Element, apparence: Apparence): string[] {
  const { couleurs } = JETONS[apparence];
  const defauts = new Set<string>();
  const elements = tous(racine);
  const fondDe = (e: Element) => {
    for (const p of [e, ...parents(e)]) {
      const { backgroundColor } = style(p);
      if (typeof backgroundColor === 'string' && /^#[0-9a-f]{6}$/i.test(backgroundColor)) return backgroundColor;
    }
    return couleurs.fond;
  };
  const visibles = elements.filter((e) => ![e, ...parents(e)].some((p) => style(p).display === 'none'));

  for (const e of visibles) {
    const signaler = (defaut: string) =>
      defauts.add(`${defaut} : ${simple(String(e.props.accessibilityLabel ?? textes(e))).slice(0, 60) || e.type}`);
    const s = style(e);
    const cache = [e, ...parents(e)].some(muet);
    const tactile = TACTILES.includes(role(e)) || (typeof e.props.onClick === 'function' && estLu(e));

    if (tactile || (e.type === 'TextInput' && !cache)) {
      if (!MOT.test(String(e.props.accessibilityLabel ?? ''))) signaler('sans nom');
      if (cache) signaler('tactile mais caché au lecteur d’écran');
      if (parents(e).some(estLu)) signaler('tactile dans un élément lu d’un bloc : inaccessible');
    }
    if (tactile) {
      if (role(e) === undefined) signaler('tactile sans rôle');
      const hauteur = Number(s.height ?? s.minHeight ?? 0);
      const image = tous(e).some(({ type }) => type === 'Image');
      if (hauteur < ZONE && !image) signaler(`zone de ${hauteur} de haut`);
      if (Number(s.width ?? s.minWidth ?? ZONE) < ZONE) signaler(`zone de ${String(s.width ?? s.minWidth)} de large`);
      const etat = e.props.accessibilityState ?? {};
      if (['radio', 'checkbox'].includes(role(e)) && typeof etat.checked !== 'boolean') signaler('choix sans état');
      if (role(e) === 'tab' && typeof etat.selected !== 'boolean') signaler('onglet sans état');
      if (role(e) === 'radio' && !parents(e).some((p) => role(p) === 'radiogroup')) signaler('choix hors d’un groupe');
    }
    if (role(e) === 'radiogroup') {
      if (!MOT.test(String(e.props.accessibilityLabel ?? ''))) signaler('groupe de choix sans nom');
      // Il cacherait les choix eux-mêmes au lecteur d'écran.
      if (estLu(e)) signaler('groupe de choix lu d’un bloc');
    }
    if (e.type === 'Image' && !cache && e.props.accessible !== false && !e.props.accessibilityLabel && !parents(e).some(estLu)) {
      signaler('image sans nom');
    }

    // Un numéro insécable a un signe invisible, à l'écran seulement (BUG-035).
    const dit = (p: Element) => p.props.accessibilityLabel as string | undefined;
    const invisible = (texte = '') => sansLiant(texte) !== texte;
    if (invisible(dit(e)) || (e.type === 'Text' && invisible(textes(e)) && ![e, ...parents(e)].some((p) => dit(p) !== undefined))) {
      signaler('signe invisible dans un texte lu');
    }
    if (e.type === 'TextInput' && invisible(String(e.props.value ?? ''))) signaler('signe invisible dans une saisie');
    if (e.type === 'Text' && e.props.selectable && invisible(textes(e))) signaler('signe invisible dans un texte à copier');

    if (e.type !== 'Text' && e.type !== 'TextInput') continue;
    const couleur = String(s.color ?? couleurs.texte);
    const contenu = simple(textes(e));
    if (GLYPHE.test(contenu)) {
      if (!cache) signaler('icône lue par le lecteur d’écran');
      if (contraste(couleur, fondDe(e)) < 3) signaler(`icône à ${contraste(couleur, fondDe(e)).toFixed(1)}:1 (${couleur} sur ${fondDe(e)})`);
      continue;
    }
    const seuil = Number(s.fontSize) >= GRAND ? 3 : 4.5;
    for (const encre of [couleur, ...(e.type === 'TextInput' && e.props.placeholder ? [String(e.props.placeholderTextColor)] : [])]) {
      if (contraste(encre, fondDe(e)) < seuil) signaler(`texte à ${contraste(encre, fondDe(e)).toFixed(1)}:1 (${encre} sur ${fondDe(e)})`);
    }
    if (e.type === 'TextInput' || parents(e).some(({ type }) => type === 'Text')) continue;

    if (e.props.allowFontScaling === false) signaler('ne suit pas la police du téléphone');
    const plafond = e.props.maxFontSizeMultiplier;
    const gros = GROS.some((v) => TYPOGRAPHIE[v].fontSize === s.fontSize);
    // Seuls plafonds admis : ceux du thème, pour cette taille de texte.
    const admis = (Object.keys(TYPOGRAPHIE) as VarianteTexte[])
      .filter((v) => TYPOGRAPHIE[v].fontSize === s.fontSize)
      .map((v) => agrandissementMax(v, Dimensions.get('window').fontScale));
    if (plafond != null && !admis.includes(plafond)) signaler('police agrandie plafonnée');
    // Une hauteur fixe coupe le texte dès que la police grandit.
    if (!cache && parents(e).some((p) => typeof style(p).height === 'number')) signaler('texte dans une hauteur fixe');
    if (e.props.numberOfLines !== undefined && !cache && !gros) {
      const lu = [e, ...parents(e)].map((p) => simple(String(p.props.accessibilityLabel ?? '')));
      const entier = lu.some((nom) => nom.includes(contenu)) || (e.props.adjustsFontSizeToFit === true && parents(e).some(estLu));
      if (!entier) signaler('texte tronqué, jamais lu en entier');
    }
    // Une couleur d'état a toujours son icône à côté du mot (identite.md §4).
    const etats = [couleurs.rouge, couleurs.orange, couleurs.vert];
    if (etats.includes(couleur) && !parents(e).slice(0, 2).some((p) => tous(p).some(({ props }) => props.testID === 'icone'))) {
      signaler('état dit par la couleur seule');
    }
  }
  if (!visibles.some((e) => role(e) === 'header')) defauts.add(SANS_TITRE);
  return [...defauts];
}
