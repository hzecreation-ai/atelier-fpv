import { Redirect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { texteModifie } from '@/ui/builds/dates';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { dupliquerBuild } from '@/ui/builds/liste';
import { lienBuild, lienComparaison, lienResultats, LISTE_BUILDS } from '@/ui/builds/navigation';
import { rolesAChoisir } from '@/ui/builds/roles';
import { TexteAChoisir, texteAChoisir } from '@/ui/builds/TexteAChoisir';
import { useBuild, useEcriture, type BuildOuvert } from '@/ui/builds/useBuild';
import { useBuilds } from '@/ui/builds/useBuilds';
import { useMaintenant } from '@/ui/builds/useMaintenant';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { Bouton } from '@/ui/composants/Bouton';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { MessageChamp } from '@/ui/composants/MessageChamp';
import { Rang } from '@/ui/composants/Rang';
import { Texte } from '@/ui/composants/Texte';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Choix de l'autre build, à l'entrée ou depuis un nom de la comparaison. */
export default function ChoisirCompare() {
  const { t } = useTranslation();
  const { id } = useBuild();
  const retour = <BoutonNavigation icone="close" texte={t('commun.annuler')} onPress={useRetour(lienResultats(id))} />;
  return <EcranBuild retour={retour}>{({ pieces }) => <Contenu pieces={pieces} retour={retour} />}</EcranBuild>;
}

function Contenu({ pieces, retour }: Pick<BuildOuvert, 'pieces'> & { retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const navigation = useNavigation();
  const maintenant = useMaintenant();
  const { id } = useBuild();
  /** `garde` : build qui reste ; `cote` : colonne à remplir. */
  const { garde = id, cote = '1' } = useLocalSearchParams<{ garde?: string; cote?: string }>();
  const { builds, relire } = useBuilds({ effacerVides: false });
  const { echec, ecrire } = useEcriture();

  if (typeof builds === 'string') {
    return (
      <Ecran sansOnglets retour={retour}>
        {builds === 'erreur' && <ErreurLecture cle="build.erreur" onReessayer={() => void relire()} />}
      </Ecran>
    );
  }
  const gardeLu = builds.find(({ build }) => build.id === garde);
  if (!gardeLu) return <Redirect href={LISTE_BUILDS} />;
  const { nom } = gardeLu.build;
  const autres = builds.filter(({ build }) => build.id !== garde);

  // La comparaison est déjà dessous, ou prend la place de ce choix : un retour ne repasse jamais par ici.
  const choisir = (choisi: string) =>
    router.dismissTo(cote === '0' ? lienComparaison(id, choisi, garde) : lienComparaison(id, garde, choisi));
  const dupliquer = () => {
    let copie = '';
    void ecrire(
      async () => {
        copie = await dupliquerBuild(garde, t('build.nom_copie', { nom }));
      },
      () => navigation.isFocused() && router.replace(lienBuild(copie)),
    );
  };
  return (
    <Ecran
      sansOnglets
      retour={retour}
      pied={echec ? <MessageChamp texte={t('commun.erreur_enregistrement')} /> : undefined}
    >
      <View style={styles.tete}>
        <Texte variante="titre" accessibilityRole="header">
          {t('build.comparer.choix')}
        </Texte>
        <Texte couleur="texte2">{nom}</Texte>
      </View>
      {autres.length === 0 ? (
        <View style={styles.vide}>
          <Texte>{t('build.comparer.vide')}</Texte>
          <Bouton texte={t('build.comparer.dupliquer')} onPress={dupliquer} />
        </View>
      ) : (
        <View>
          {autres.map(({ build, lignes }, index) => {
            const pret = pieces.resoudre(build, lignes);
            const incomplet = rolesAChoisir(pret).length > 0;
            const modifie = texteModifie(build.modifie_le, maintenant, t);
            return (
              <Rang
                key={build.id}
                filet={index > 0}
                lecture={[build.nom, modifie, ...(incomplet ? [texteAChoisir(pret, t)] : [])].join(', ')}
                onPress={() => choisir(build.id)}
                gauche={
                  <>
                    <Texte fort numberOfLines={3}>
                      {build.nom}
                    </Texte>
                    <Texte variante="petit" couleur="texte2">
                      {modifie}
                    </Texte>
                    {incomplet && <TexteAChoisir pret={pret} />}
                  </>
                }
              />
            );
          })}
        </View>
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({ tete: { gap: ESPACES.esp1 }, vide: { gap: ESPACES.esp4 } });
