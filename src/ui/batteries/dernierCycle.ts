import type { TFunction } from 'i18next';

import { i18n } from '@/i18n';

import { minuit } from '../builds/dates';
import { formaterDateCourte } from '../nombres';

/** « Dernier cycle : hier, 16:20 », au fuseau du téléphone. `undefined` : aucun cycle, ou date illisible. */
export function texteDernierCycle(date: string | null, maintenant: Date, t: TFunction): string | undefined {
  const instant = date === null ? NaN : Date.parse(date);
  if (date === null || Number.isNaN(instant)) return undefined;
  const heure = new Intl.DateTimeFormat(i18n.language, { hour: '2-digit', minute: '2-digit' }).format(instant);
  const jour = minuit(new Date(instant));
  if (jour === minuit(maintenant)) return t('bat.fiche.dernier_cycle_aujourdhui', { heure });
  if (jour === minuit(maintenant, -1)) return t('bat.fiche.dernier_cycle_hier', { heure });
  return t('bat.fiche.dernier_cycle', { date: `${formaterDateCourte(date)}, ${heure}` });
}
