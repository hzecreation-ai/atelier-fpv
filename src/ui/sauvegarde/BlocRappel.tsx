import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';

import type { ChoixRappelSauvegarde } from '@/domaine/sauvegarde/rappel';
import { ouvrirDonnees } from '@/donnees/ouverture';
import { lireProchainRappel } from '@/rappels/sauvegarde';

import { Bouton } from '../composants/Bouton';
import { Groupe } from '../composants/Groupe';
import { LigneChoix } from '../composants/Ligne';
import { MentionEtat } from '../composants/MentionEtat';
import { MessageChamp } from '../composants/MessageChamp';
import { Texte } from '../composants/Texte';
import { formaterJourMois } from '../nombres';
import { suivreRappelSauvegarde } from '../rappels/suivre';
import { useAutorisation } from '../rappels/useAutorisation';
import { stylesPage } from './Page';
import { TitreBloc } from './TitreBloc';
import type { EtatSauvegarde } from './useDerniereSauvegarde';

const CHOIX = ['mensuel', 'jamais'] as const satisfies readonly ChoixRappelSauvegarde[];

/** Réglage du rappel mensuel, et ce qui l'empêche d'arriver (maquettes 031 à 033, §6.1). */
export function BlocRappel({ etat, recharger }: { etat: EtatSauvegarde; recharger: () => Promise<void> }) {
  const { t } = useTranslation();
  const { choix, actif } = etat.rappel;
  /** Affiché dès l'appui, avant la fin de l'écriture. */
  const [voulu, setVoulu] = useState<ChoixRappelSauvegarde>();
  const [echec, setEchec] = useState(false);
  const derniere = useRef(0);
  const file = useRef(Promise.resolve());

  const choisir = (nouveau: ChoixRappelSauvegarde) => {
    const numero = ++derniere.current;
    setVoulu(nouveau);
    setEchec(false);
    // L'une après l'autre : le dernier appui gagne.
    file.current = file.current.then(async () => {
      let reussi = true;
      try {
        await (await ouvrirDonnees()).reglages.ecrire('rappel_sauvegarde', nouveau);
        suivreRappelSauvegarde();
      } catch {
        reussi = false;
      }
      await recharger();
      if (numero !== derniere.current) return;
      setVoulu(undefined);
      setEchec(!reussi);
    });
  };

  return (
    <View style={stylesPage.boutons}>
      <TitreBloc texte={t('sauvegarde.rappel.titre')} />
      <Groupe>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('sauvegarde.rappel.titre')}>
          {CHOIX.map((valeur, index) => (
            <LigneChoix
              key={valeur}
              libelle={t(`sauvegarde.rappel.${valeur}`)}
              filet={index > 0}
              choisie={valeur === (voulu ?? choix)}
              onPress={() => choisir(valeur)}
            />
          ))}
        </View>
      </Groupe>
      {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
      {actif && voulu !== 'jamais' && <Arrivee etat={etat} />}
    </View>
  );
}

/** Date du prochain rappel, ou ce qu'il faut faire pour le recevoir. */
function Arrivee({ etat }: { etat: EtatSauvegarde }) {
  const { t } = useTranslation();
  const { autorisation, demander } = useAutorisation('sauvegarde');
  const [prochain, setProchain] = useState<Date | null>(null);
  useEffect(() => {
    let actuel = true;
    // Illisible : pas de date, plutôt qu'une fausse.
    void lireProchainRappel()
      .catch(() => null)
      .then((lu) => {
        if (actuel) setProchain(lu);
      });
    return () => void (actuel = false);
  }, [etat]);

  const reglages = (
    <Bouton variante="secondaire" texte={t('commun.ouvrir_reglages')} onPress={() => void Linking.openSettings().catch(() => {})} />
  );
  switch (autorisation) {
    case null:
      return null;
    case 'accordee':
      return (
        prochain && (
          <Texte variante="petit" couleur="texte2">
            {t('sauvegarde.rappel.prochain', { date: formaterJourMois(prochain) })}
          </Texte>
        )
      );
    case 'a_demander':
      return (
        <>
          <Texte>{t('sauvegarde.rappel.a_autoriser')}</Texte>
          <Bouton variante="secondaire" texte={t('sauvegarde.rappel.autoriser')} onPress={() => void demander()} />
        </>
      );
    case 'bloquee':
      return (
        <>
          <MentionEtat etat="controle_orange" />
          <Texte>{t('sauvegarde.rappel.refuse')}</Texte>
          {reglages}
        </>
      );
    case 'inconnue':
      return (
        <>
          <Texte>{t('bat.rappel.inconnu')}</Texte>
          {reglages}
        </>
      );
  }
}
