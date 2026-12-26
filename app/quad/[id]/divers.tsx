import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { corrigerDivers, monterDivers } from '@/quads/changements';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Champ } from '@/ui/composants/Champ';
import { Texte } from '@/ui/composants/Texte';
import { EcranQuad, RetourFiche } from '@/ui/quads/EcranQuad';
import { trouverMontee, type PieceMontee } from '@/ui/quads/fiche';
import { lienQuad } from '@/ui/quads/navigation';
import { Saisie } from '@/ui/quads/Saisie';
import { useGesteQuad } from '@/ui/quads/useGestesQuad';
import { EURO, GRAMME, useSaisiePoidsPrix } from '@/ui/quads/useSaisiePoidsPrix';
import { useRetour } from '@/ui/useRetour';

/** Ajoute un divers à la fiche, remplace ou corrige celui de l'adresse : nom, poids et prix de l'ensemble. */
export default function DiversDuQuad() {
  const { t } = useTranslation();
  const { id, corrige, remplace } = useLocalSearchParams<{ id: string; corrige?: string; remplace?: string }>();
  const retourner = useRetour(lienQuad(id));
  const cible = corrige ?? remplace;
  return (
    <EcranQuad id={id} saisie retour={<BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={retourner} />}>
      {({ lecture }) => {
        const montee = cible === undefined ? undefined : trouverMontee(lecture, cible);
        const possible = cible === undefined || (montee?.role === 'divers' && (corrige === undefined || montee.corrigeable));
        if (!possible) return <RetourFiche id={id} />;
        // `key` : un appui rapide sur l'autre bouton change l'adresse de cette page, pas la page (BUG-032).
        return <Contenu key={`${corrige !== undefined} ${cible}`} quadId={id} montee={montee} corrige={corrige !== undefined} retourner={retourner} />;
      }}
    </EcranQuad>
  );
}

interface Props {
  quadId: string;
  /** Divers corrigé ou remplacé ; absent pour un ajout. */
  montee?: PieceMontee;
  corrige: boolean;
  retourner: () => void;
}

function Contenu({ quadId, montee, corrige, retourner }: Props) {
  const { t } = useTranslation();
  const { echec, enCours, faire } = useGesteQuad(quadId);
  const [depart] = useState((corrige && montee?.nom) || '');
  const [nom, setNom] = useState(depart);
  const { poids, setPoids, prix, setPrix, poidsChange, prixChange, erreurs, valeurs } = useSaisiePoidsPrix((corrige && montee) || {});
  const [tentative, setTentative] = useState(false);

  const nomManquant = nom.trim() === '';
  // Comme dans un build ; en correction, vider le poids dit qu'il n'est pas connu.
  const erreurPoids = erreurs.poids ?? (!corrige && valeurs.poids_g === null ? 'perso.poids.invalide' : undefined);
  const enregistrer = () => {
    setTentative(true);
    if (nomManquant || erreurPoids || erreurs.prix) return;
    const divers = { nom, ...valeurs };
    faire(async () => {
      const depots = await ouvrirDonnees();
      if (corrige && montee) return corrigerDivers(depots, montee.id, divers);
      return monterDivers(depots, quadId, divers, montee?.id);
    });
  };
  return (
    <Saisie
      titre={t(corrige ? 'build.divers.modifier' : montee ? 'quad.remplacer.divers' : 'build.divers.ajouter')}
      aide={corrige && <Texte couleur="texte2">{t('quad.piece.corriger.aide')}</Texte>}
      bouton={t(corrige ? 'build.divers.enregistrer' : montee ? 'quad.remplacer.divers' : 'quad.divers.ajouter')}
      onEnregistrer={enregistrer}
      retourner={retourner}
      modifiee={nom !== depart || poidsChange || prixChange}
      enCours={enCours}
      echec={echec}
    >
      <Champ
        libelle={t('perso.champ.nom')}
        valeur={nom}
        onChangeValeur={setNom}
        erreur={tentative && nomManquant ? t('build.divers.nom_manquant') : undefined}
        actifAuDepart={!corrige}
      />
      <Champ
        numerique
        libelle={t('build.divers.poids')}
        unite={GRAMME}
        valeur={poids}
        onChangeValeur={setPoids}
        erreur={tentative && erreurPoids ? t(erreurPoids) : undefined}
      />
      <Champ
        numerique
        libelle={t('perso.champ.prix')}
        unite={EURO}
        valeur={prix}
        onChangeValeur={setPrix}
        erreur={tentative && erreurs.prix ? t(erreurs.prix) : undefined}
        // Copie perdue : le divers avait peut-être un prix. Vide sans rien dire, il passerait pour un divers sans prix.
        avertissement={montee?.illisible && prix.trim() === '' ? t('commun.donnee_manquante') : undefined}
      />
    </Saisie>
  );
}
