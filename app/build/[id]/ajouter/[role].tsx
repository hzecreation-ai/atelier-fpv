import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { ajouterPiece } from '@/pieces';
import { lireBrouillon } from '@/ui/brouillon';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienBuild } from '@/ui/builds/navigation';
import { quantiteDe } from '@/ui/builds/roles';
import { useBuild, useGestesBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useFermer } from '@/ui/builds/useFermer';
import { estCategorie } from '@/ui/catalogue/listes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Formulaire } from '@/ui/pieces/Formulaire';
import { pieceAjoutee, SAISIE_VIDE, schemaSaisie } from '@/ui/pieces/saisie';
import { useRetour } from '@/ui/useRetour';

/** Le même que depuis le catalogue : une saisie interrompue se retrouve d'un côté comme de l'autre (ADR 0013). */
const CLE_BROUILLON = 'brouillon.piece.ajout';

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
  const [brouillon, setBrouillon] = useState(() => lireBrouillon(CLE_BROUILLON, schemaSaisie)?.saisie);
  return (
    <Formulaire
      // Un brouillon abandonné laisse la place au formulaire demandé.
      key={brouillon ? 'brouillon' : 'neuf'}
      depart={{ ...SAISIE_VIDE, nom, categorie: role }}
      brouillon={brouillon}
      cleBrouillon={CLE_BROUILLON}
      pieces={pieces}
      poidsActif={!brouillon && nom.trim() !== ''}
      onEnregistrer={async (saisie, controle) => {
        const piece = pieceAjoutee(saisie, controle);
        // La catégorie a pu changer dans le formulaire : une pièce ne va que dans son propre rôle.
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
      onAbandon={() => (brouillon && nom.trim() !== '' ? setBrouillon(undefined) : retourner())}
    />
  );
}
