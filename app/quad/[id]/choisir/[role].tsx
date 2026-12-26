import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import type { PiecePrete, Pieces } from '@/pieces';
import { ListeChoix } from '@/ui/builds/ListeChoix';
import { estCategorie } from '@/ui/catalogue/listes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { AvecPieces, useMonter } from '@/ui/quads/AvecPieces';
import { EcranQuad, RetourFiche } from '@/ui/quads/EcranQuad';
import { trouverMontee, type PieceMontee } from '@/ui/quads/fiche';
import { lienAjouterAuQuad, lienQuad, lienVoir } from '@/ui/quads/navigation';
import { useRetour } from '@/ui/useRetour';

/** Choix d'une pièce pour un quad : même liste que pour un build. Un appui choisit et revient à la fiche. */
export default function ChoisirPourQuad() {
  const { t } = useTranslation();
  const { id, role, montee } = useLocalSearchParams<{ id: string; role: string; montee?: string }>();
  const retourner = useRetour(lienQuad(id));
  if (!estCategorie(role)) return <Redirect href={lienQuad(id)} />;
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />;
  return (
    <EcranQuad id={id} retour={retour}>
      {({ lecture }) => {
        const actuelle = montee === undefined ? undefined : trouverMontee(lecture, montee);
        if (montee !== undefined && !actuelle) return <RetourFiche id={id} />;
        return (
          <AvecPieces retour={retour}>
            {(pieces) => <Contenu id={id} role={role} actuelle={actuelle} pieces={pieces} retour={retour} />}
          </AvecPieces>
        );
      }}
    </EcranQuad>
  );
}

interface Props {
  id: string;
  role: CategoriePiece;
  actuelle?: PieceMontee;
  pieces: Pieces;
  retour: ReactNode;
}

function Contenu({ id, role, actuelle, pieces, retour }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const montee = actuelle?.id;
  const { echec, monter } = useMonter(id, role, montee);
  const voir = useCallback((prete: PiecePrete) => router.push(lienVoir(id, prete.piece.id, montee)), [router, id, montee]);
  return (
    <ListeChoix
      retour={retour}
      titre={t(actuelle ? `quad.remplacer.${role}` : `build.choix.titre.${role}`)}
      avis={t('quad.remplacer.sans_controle')}
      pieces={pieces}
      role={role}
      actuelle={actuelle?.reference && { ref_id: actuelle.reference.ref_id, mention: t('quad.remplacer.actuelle') }}
      onChoisir={monter}
      onVoir={voir}
      onAjouter={(recherche) => router.push(lienAjouterAuQuad(id, role, recherche))}
      echec={echec}
    />
  );
}
