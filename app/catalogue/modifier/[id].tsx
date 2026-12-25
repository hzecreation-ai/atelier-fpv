import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { corrigerPiece, modifierPieceAjoutee, type PiecePrete } from '@/pieces';
import { lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Formulaire } from '@/ui/pieces/Formulaire';
import { pieceAjoutee, reprendreSaisie, saisieDe, schemaSaisie, valeursCorrigees } from '@/ui/pieces/saisie';
import { lienFiche } from '@/ui/pieces/navigation';
import { usePieces, type PiecesLues } from '@/ui/pieces/usePieces';
import { useRetour } from '@/ui/useRetour';

/** Modifie une pièce du pilote, ou corrige une pièce du catalogue. */
export default function ModifierPiece() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { etat, recharger } = usePieces();
  const retourner = useRetour(lienFiche(id));
  if (typeof etat === 'object' && etat.pilote) {
    const prete = etat.pieces.lire('catalogue', id) ?? etat.pieces.lire('perso', id);
    if (!prete) return <Redirect href="/plus/catalogue" />;
    return <Contenu prete={prete} lues={etat} recharger={recharger} retourner={retourner} />;
  }
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {/* Sans les corrections déjà faites, le formulaire partirait de valeurs fausses et les effacerait. */}
      {etat !== 'chargement' && (
        <ErreurLecture cle={etat === 'erreur' ? 'cat.erreur' : 'perso.erreur'} onReessayer={recharger} />
      )}
    </Ecran>
  );
}

interface PropsContenu {
  prete: PiecePrete;
  lues: PiecesLues;
  recharger: () => Promise<void>;
  retourner: () => void;
}

function Contenu({ prete, lues, recharger, retourner }: PropsContenu) {
  const { ref_type, ref_id } = prete.reference;
  const cle = `brouillon.piece.${ref_id}`;
  // Valeurs à l'ouverture : une relecture ne doit pas changer ce que « sans saisie » veut dire.
  const [depart] = useState(() => saisieDe(prete));
  const [brouillon] = useState(() => {
    const garde = lireBrouillon(cle, schemaSaisie);
    return garde && reprendreSaisie(garde, depart);
  });
  const [builds, setBuilds] = useState<number>();
  useEffect(() => {
    let actif = true;
    ouvrirDonnees()
      .then((depots) => depots.builds.compterAvecPiece(ref_type, ref_id))
      .then(
        (nombre) => {
          if (actif) setBuilds(nombre);
        },
        () => {}, // la phrase n'est pas affichée ; l'enregistrement dira si la base est en panne
      );
    return () => {
      actif = false;
    };
  }, [ref_type, ref_id]);

  return (
    <Formulaire
      depart={depart}
      brouillon={brouillon}
      cleBrouillon={cle}
      pieces={lues.pieces}
      prete={prete}
      builds={builds}
      onEnregistrer={async (saisie, controle) => {
        const depots = await ouvrirDonnees();
        if (prete.catalogue) await corrigerPiece(depots, ref_id, valeursCorrigees(controle, prete), lues.catalogue);
        else await modifierPieceAjoutee(depots, ref_id, pieceAjoutee(saisie, controle, prete));
        await recharger();
        return retourner;
      }}
      onAbandon={retourner}
    />
  );
}
