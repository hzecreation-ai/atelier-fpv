import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { CategoriePiece } from '@/catalogue/schema';
import { estPeuPlausible } from '@/catalogue/verification';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Champ } from '@/ui/composants/Champ';
import { Texte } from '@/ui/composants/Texte';
import { libellePoids, libellePrix, parUnite } from '@/ui/pieces/libelles';
import { EcranQuad, RetourFiche } from '@/ui/quads/EcranQuad';
import { trouverMontee, type PieceMontee } from '@/ui/quads/fiche';
import { lienQuad } from '@/ui/quads/navigation';
import { Saisie } from '@/ui/quads/Saisie';
import { useGesteQuad } from '@/ui/quads/useGestesQuad';
import { EURO, GRAMME, useSaisiePoidsPrix } from '@/ui/quads/useSaisiePoidsPrix';
import { useRetour } from '@/ui/useRetour';

/** « Corriger le poids ou le prix ici » : cette fiche seulement (D18), sans ligne d'historique. */
export default function CorrigerIci() {
  const { t } = useTranslation();
  const { id, piece } = useLocalSearchParams<{ id: string; piece: string }>();
  const retourner = useRetour(lienQuad(id));
  return (
    <EcranQuad id={id} saisie retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {({ lecture }) => {
        const montee = trouverMontee(lecture, piece);
        if (!montee?.corrigeable || montee.role === 'divers') return <RetourFiche id={id} />;
        return <Contenu quadId={id} montee={montee} role={montee.role} retourner={retourner} />;
      }}
    </EcranQuad>
  );
}

function Contenu({ quadId, montee, role, retourner }: { quadId: string; montee: PieceMontee; role: CategoriePiece; retourner: () => void }) {
  const { t } = useTranslation();
  const { echec, enCours, faire } = useGesteQuad(quadId);
  const { poids, setPoids, prix, setPrix, poidsChange, prixChange, erreurs, valeurs } = useSaisiePoidsPrix(montee);
  const [tentative, setTentative] = useState(false);
  const integres = (montee.caracteristiques as { roles_integres?: readonly string[] }).roles_integres;
  const douteux = valeurs.poids_g !== null && estPeuPlausible(role, 'poids_g', valeurs.poids_g, integres);

  const enregistrer = () => {
    setTentative(true);
    if (erreurs.poids || erreurs.prix) return;
    // Seulement ce qui a changé : une valeur abîmée que le pilote n'a pas touchée reste telle quelle.
    const correction = { ...(poidsChange && { poids_g: valeurs.poids_g }), ...(prixChange && { prix_centimes: valeurs.prix_centimes }) };
    faire(async () => {
      if (poidsChange || prixChange) await (await ouvrirDonnees()).quads.corrigerPiece(montee.id, correction);
    });
  };
  return (
    <Saisie
      titre={t('quad.piece.corriger')}
      aide={
        <>
          <Texte fort>{montee.nom}</Texte>
          <Texte couleur="texte2">{t('quad.piece.corriger.aide')}</Texte>
        </>
      }
      bouton={t('build.divers.enregistrer')}
      onEnregistrer={enregistrer}
      retourner={retourner}
      modifiee={poidsChange || prixChange}
      enCours={enCours}
      echec={echec}
    >
      <Champ
        numerique
        libelle={t(libellePoids(role))}
        unite={GRAMME}
        valeur={poids}
        onChangeValeur={setPoids}
        erreur={tentative && erreurs.poids ? t(erreurs.poids) : undefined}
        avertissement={douteux ? t('perso.valeur.douteuse') : undefined}
      />
      <Champ
        numerique
        libelle={t(libellePrix(role))}
        unite={EURO}
        valeur={prix}
        onChangeValeur={setPrix}
        aide={parUnite(role) ? t('perso.champ.prix.aide_lot') : undefined}
        erreur={tentative && erreurs.prix ? t(erreurs.prix) : undefined}
      />
    </Saisie>
  );
}
