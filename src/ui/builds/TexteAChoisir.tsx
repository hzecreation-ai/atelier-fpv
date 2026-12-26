import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import type { BuildPret } from '@/pieces';

import { Texte } from '../composants/Texte';
import { insecable } from '../nombres';
import { rolesAChoisir } from './roles';

/** Au-delà, la liste des rôles serait plus longue à lire que leur nombre. */
const NOMMES_MAX = 4;

/** « À choisir : hélices, batterie », « À choisir : 7 pièces », ou « Toutes les pièces sont choisies ». */
export const texteAChoisir = (pret: BuildPret, t: TFunction) => texteRolesAChoisir(rolesAChoisir(pret), t);

export function texteRolesAChoisir(roles: readonly CategoriePiece[], t: TFunction): string {
  if (roles.length === 0) return t('build.pieces_choisies');
  return roles.length > NOMMES_MAX
    ? insecable(t('build.a_choisir_nombre', { n: roles.length }))
    : t('build.a_choisir', { roles: roles.map((role) => t(`cal.role.${role}`)).join(', ') });
}

export function TexteAChoisir({ pret }: { pret: BuildPret }) {
  const { t } = useTranslation();
  return (
    <Texte variante="petit" couleur="texte2">
      {texteAChoisir(pret, t)}
    </Texte>
  );
}
