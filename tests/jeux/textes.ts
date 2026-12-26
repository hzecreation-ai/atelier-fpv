/**
 * Texte affiché, avec des espaces simples à la place des insécables (BUG-012), et des numéros sans signe invisible
 * (BUG-035) : à comparer au texte du PO, mot pour mot, quand le test ne porte pas sur eux. `getByText` et `getByRole` le font déjà.
 */
export const enEspacesSimples = (texte: string) => texte.replace(/[\u00A0\u202F]/g, ' ').replaceAll('\u2060', '');
