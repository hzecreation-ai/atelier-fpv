/** Adresses des écrans d'une batterie. */
export const LISTE_BATTERIES = '/batteries';

export const lienBatterie = (id: string) => ({ pathname: '/batteries/[id]', params: { id } }) as const;
export const lienEtat = (id: string) => ({ pathname: '/batteries/[id]/etat', params: { id } }) as const;
export const lienModifierBatterie = (id: string) => ({ pathname: '/batteries/[id]/modifier', params: { id } }) as const;
