import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { ajouterPiece } from '@/pieces';
import { lireBrouillon } from '@/ui/brouillon';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { estCategorie } from '@/ui/catalogue/listes';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Formulaire } from '@/ui/pieces/Formulaire';
import { pieceAjoutee, SAISIE_VIDE, schemaSaisie, type Saisie } from '@/ui/pieces/saisie';
import { lienFiche, lireDepuis, retourVers } from '@/ui/pieces/navigation';
import { usePieces } from '@/ui/pieces/usePieces';
import { useRetour } from '@/ui/useRetour';

const CLE_BROUILLON = 'brouillon.piece.ajout';

/** Ajout d'une pièce, avec le nom cherché et la catégorie d'où l'on vient (D17). */
export default function AjouterPiece() {
  const { t } = useTranslation();
  const router = useRouter();
  const { nom = '', depuis: texteDepuis } = useLocalSearchParams<{ nom?: string; depuis?: string }>();
  const depuis = lireDepuis(texteDepuis) ?? 'mes-pieces';
  const { etat, recharger } = usePieces();
  const retourner = useRetour(retourVers(depuis).adresse);
  const [brouillon, setBrouillon] = useState(() => lireBrouillon(CLE_BROUILLON, schemaSaisie)?.saisie);

  const depart: Saisie = { ...SAISIE_VIDE, nom, categorie: estCategorie(depuis) ? depuis : null };
  if (typeof etat === 'string') {
    return (
      <Ecran sansOnglets retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
        {etat === 'erreur' && <ErreurLecture cle="cat.erreur" onReessayer={recharger} />}
      </Ecran>
    );
  }
  return (
    <Formulaire
      // Un brouillon abandonné laisse la place au formulaire demandé.
      key={brouillon ? 'brouillon' : 'neuf'}
      depart={depart}
      brouillon={brouillon}
      cleBrouillon={CLE_BROUILLON}
      pieces={etat.pieces}
      poidsActif={!brouillon && depart.categorie !== null && nom.trim() !== ''}
      onEnregistrer={async (saisie, controle) => {
        const id = await ajouterPiece(await ouvrirDonnees(), pieceAjoutee(saisie, controle));
        await recharger();
        return () => router.replace(lienFiche(id, depuis));
      }}
      onAbandon={() => (brouillon && nom.trim() !== '' ? setBrouillon(undefined) : retourner())}
    />
  );
}
