import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { batteriesAProposer } from '@/domaine/batteries/planche';
import { ListeACocher } from '@/ui/batteries/ListeACocher';
import { lienApercu, lireIds, LISTE_BATTERIES } from '@/ui/batteries/navigation';
import { useBatteries } from '@/ui/batteries/useBatteries';
import { useTexteRetour } from '@/ui/batteries/useTexteRetour';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { useRetour } from '@/ui/useRetour';

/** « QR codes à imprimer » (BAT-2) : choix des batteries, celles que l'adresse donne déjà cochées. */
export default function ChoisirPlanche() {
  const { t } = useTranslation();
  const router = useRouter();
  const { ids } = useLocalSearchParams<{ ids?: string }>();
  const retourner = useRetour(LISTE_BATTERIES);
  const texteRetour = useTexteRetour();
  const { etat, recharger } = useBatteries();
  const [choix, setChoix] = useState(() => lireIds(ids));

  const lues = typeof etat === 'object' ? etat : undefined;
  const { proposees, masquees } = batteriesAProposer(lues?.lignes ?? []);
  // Une batterie supprimée ou devenue gonflée entre-temps n'est plus dans la liste : elle ne compte plus.
  const cochees = new Set(proposees.filter(({ id }) => choix.has(id)).map(({ id }) => id));
  return (
    <Ecran
      sansOnglets
      liste={lues !== undefined}
      retour={<BoutonNavigation icone="chevron-left" texte={texteRetour} onPress={retourner} />}
      pied={
        proposees.length > 0 ? (
          <Bouton
            texte={t('bat.planche.continuer')}
            onPress={() => router.navigate(lienApercu(cochees))}
            raisonDesactive={cochees.size === 0 ? t('bat.planche.aucune') : undefined}
          />
        ) : undefined
      }
    >
      {etat === 'erreur' && <ErreurLecture cle="bat.liste.erreur" onReessayer={recharger} />}
      {lues && (
        <ListeACocher
          titre={t('bat.planche.titre')}
          batteries={proposees}
          cochees={cochees}
          onChange={setChoix}
          masquees={masquees}
          illisibles={lues.illisibles.length}
          vide={t('bat.planche.vide')}
        />
      )}
    </Ecran>
  );
}
