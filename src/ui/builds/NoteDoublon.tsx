import { useTranslation } from 'react-i18next';

import { Groupe } from '../composants/Groupe';
import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import type { RoleIntegrable } from './roles';

interface Props {
  role: RoleIntegrable;
  /** Pièce qui intègre déjà ce rôle. */
  hote: string;
  /** Pièce posée à part, celle que le lien retire. */
  piece: string;
  onRetirer: () => void;
}

/** Les deux pièces sont à bord : le dire, et proposer d'en retirer une. Jamais fait d'office (ADR 0011). */
export function NoteDoublon({ role, hote, piece, onRetirer }: Props) {
  const { t } = useTranslation();
  return (
    <Groupe>
      <Texte>{t(`build.doublon.${role}`, { piece: hote })}</Texte>
      <Lien bouton texte={t('build.doublon.retirer', { piece })} onPress={onRetirer} />
    </Groupe>
  );
}
