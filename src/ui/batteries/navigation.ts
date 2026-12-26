/** Adresses des écrans d'une batterie. */
export const LISTE_BATTERIES = '/batteries';

/** Batteries dans l'adresse de la planche : cochées à l'ouverture du choix, ou imprimées sur l'aperçu. */
export const ecrireIds = (ids: Iterable<string>) => [...ids].join(',');
export const lireIds = (ids: string | undefined): ReadonlySet<string> => new Set(ids?.split(',').filter(Boolean));
export const lienPlanche = (cochees: Iterable<string> = []) => ({ pathname: '/batteries/planche', params: { ids: ecrireIds(cochees) } }) as const;
export const lienApercu = (cochees: Iterable<string>) => ({ pathname: '/batteries/planche/apercu', params: { ids: ecrireIds(cochees) } }) as const;

export const lienBatterie = (id: string) => ({ pathname: '/batteries/[id]', params: { id } }) as const;
export const lienEtat = (id: string) => ({ pathname: '/batteries/[id]/etat', params: { id } }) as const;
export const lienModifierBatterie = (id: string) => ({ pathname: '/batteries/[id]/modifier', params: { id } }) as const;
