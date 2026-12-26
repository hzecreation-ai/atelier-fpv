import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import { Bandes, NomsCompares } from '@/ui/builds/BlocComparaison';
import { preparerColonne } from '@/ui/builds/comparaison';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { lienChoisirCompare, lienResultats, LISTE_BUILDS } from '@/ui/builds/navigation';
import { useBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { useBuilds } from '@/ui/builds/useBuilds';
import { ErreurLecture } from '@/ui/catalogue/ErreurLecture';
import { BoutonNavigation } from '@/ui/composants/BoutonNavigation';
import { Ecran } from '@/ui/composants/Ecran';
import { Texte } from '@/ui/composants/Texte';
import { LARGEUR_PETIT_ECRAN, POLICE_AGRANDIE } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** Deux builds côte à côte, au même style de vol. Rien n'est enregistré. */
export default function Comparer() {
  const { t } = useTranslation();
  const { id } = useBuild();
  const retour = <BoutonNavigation icone="chevron-left" texte={t('cal.nav.retour')} onPress={useRetour(lienResultats(id))} />;
  return <EcranBuild retour={retour}>{({ pieces }) => <Contenu pieces={pieces} retour={retour} />}</EcranBuild>;
}

function Contenu({ pieces, retour }: Pick<BuildOuvert, 'pieces'> & { retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useBuild();
  const { autre, premier = id } = useLocalSearchParams<{ autre: string; premier?: string }>();
  const { builds, relire } = useBuilds({ effacerVides: false });
  /** Choisi ici ; sinon celui du premier build. */
  const [styleChoisi, setStyleChoisi] = useState<StyleVol>();
  const { width, fontScale } = useWindowDimensions();

  const comparaison = useMemo(() => {
    if (typeof builds === 'string') return builds;
    const prets = [premier, autre].map((cherche) => {
      const lu = builds.find(({ build }) => build.id === cherche);
      return lu && { nom: lu.build.nom, pret: pieces.resoudre(lu.build, lu.lignes) };
    });
    const [a, b] = prets;
    if (!a || !b) return 'absent';
    const style = styleChoisi ?? a.pret.build.style_vol;
    return { style, colonnes: [preparerColonne(a.nom, a.pret, style), preparerColonne(b.nom, b.pret, style)] as const };
  }, [builds, pieces, premier, autre, styleChoisi]);

  if (comparaison === 'absent') return <Redirect href={LISTE_BUILDS} />;
  if (typeof comparaison === 'string') {
    return (
      <Ecran sansOnglets retour={retour}>
        {comparaison === 'erreur' && <ErreurLecture cle="build.erreur" onReessayer={() => void relire()} />}
      </Ecran>
    );
  }
  const { style, colonnes } = comparaison;
  const compares = [premier, autre] as const;
  // Trop hauts sur un petit écran ou en police agrandie, ils ne laisseraient plus de place aux valeurs.
  const nomsFixes = width >= LARGEUR_PETIT_ECRAN && fontScale < POLICE_AGRANDIE;
  return (
    <Ecran sansOnglets retour={retour} fixe={nomsFixes ? 1 : undefined}>
      <Texte variante="titre" accessibilityRole="header">
        {t('build.comparer.titre')}
      </Texte>
      <NomsCompares
        noms={[colonnes[0].nom, colonnes[1].nom]}
        onChanger={(cote) => router.navigate(lienChoisirCompare(id, { garde: compares[1 - cote], cote }))}
      />
      <Bandes
        colonnes={colonnes}
        style={style}
        onChangeStyle={setStyleChoisi}
        onVoir={(cote) => router.navigate(lienResultats(compares[cote]))}
      />
    </Ecran>
  );
}
