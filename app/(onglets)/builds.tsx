import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, useWindowDimensions, View } from 'react-native';

import type { Pieces } from '@/pieces';
import { texteModifie } from '@/ui/builds/dates';
import { creerBuild, ecouterBuilds, lireBuilds, type BuildAvecLignes } from '@/ui/builds/liste';
import { lienBuild } from '@/ui/builds/navigation';
import { TexteAChoisir, texteAChoisir } from '@/ui/builds/TexteAChoisir';
import { useEcriture } from '@/ui/builds/useBuild';
import { useMaintenant } from '@/ui/builds/useMaintenant';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { CONTENU_ECRAN, Ecran } from '@/ui/composants/Ecran';
import { EtatVide } from '@/ui/composants/EtatVide';
import { Icone } from '@/ui/composants/Icone';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { ICONE_ONGLET } from '@/ui/onglets';
import { usePieces } from '@/ui/pieces/usePieces';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

/** Liste des builds, le dernier modifié d'abord. */
export default function Builds() {
  const { t } = useTranslation();
  const router = useRouter();
  const { etat, recharger } = usePieces();
  const { builds, relire } = useBuilds();
  const { echec, ecrire } = useEcriture();

  const nouveau = () => {
    void ecrire(async () => {
      router.push(lienBuild(await creerBuild(t), true));
    });
  };
  const reessayer = () => {
    void relire();
    void recharger();
  };

  const erreur =
    etat === 'erreur'
      ? 'cat.erreur'
      : builds === 'erreur'
        ? 'build.erreur'
        : // Sans les pièces du pilote, « toutes les pièces sont choisies » pourrait être faux.
          typeof etat === 'object' && !etat.pilote
          ? 'perso.erreur'
          : undefined;
  const pieces = typeof etat === 'object' ? etat.pieces : undefined;
  const lus = !erreur && pieces && typeof builds === 'object' ? builds : undefined;
  return (
    <Ecran
      titre={t('cal.liste.titre')}
      liste={lus !== undefined && lus.length > 0}
      pied={
        lus && (
          <View style={{ gap: ESPACES.esp2 }}>
            {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
            <Bouton texte={t('build.nouveau')} onPress={nouveau} />
          </View>
        )
      }
    >
      {erreur && <ErreurLecture cle={erreur} onReessayer={reessayer} />}
      {lus?.length === 0 && <EtatVide icone={ICONE_ONGLET.builds} texte={t('cal.liste.vide')} />}
      {lus && pieces && lus.length > 0 && <Liste builds={lus} pieces={pieces} />}
    </Ecran>
  );
}

function Liste({ builds, pieces }: { builds: readonly BuildAvecLignes[]; pieces: Pieces }) {
  const { t } = useTranslation();
  const router = useRouter();
  const maintenant = useMaintenant();
  // Police agrandie : le chevron passerait seul sous le texte.
  const chevron = useWindowDimensions().fontScale < POLICE_AGRANDIE;
  return (
    <FlatList
      data={builds}
      keyExtractor={({ build }) => build.id}
      renderItem={({ item: { build, lignes }, index }) => {
        const pret = pieces.resoudre(build, lignes);
        const modifie = texteModifie(build.modifie_le, maintenant, t);
        return (
          <Rang
            filet={index > 0}
            lecture={[build.nom, modifie, texteAChoisir(pret, t)].join(', ')}
            onPress={() => router.push(lienBuild(build.id))}
            gauche={
              <>
                <Texte fort numberOfLines={2}>
                  {build.nom}
                </Texte>
                <Texte variante="petit" couleur="texte2">
                  {modifie}
                </Texte>
                <TexteAChoisir pret={pret} />
              </>
            }
            droite={chevron ? <Icone nom="chevron-right" taille="barre" couleur="texte2" /> : undefined}
          />
        );
      }}
      contentContainerStyle={CONTENU_ECRAN}
    />
  );
}

/** Relue chaque fois que l'écran s'ouvre ou revient, et après un changement fini pendant qu'il est affiché. */
function useBuilds() {
  const [builds, setBuilds] = useState<readonly BuildAvecLignes[] | 'chargement' | 'erreur'>('chargement');
  const derniere = useRef(0);
  const relire = useCallback(async (effacerVides = true) => {
    const numero = ++derniere.current;
    let lus: typeof builds;
    try {
      lus = await lireBuilds(effacerVides);
    } catch {
      lus = 'erreur';
    }
    if (numero === derniere.current) setBuilds(lus);
  }, []);
  useFocusEffect(
    useCallback(() => {
      void relire();
      // Sans effacer les builds vides : il peut y en avoir un tout neuf, en train de s'ouvrir.
      return ecouterBuilds(() => void relire(false));
    }, [relire]),
  );
  return { builds, relire };
}
