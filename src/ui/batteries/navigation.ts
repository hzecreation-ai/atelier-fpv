/** Adresses des écrans d'une batterie. */
import type { SensLot } from '@/domaine/batteries/lot';

export const LISTE_BATTERIES = '/batteries';
export const SCANNER = '/batteries/scanner';

/** Batteries dans l'adresse de la planche : cochées à l'ouverture du choix, ou imprimées sur l'aperçu. */
export const ecrireIds = (ids: Iterable<string>) => [...ids].join(',');
export const lireIds = (ids: string | undefined): ReadonlySet<string> => new Set(ids?.split(',').filter(Boolean));
export const lienPlanche = (cochees: Iterable<string> = []) => ({ pathname: '/batteries/planche', params: { ids: ecrireIds(cochees) } }) as const;
export const lienApercu = (cochees: Iterable<string>) => ({ pathname: '/batteries/planche/apercu', params: { ids: ecrireIds(cochees) } }) as const;

/** Marquer plusieurs batteries d'un coup. */
export const lienLot = (sens: SensLot) => ({ pathname: '/batteries/marquer/[sens]', params: { sens } }) as const;

/** Adresse de la fiche à l'écran, telle que la donne `usePathname`. */
export const adresseFiche = (id: string) => `/batteries/${id}`;
export const lienBatterie = (id: string) => ({ pathname: '/batteries/[id]', params: { id } }) as const;
/** Ouverte par le scanner : la fiche s'annonce au lecteur d'écran. */
export const lienBatterieScannee = (id: string) => ({ pathname: '/batteries/[id]', params: { id, scan: '1' } }) as const;
/** Nouvelle batterie pour une étiquette déjà collée. */
export const lienAjouterEtiquette = (code: string) => ({ pathname: '/batteries/ajouter', params: { code } }) as const;
export const lienEtat = (id: string) => ({ pathname: '/batteries/[id]/etat', params: { id } }) as const;
export const lienResistance = (id: string) => ({ pathname: '/batteries/[id]/resistance', params: { id } }) as const;
export const lienAjouterMesure = (id: string) => ({ pathname: '/batteries/[id]/resistance/ajouter', params: { id } }) as const;
export const lienModifierBatterie = (id: string) => ({ pathname: '/batteries/[id]/modifier', params: { id } }) as const;
