/** Dates des builds, dans le fuseau du téléphone. */
import type { TFunction } from 'i18next';

import { i18n } from '@/i18n';

import { insecable } from '../nombres';

const formater = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(i18n.language, options).format(date);

/** « 25 déc. » ; l'année est ajoutée si ce n'est pas celle de `maintenant`. */
const jourCourt = (date: Date, maintenant: Date) =>
  formater(date, {
    day: 'numeric',
    month: 'short',
    ...(date.getFullYear() !== maintenant.getFullYear() && { year: 'numeric' }),
  });

/** Minuit du jour de `date`, `decalage` jours plus tard. */
export const minuit = (date: Date, decalage = 0) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + decalage).getTime();

/** « Modifié aujourd'hui à 21:04 », « Modifié hier », « Modifié le 20 déc. ». */
export function texteModifie(modifie_le: string, maintenant: Date, t: TFunction): string {
  const date = new Date(modifie_le);
  const jour = minuit(date);
  if (jour === minuit(maintenant)) {
    return t('build.modifie_aujourdhui', { heure: formater(date, { hour: '2-digit', minute: '2-digit' }) });
  }
  if (jour === minuit(maintenant, -1)) return t('build.modifie_hier');
  return insecable(t('build.modifie_le', { date: jourCourt(date, maintenant) }));
}

/** « Build du 25 déc. », puis « Build du 25 déc. (2) » si ce nom est déjà pris. */
export function nomProvisoire(pris: readonly string[], maintenant: Date, t: TFunction): string {
  const date = jourCourt(maintenant, maintenant);
  let nom = t('build.nom_provisoire', { date });
  for (let n = 2; pris.includes(nom); n += 1) nom = t('build.nom_provisoire_n', { date, n });
  return nom;
}
