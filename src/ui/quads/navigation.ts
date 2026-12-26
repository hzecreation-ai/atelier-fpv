/** Adresses des écrans d'un quad. */
export const LISTE_QUADS = '/atelier';

export const lienQuad = (id: string) => ({ pathname: '/quad/[id]', params: { id } }) as const;
export const lienPesee = (id: string) => ({ pathname: '/quad/[id]/pesee', params: { id } }) as const;
export const lienNotes = (id: string) => ({ pathname: '/quad/[id]/notes', params: { id } }) as const;
