import { MS_PAR_HEURE, MS_PAR_JOUR, type Fuseau } from '@/domaine/batteries/fuseau';

/** Passages à l'heure d'hiver puis d'été, à 1 h UTC. */
const HIVER = Date.parse('2026-10-25T01:00:00Z');
const ETE = Date.parse('2027-03-28T01:00:00Z');
const decalage = (ms: number) => (ms >= HIVER && ms < ETE ? 1 : 2) * MS_PAR_HEURE;

/** France, d'avril 2026 à octobre 2027, quel que soit le fuseau du poste. */
export const fuseauFrance: Fuseau = {
  versLocal(ms) {
    const local = ms + decalage(ms);
    const jour = Math.floor(local / MS_PAR_JOUR);
    return { jour, heure_ms: local - jour * MS_PAR_JOUR };
  },
  versInstant({ jour, heure_ms }) {
    const local = jour * MS_PAR_JOUR + heure_ms;
    return local - decalage(local - decalage(local));
  },
};
