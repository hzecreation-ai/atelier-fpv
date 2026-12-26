import type { ProfilHelice } from '../modele/piece';

/** Hélice faite pour le vol 3D ; sans indication, elle est classique. */
export const estVol3d = (helice: ProfilHelice | undefined): boolean => helice?.profil_3d === true;

/**
 * Une hélice ne se compare qu'à un essai de même profil (PO, ticket 048, règle 3) : une hélice de vol 3D
 * pousse dans les deux sens, l'essai d'une hélice classique de mêmes dimensions ne vaut pas pour elle.
 */
export const memeProfil = (a: ProfilHelice | undefined, b: ProfilHelice | undefined): boolean => estVol3d(a) === estVol3d(b);
