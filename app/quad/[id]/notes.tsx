import { Redirect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, BackHandler, StyleSheet, View } from 'react-native';

import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Dialogue } from '@/ui/composants/Dialogue';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Texte } from '@/ui/composants/Texte';
import { ChampNotes } from '@/ui/quads/ChampNotes';
import { lienQuad, LISTE_QUADS } from '@/ui/quads/navigation';
import { lireQuad, modifierQuad } from '@/ui/quads/quads';
import { useDepart } from '@/ui/quads/useLecture';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

const DELAI_MS = 300;

/** Notes d'un quad, enregistrées pendant la frappe. Un écran à part : le champ remplit la place que laisse le clavier. */
export default function NotesQuad() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const retourner = useRetour(lienQuad(id));
  const { depart, enErreur, relire } = useDepart(useCallback(() => lireQuad(id), [id]));
  if (depart?.lu) return <Editeur id={id} depart={depart.lu.quad.notes ?? ''} retourner={retourner} />;
  if (depart) return <Redirect href={LISTE_QUADS} />;
  return (
    <Ecran
      sansOnglets
      retour={<BoutonNavigation icone="chevron-left" texte={t('cal.nav.retour')} onPress={retourner} />}
    >
      {enErreur && <ErreurLecture cle="quad.erreur" onReessayer={() => void relire()} />}
    </Ecran>
  );
}

/** Écrit la dernière saisie, une écriture à la fois. Rend une fonction qui dit si tout est enregistré. */
function useEnregistrement(id: string, depart: string, texte: string) {
  const [echec, setEchec] = useState(false);
  const saisi = useRef(depart);
  const enregistre = useRef(depart);
  const file = useRef(Promise.resolve(true));

  const enregistrer = useCallback(() => {
    file.current = file.current.then(async () => {
      const aEcrire = saisi.current;
      if (aEcrire === enregistre.current) return true;
      try {
        await modifierQuad(id, { notes: aEcrire.trim() === '' ? null : aEcrire });
        enregistre.current = aEcrire;
        setEchec(false);
        return true;
      } catch {
        setEchec(true);
        return false;
      }
    });
    return file.current;
  }, [id]);

  useEffect(() => {
    saisi.current = texte;
    const minuterie = setTimeout(() => void enregistrer(), DELAI_MS);
    return () => clearTimeout(minuterie);
  }, [texte, enregistrer]);
  useEffect(() => {
    // L'appli peut être fermée juste après.
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat !== 'active') void enregistrer();
    });
    return () => ecoute.remove();
  }, [enregistrer]);
  return { echec, enregistrer };
}

function Editeur({ id, depart, retourner }: { id: string; depart: string; retourner: () => void }) {
  const { t } = useTranslation();
  const [texte, setTexte] = useState(depart);
  const [question, setQuestion] = useState(false);
  const { echec, enregistrer } = useEnregistrement(id, depart, texte);
  const enSortie = useRef(false);

  /** Ne part qu'une fois tout enregistré ; sinon, demande. */
  const quitter = async () => {
    if (enSortie.current) return;
    enSortie.current = true;
    if (await enregistrer()) return retourner();
    enSortie.current = false;
    setQuestion(true);
  };
  useEffect(() => {
    const ecoute = BackHandler.addEventListener('hardwareBackPress', () => {
      void quitter();
      return true;
    });
    return () => ecoute.remove();
  });

  return (
    <Ecran
      sansOnglets
      liste
      retour={<BoutonNavigation icone="chevron-left" texte={t('cal.nav.retour')} onPress={() => void quitter()} />}
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      <View style={[CONTENU_ECRAN, styles.contenu]}>
        <Texte variante="titre" accessibilityRole="header">
          {t('quad.notes.titre')}
        </Texte>
        <ChampNotes lecture={t('quad.notes.titre')} valeur={texte} onChangeValeur={setTexte} />
      </View>
      {question && (
        <Dialogue
          question={t('perso.abandon')}
          renoncer={{ texte: t('perso.abandon.non'), onPress: () => setQuestion(false) }}
          confirmer={{ texte: t('perso.abandon.oui'), onPress: retourner }}
        />
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({ contenu: { flex: 1, gap: ESPACES.esp4 } });
