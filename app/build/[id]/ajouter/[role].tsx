import { Redirect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { ajouterPiece } from '@/pieces';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienBuild } from '@/ui/builds/navigation';
import { quantiteDe } from '@/ui/builds/roles';
import { useBuild, useGestesBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useFermer } from '@/ui/builds/useFermer';
import { estCategorie } from '@/ui/catalogue/listes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { AjoutPendantChoix } from '@/ui/pieces/AjoutPendantChoix';
import { useRetour } from '@/ui/useRetour';

/** Ajout d'une pièce pendant un choix : elle est aussitôt posée dans le build. */
export default function AjouterAuBuild() {
  const { t } = useTranslation();
  const { id, role, nom = '' } = useLocalSearchParams<{ id: string; role: string; nom?: string }>();
  const retourner = useRetour(lienBuild(id));
  if (!estCategorie(role)) return <Redirect href={lienBuild(id)} />;
  return (
    <EcranBuild retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {(ouvert) => <Contenu {...ouvert} role={role} nom={nom} retourner={retourner} />}
    </EcranBuild>
  );
}

interface Props extends BuildOuvert {
  role: CategoriePiece;
  nom: string;
  retourner: () => void;
}

function Contenu({ pieces, pret, role, nom, retourner }: Props) {
  const fermer = useFermer();
  const { toutRelire } = useBuild();
  const { direRemplacee } = useGestesBuild();
  return (
    <AjoutPendantChoix
      pieces={pieces}
      role={role}
      nom={nom}
      enregistrer={async (piece) => {
        const { categorie } = piece;
        const remplacee = pret.lignes.find(({ ligne }) => ligne.role === categorie);
        const depots = await ouvrirDonnees();
        // Ensemble : après un échec, réessayer n'ajoute pas la pièce deux fois.
        await depots.enTransaction(async (tx) => {
          const ref_id = await ajouterPiece(tx, piece);
          await tx.builds.poserPiece(pret.build.id, { role: categorie, ref_type: 'perso', ref_id, quantite: quantiteDe(categorie) });
        });
        await toutRelire();
        return () => {
          fermer();
          if (remplacee) direRemplacee(categorie, remplacee.ligne);
        };
      }}
      onAbandon={retourner}
    />
  );
}
