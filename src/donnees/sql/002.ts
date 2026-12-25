/**
 * Migration 002 (ticket 047) : trois colonnes facultatives. NULL = inconnu, donc rien n'est deviné
 * pour les lignes déjà enregistrées.
 */
export const MIGRATION_002 = `
-- Pièces pour lesquelles la poussée a été saisie, écrites et comparées par le ticket 046.
ALTER TABLE build ADD COLUMN poussee_saisie_pour TEXT;
ALTER TABLE quad ADD COLUMN poids_pese_le TEXT;
ALTER TABLE batterie ADD COLUMN chimie TEXT CHECK (chimie IN ('lipo', 'lihv', 'li_ion'));
`;
