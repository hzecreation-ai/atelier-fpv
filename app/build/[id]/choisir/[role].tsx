import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import type { PiecePrete } from '@/pieces';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { ListeChoix } from '@/ui/builds/ListeChoix';
import { lienAjouterAuBuild, lienBuild, lienFicheBuild } from '@/ui/builds/navigation';
import { estIntegrable } from '@/ui/builds/roles';
import { useChoix } from '@/ui/builds/useChoix';
import type { BuildOuvert } from '@/ui/builds/useBuild';
import { estCategorie } from '@/ui/catalogue/listes';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { useRetour } from '@/ui/useRetour';

/** Choix de la pièce d'un rôle. Un appui choisit et revient. */
export default function ChoisirPiece() {
  const { t } = useTranslation();
  const { id, role } = useLocalSearchParams<{ id: string; role: string }>();
  const retourner = useRetour(lienBuild(id));
  if (!estCategorie(role)) return <Redirect href={lienBuild(id)} />;
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />;
  return <EcranBuild retour={retour}>{(ouvert) => <Contenu {...ouvert} role={role} retour={retour} />}</EcranBuild>;
}

function Contenu({ pieces, pret, role, retour }: BuildOuvert & { role: CategoriePiece; retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { actuelle, choisir, retirer, echec } = useChoix(pret, role);
  const { id } = pret.build;
  const voir = useCallback((prete: PiecePrete) => router.navigate(lienFicheBuild(id, prete.piece.id)), [router, id]);
  const posee = actuelle?.prete;
  return (
    <ListeChoix
      retour={retour}
      titre={t(`build.choix.titre.${role}`)}
      // Châssis, moteurs, hélices et batterie : aucun sigle à expliquer.
      rappel={role === 'fc' || estIntegrable(role) ? t(`build.choix.rappel_${role}`) : undefined}
      pieces={pieces}
      role={role}
      actuelle={posee && { ref_id: posee.piece.id, mention: t('build.choix.dans_ce_build') }}
      // Plus proposée, mais encore dans ce build : c'est ici que sa fiche s'ouvre et le dit.
      retiree={posee?.piece.retiree ? posee : undefined}
      onChoisir={choisir}
      onVoir={voir}
      onAjouter={(recherche) => router.navigate(lienAjouterAuBuild(id, role, recherche))}
      boutonRetirer={
        actuelle && <Bouton variante="secondaire" texte={t(`build.choix.retirer.${role}`)} onPress={retirer} />
      }
      echec={echec}
    />
  );
}
