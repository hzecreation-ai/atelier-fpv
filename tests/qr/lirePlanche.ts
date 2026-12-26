/**
 * Relit une planche imprimable comme le ferait un téléphone : les tracés de la page sont dessinés à 300 points
 * par pouce, chaque étiquette est découpée sur son trait, puis décodée par un vrai lecteur de QR codes (`jsqr`).
 */
import jsQR from 'jsqr';

const PIXELS_PAR_MM = 300 / 25.4;
const ETIQUETTE = { largeur_mm: 21, hauteur_mm: 26 };

export interface EtiquetteLue {
  /** Contenu décodé, ou `null` si le code est illisible. */
  contenu: string | null;
  version?: number;
  /** Texte affiché, entités HTML remises en signes. */
  numero: string;
  taille_mm: number;
  code: { x_mm: number; y_mm: number; cote_mm: number };
  numeroPlace: { x_mm: number; y_mm: number };
}

interface Rectangle { x: number; y: number; l: number; h: number }

/** « M x y h L v H h -L z », seule forme de tracé plein de la planche. */
const lireRectangles = (d: string): Rectangle[] =>
  [...d.matchAll(/M(\S+) (\S+?)h(\S+?)v(\S+?)h-[\d.]+z/g)].map(([, x, y, l, h]) => ({ x: Number(x), y: Number(y), l: Number(l), h: Number(h) }));

const lireTexte = (html: string) =>
  html.replace(/&(lt|gt|quot|#39|amp);/g, (_, nom: string) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' })[nom]!);

function peindre(image: Uint8ClampedArray, largeur: number, { x, y, l, h }: Rectangle, gris: number) {
  for (let py = Math.round(y * PIXELS_PAR_MM); py < Math.round((y + h) * PIXELS_PAR_MM); py += 1) {
    for (let px = Math.round(x * PIXELS_PAR_MM); px < Math.round((x + l) * PIXELS_PAR_MM); px += 1) {
      if (px >= 0 && px < largeur) image.fill(gris, (py * largeur + px) * 4, (py * largeur + px) * 4 + 3);
    }
  }
}

/** Étiquettes de chaque page, dans l'ordre de la page. */
export function lirePlanche(html: string): EtiquetteLue[][] {
  return html.split('<section class="page">').slice(1).map((page) => {
    const [, coupes, trait] = /<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="([^"]+)"/.exec(page)!;
    const codes = [...page.matchAll(/<path transform="translate\((\S+) (\S+)\) scale\((\S+)\)" d="([^"]+)"/g)];
    const numeros = [...page.matchAll(/<div class="numero" dir="auto" style="left:(\S+?)mm;top:(\S+?)mm;font-size:(\S+?)mm">(.*?)<\/div>/gs)];
    return lireRectangles(coupes).map((coupe, rang) => {
      const [, x, y, echelle, d] = codes[rang];
      const [, gauche, haut, taille, texte] = numeros[rang];
      const modules = lireRectangles(d).map((r) => ({
        x: Number(x) - coupe.x + r.x * Number(echelle),
        y: Number(y) - coupe.y + r.y * Number(echelle),
        l: r.l * Number(echelle),
        h: r.h * Number(echelle),
      }));
      const largeur = Math.round(ETIQUETTE.largeur_mm * PIXELS_PAR_MM);
      const hauteur = Math.round(ETIQUETTE.hauteur_mm * PIXELS_PAR_MM);
      const image = new Uint8ClampedArray(largeur * hauteur * 4).fill(255);
      const e = Number(trait) / 2;
      const { largeur_mm: l, hauteur_mm: h } = ETIQUETTE;
      for (const bord of [{ x: 0, y: 0, l, h: e }, { x: 0, y: h - e, l, h: e }, { x: 0, y: 0, l: e, h }, { x: l - e, y: 0, l: e, h }]) peindre(image, largeur, bord, 160);
      for (const module of modules) peindre(image, largeur, module, 0);
      const lu = jsQR(image, largeur, hauteur);
      return {
        contenu: lu?.data ?? null,
        version: lu?.version,
        numero: lireTexte(texte.replace(/<\/?span[^>]*>/g, '')),
        taille_mm: Number(taille),
        code: { x_mm: Number(x) - coupe.x, y_mm: Number(y) - coupe.y, cote_mm: Math.max(...modules.map((m) => m.x + m.l)) - Math.min(...modules.map((m) => m.x)) },
        numeroPlace: { x_mm: Number(gauche) - coupe.x, y_mm: Number(haut) - coupe.y },
      };
    });
  });
}
