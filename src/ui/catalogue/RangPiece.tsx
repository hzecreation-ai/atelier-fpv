import { useRouter } from 'expo-router';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import type { PieceCatalogue } from '@/catalogue/schema';

import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterUnite } from '../nombres';
import { donneeUtile } from './caracteristiques';

interface Props {
  piece: PieceCatalogue;
  filet: boolean;
  /** Ouverte depuis l'accueil : la fiche y ramène, au lieu de la catégorie. */
  depuisAccueil?: boolean;
}

/** Une pièce dans une liste : nom, marque et donnée utile, poids à l'unité. */
export const RangPiece = memo(function RangPiece({ piece, filet, depuisAccueil }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const details = [piece.marque, donneeUtile(piece, t)].filter((detail) => detail !== undefined);
  return (
    <Rang
      filet={filet}
      lecture={[piece.nom, ...details, t('cat.poids.a11y', { count: piece.poids_g })].join(', ')}
      onPress={() =>
        router.push({
          pathname: '/catalogue/piece/[id]',
          params: { id: piece.id, ...(depuisAccueil && { depuis: 'accueil' }) },
        })
      }
      gauche={
        <>
          <Texte fort numberOfLines={3}>
            {piece.nom}
          </Texte>
          {details.length > 0 && (
            <Texte variante="petit" couleur="texte2">
              {details.join(' · ')}
            </Texte>
          )}
        </>
      }
      droite={<Texte>{formaterUnite(piece.poids_g, 'g')}</Texte>}
    />
  );
});
