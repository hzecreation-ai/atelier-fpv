import { useRouter } from 'expo-router';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import type { PiecePrete } from '@/pieces';

import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterUnite } from '../nombres';
import { MentionOrigine, mentionDe } from '../pieces/MentionOrigine';
import { lienFiche, type Depuis } from '../pieces/navigation';
import { donneeUtile, texteIntegre } from './caracteristiques';

interface Props {
  prete: PiecePrete;
  filet: boolean;
  /** Écran où la fiche ramène, si ce n'est pas la catégorie. */
  depuis?: Depuis;
}

/** Une pièce dans une liste : nom, marque et donnée utile, origine, poids à l'unité. */
export const RangPiece = memo(function RangPiece({ prete, filet, depuis }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const { piece } = prete;
  // « Mes pièces » mélange les catégories : le type y remplace la donnée utile.
  const infos =
    depuis === 'mes-pieces' ? [t(`cat.type.${piece.categorie}`), texteIntegre(piece, t)] : [donneeUtile(piece, t)];
  const details = [piece.marque, ...infos].filter((detail) => detail !== undefined);
  const mention = mentionDe(prete);
  // Le formulaire exige un poids, mais un fichier modifié à la main peut l'avoir perdu.
  const poids = piece.poids_g === undefined ? undefined : formaterUnite(piece.poids_g, 'g');
  const lecture = [
    piece.nom,
    ...details,
    ...(mention ? [t(mention.cle)] : []),
    piece.poids_g === undefined ? t('commun.donnee_manquante') : t('cat.poids.a11y', { count: piece.poids_g }),
  ];
  return (
    <Rang
      filet={filet}
      lecture={lecture.join(', ')}
      onPress={() => router.navigate(lienFiche(piece.id, depuis))}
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
          <MentionOrigine prete={prete} />
        </>
      }
      droite={
        <Texte couleur={poids === undefined ? 'gris' : 'texte'}>{poids ?? t('commun.donnee_manquante')}</Texte>
      }
    />
  );
});
