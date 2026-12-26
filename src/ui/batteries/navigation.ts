/** Adresses des écrans d'une batterie. */
export const LISTE_BATTERIES = '/batteries';
export const SCANNER = '/batteries/scanner';

export const lienBatterie = (id: string) => ({ pathname: '/batteries/[id]', params: { id } }) as const;
/** Ouverte par le scanner : la fiche s'annonce au lecteur d'écran. */
export const lienBatterieScannee = (id: string) => ({ pathname: '/batteries/[id]', params: { id, scan: '1' } }) as const;
/** Nouvelle batterie pour une étiquette déjà collée. */
export const lienAjouterEtiquette = (code: string) => ({ pathname: '/batteries/ajouter', params: { code } }) as const;
export const lienEtat = (id: string) => ({ pathname: '/batteries/[id]/etat', params: { id } }) as const;
export const lienModifierBatterie = (id: string) => ({ pathname: '/batteries/[id]/modifier', params: { id } }) as const;
