/**
 * Page HTML de la planche A4 de QR codes (ADR 0007), convertie en PDF par `pdfExpo.ts`. Module pur.
 * Les codes et les traits sont dans un seul dessin par page, en millimètres : rien n'est arrondi au pixel.
 */
import { create } from 'qrcode';

import { mettreEnPages, placeEtiquette } from '@/domaine/batteries/planche';
import type { Batterie } from '@/domaine/modele/batterie';
import { PLANCHE_QR } from '@/domaine/parametres';

import { construireContenuQr } from './contenu';

export type Etiquette = Pick<Batterie, 'code' | 'numero'>;

/** Textes imprimés, déjà traduits. */
export interface TextesPlanche {
  titre: string;
  decoupe: string;
  trait: string;
}

/** Version 1 du QR code. */
export const MODULES_QR = 21;

/**
 * Dessin du code, 1 unité par module. Version, correction et mode sont imposés : la taille des modules
 * ne dépend donc jamais du code tiré, et un contenu trop long est une erreur.
 */
export function dessinerQr(code: string): string {
  const { modules } = create([{ data: construireContenuQr(code), mode: 'alphanumeric' }], {
    version: 1,
    errorCorrectionLevel: 'Q',
  });
  const traces: string[] = [];
  for (let ligne = 0; ligne < modules.size; ligne += 1) {
    let colonne = 0;
    while (colonne < modules.size) {
      const debut = colonne;
      while (colonne < modules.size && modules.get(ligne, colonne)) colonne += 1;
      const longueur = colonne - debut;
      if (longueur > 0) traces.push(`M${debut} ${ligne}h${longueur}v1h-${longueur}z`);
      colonne += 1;
    }
  }
  return traces.join('');
}

