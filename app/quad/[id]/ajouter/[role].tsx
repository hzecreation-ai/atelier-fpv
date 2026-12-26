import { Redirect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { monterNouvellePiece } from '@/quads/changements';
import { estCategorie } from '@/ui/catalogue/listes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { AjoutPendantChoix } from '@/ui/pieces/AjoutPendantChoix';
import { AvecPieces } from '@/ui/quads/AvecPieces';
import { lienQuad } from '@/ui/quads/navigation';
import { useDireChangement, useFermerQuad } from '@/ui/quads/useGestesQuad';
import { useRetour } from '@/ui/useRetour';

/** Ajout d'une pièce pendant un choix : elle est aussitôt montée, à la place de celle de son rôle. */
export default function AjouterAuQuad() {
  const { t } = useTranslation();
  const { id, role, nom = '' } = useLocalSearchParams<{ id: string; role: string; nom?: string }>();
  const retourner = useRetour(lienQuad(id));
  const fermer = useFermerQuad(id);
  const dire = useDireChangement();
  if (!estCategorie(role)) return <Redirect href={lienQuad(id)} />;
  return (
    <AvecPieces retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {(pieces) => (
        <AjoutPendantChoix
          pieces={pieces}
          role={role}
          nom={nom}
          enregistrer={async (piece) => {
            const changement = await monterNouvellePiece(await ouvrirDonnees(), id, piece);
            return () => {
              fermer();
              dire(changement);
            };
          }}
          onAbandon={retourner}
        />
      )}
    </AvecPieces>
  );
}
