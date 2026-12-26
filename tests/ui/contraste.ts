/** Contraste de deux couleurs `#RRVVBB`, formule WCAG 2.x. */
function luminance(hexa: string): number {
  const [r, v, b] = [1, 3, 5].map((debut) => {
    const canal = parseInt(hexa.slice(debut, debut + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}
