import { Redirect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ErreurCatalogue } from '@/ui/catalogue/ErreurCatalogue';
import { FichePiece } from '@/ui/catalogue/FichePiece';
import { useCatalogue } from '@/ui/catalogue/useCatalogue';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useRetour } from '@/ui/useRetour';

/** Fiche d'une pièce, par son identifiant ; une pièce retirée du catalogue s'ouvre aussi. */
export default function PieceCatalogue() {
  const { t } = useTranslation();
  const { id, depuis } = useLocalSearchParams<{ id: string; depuis?: string }>();
  const { catalogue, reessayer } = useCatalogue();
  const piece = catalogue?.pieceParId(id);
  // Une fiche ouverte depuis la recherche de l'accueil y ramène ; sinon, elle ramène à sa catégorie.
  const categorie = depuis === 'accueil' ? undefined : piece?.categorie;
  const retourner = useRetour(
    categorie ? { pathname: '/catalogue/[categorie]', params: { categorie } } : '/plus/catalogue',
  );
  // Identifiant inconnu (lien périmé) : retour au catalogue.
  if (catalogue && !piece) return <Redirect href="/plus/catalogue" />;

  const texte = t(categorie ? `cat.categorie.${categorie}` : 'cat.titre');
  return (
    <Ecran sansOnglets retour={<BoutonNavigation icone="chevron-left" texte={texte} onPress={retourner} />}>
      {piece ? <FichePiece piece={piece} /> : <ErreurCatalogue onReessayer={reessayer} />}
    </Ecran>
  );
}