const ENTITES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Le numéro est tapé par le pilote : imprimé tel quel, jamais lu comme du HTML. */
export const echapperHtml = (texte: string): string => texte.replace(/[&<>"']/g, (signe) => ENTITES[signe]);

/** Hauteur d'un chiffre pour une police de 1 (Roboto, San Francisco). */
const HAUTEUR_CHIFFRE = 0.71;
/** Largeur d'un signe en gras pour une police de 1, comptée large : le numéro doit tenir. */
const LARGEURS: readonly [RegExp, number][] = [
  [/[ilj.,:;'|! ]/, 0.34],
  [/[-/()frtI1]/, 0.6],
  [/[0-9a-z]/, 0.64],
  [/[MWmw@%]/, 1],
  [/[ -~À-ÿ]/, 0.76],
];
const largeurSigne = (signe: string) => LARGEURS.find(([famille]) => famille.test(signe))?.[1] ?? 1.3;

/** Taille de police, en mm. Au minimum, un numéro encore trop long est coupé par « … » à l'impression. */
export function tailleNumero(numero: string): number {
  const { etiquette, numero: cotes } = PLANCHE_QR;
  const place_mm = etiquette.largeur_mm - 2 * cotes.marge_mm;
  const largeur = [...numero].reduce((somme, signe) => somme + largeurSigne(signe), 0);
  const [min, max] = [cotes.chiffres_min_mm, cotes.chiffres_mm].map((hauteur) => hauteur / HAUTEUR_CHIFFRE);
  return Math.min(max, Math.max(min, place_mm / largeur));
}

/** 3 décimales : le millième de millimètre suffit, et les sommes restent lisibles. */
const mm = (valeur: number) => String(Number(valeur.toFixed(3)));

const { page: PAGE, etiquette: ETIQUETTE, code: CODE, numero: NUMERO, trait_controle_mm: TRAIT, trait_coupe_mm: COUPE } = PLANCHE_QR;
/** Le dessin s'arrête avant le bord droit et le bas : un débord, même d'un cheveu, ferait réduire toute la page. */
const DESSIN = { largeur_mm: PAGE.largeur_mm - 5, hauteur_mm: PAGE.hauteur_mm - 7 };
const DROITE_mm = PAGE.largeur_mm - PLANCHE_QR.marge_gauche_mm;
const HAUT_mm = 10;
/** Le numéro commence sous la marge blanche du code, et n'en déborde pas : il est coupé à son cadre. */
const NUMERO_HAUT_mm = CODE.marge_mm * 2 + CODE.cote_mm;
const NUMERO_HAUTEUR_mm = ETIQUETTE.hauteur_mm - NUMERO_HAUT_mm - 0.4;

const STYLE = `
@page{size:${PAGE.largeur_mm}mm ${PAGE.hauteur_mm}mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff;color:#000;font-family:Roboto,-apple-system,"Helvetica Neue",Arial,sans-serif;-webkit-text-size-adjust:100%}
.page{position:relative;width:${DESSIN.largeur_mm}mm;height:${DESSIN.hauteur_mm}mm;overflow:hidden;page-break-inside:avoid}
.page+.page{page-break-before:always}
.page>*{position:absolute}
.page>svg{left:0;top:0}
.tete{top:${HAUT_mm}mm;left:${PLANCHE_QR.marge_gauche_mm}mm;width:125mm;font-size:3.4mm;line-height:4.4mm}
.trait{top:${HAUT_mm + 3}mm;left:${DROITE_mm - TRAIT}mm;width:${TRAIT}mm;font-size:3mm;line-height:3.6mm}
.numero{width:${ETIQUETTE.largeur_mm - 2 * NUMERO.marge_mm}mm;height:${mm(NUMERO_HAUTEUR_mm)}mm;line-height:${mm(NUMERO_HAUTEUR_mm)}mm;font-weight:600;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
`.trim();

function dessinerPage(etiquettes: readonly Etiquette[], textes: TextesPlanche): string {
  const coupes: string[] = [];
  const codes: string[] = [];
  const numeros: string[] = [];
  etiquettes.forEach(({ code, numero }, rang) => {
    const { x_mm, y_mm } = placeEtiquette(rang);
    coupes.push(`M${mm(x_mm)} ${mm(y_mm)}h${ETIQUETTE.largeur_mm}v${ETIQUETTE.hauteur_mm}h-${ETIQUETTE.largeur_mm}z`);
    const [x, y] = [x_mm + CODE.marge_mm, y_mm + CODE.marge_mm].map(mm);
    codes.push(`<path transform="translate(${x} ${y}) scale(${CODE.cote_mm / MODULES_QR})" d="${dessinerQr(code)}"/>`);
    numeros.push(
      `<div class="numero" dir="auto" style="left:${mm(x_mm + NUMERO.marge_mm)}mm;top:${mm(y_mm + NUMERO_HAUT_mm)}mm;font-size:${mm(tailleNumero(numero))}mm">${echapperHtml(numero)}</div>`,
    );
  });
  // Trait de contrôle : 50 mm d'un bout à l'autre, épaisseur des deux bouts comprise.
  const gauche = DROITE_mm - TRAIT;
  const controle = `M${gauche} ${HAUT_mm}h0.3v2h${TRAIT - 0.6}v-2h0.3v2.3H${gauche}z`;
  return [
    '<section class="page">',
    `<svg width="${DESSIN.largeur_mm}mm" height="${DESSIN.hauteur_mm}mm" viewBox="0 0 ${DESSIN.largeur_mm} ${DESSIN.hauteur_mm}" fill="#000">`,
    `<path d="${coupes.join('')}" fill="none" stroke="#a0a0a0" stroke-width="${COUPE}"/>`,
    `<path d="${controle}"/>`,
    ...codes,
    '</svg>',
    `<p class="tete">${echapperHtml(textes.titre)}<br>${echapperHtml(textes.decoupe)}</p>`,
    `<p class="trait">${echapperHtml(textes.trait)}</p>`,
    ...numeros,
    '</section>',
  ].join('\n');
}

/** Page HTML complète, sans rien à charger : elle s'imprime hors ligne. */
export function creerPlanche(etiquettes: readonly Etiquette[], textes: TextesPlanche): string {
  const pages = mettreEnPages(etiquettes).map((page) => dessinerPage(page, textes));
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${echapperHtml(textes.titre)}</title><style>${STYLE}</style></head>
<body>${pages.join('\n')}</body></html>`;
}
