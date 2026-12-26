import type { TFunction } from 'i18next';

import type { Batterie } from '@/domaine/modele/batterie';

import { formaterNombre, formaterUnite } from '../nombres';

type Caracteristiques = Pick<Batterie, 's' | 'capacite_mah' | 'c'>;

/** Nombre à lire et forme du pluriel. */
export const compter = (nombre: number) => ({ count: nombre, n: formaterNombre(nombre) });

/** « 6S · 1 300 mAh · 160C » ; un C inconnu n'est pas cité. */
export const ecrireCaracteristiques = ({ s, capacite_mah, c }: Caracteristiques): string =>
  [`${s}S`, formaterUnite(capacite_mah, 'mAh'), c !== null && `${formaterNombre(c)}C`].filter(Boolean).join(' · ');

/** « 6 éléments, 1 300 milliampères-heures, taux de décharge 160 C » : les mêmes, pour le lecteur d'écran. */
export const lireCaracteristiques = (t: TFunction, { s, capacite_mah, c }: Caracteristiques): string =>
  [
    t('bat.liste.ligne.elements.a11y', compter(s)),
    t('bat.liste.ligne.capacite.a11y', compter(capacite_mah)),
    c !== null && t('bat.liste.ligne.taux.a11y', { n: formaterNombre(c) }),
  ]
    .filter(Boolean)
    .join(', ');
