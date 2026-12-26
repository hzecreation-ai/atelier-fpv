/**
 * Texte affiché, avec des espaces simples à la place des insécables (BUG-012) : à comparer au texte du PO,
 * mot pour mot, quand le test ne porte pas sur les espaces. `getByText` et `getByRole` le font déjà.
 */
export const enEspacesSimples = (texte: string) => texte.replace(/[\u00A0\u202F]/g, ' ');
