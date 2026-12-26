/** Le panneau des rappels a déjà été montré : gardé sur le téléphone, comme l'autorisation (ADR 0013). */
import { creerPreference } from '../preferences';

export const CLE_DEMANDE = 'rappels.demande';

export const { lire: lireDemande, enregistrer: enregistrerDemande } = creerPreference(CLE_DEMANDE, ['a_faire', 'faite'], 'a_faire');
