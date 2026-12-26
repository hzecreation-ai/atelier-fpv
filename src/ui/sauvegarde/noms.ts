import { normaliser } from '@/catalogue/chargeur';

/** Même ordre que les listes de pièces : sans accents ni casse, « B-9 » avant « B-10 » ; illisibles à la fin. */
export function trierNoms<E extends { nom: string | null }>(elements: readonly E[]): E[] {
  const cle = ({ nom }: E) =>
    nom === null ? '\uFFFF' : normaliser(nom).replace(/\d+/g, (nombre) => nombre.padStart(6, '0'));
  return elements
    .map((element) => ({ element, cle: cle(element) }))
    .sort((a, b) => (a.cle < b.cle ? -1 : a.cle > b.cle ? 1 : 0))
    .map(({ element }) => element);
}
