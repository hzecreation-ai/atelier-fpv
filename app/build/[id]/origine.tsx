import { useRouter } from 'expo-router';
import { useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { courantStationnaire } from '@/domaine/calcul/courant';
import type { Estimation, Explication } from '@/domaine/modele/estimation';
import { NonComptes } from '@/ui/builds/BlocTotal';
import { EcranBuild } from '@/ui/builds/EcranBuild';
import { ListeManques } from '@/ui/builds/Manques';
import { lienPoussee, lienResultats } from '@/ui/builds/navigation';
import { calculerResultats, texteExplication, texteFourchette, texteRapport, type Manque } from '@/ui/builds/resultats';
import { useBuild, type BuildOuvert } from '@/ui/builds/useBuild';
import { BoutonFermer } from '@/ui/composants/BoutonFermer';
import { Ecran } from '@/ui/composants/Ecran';
import { Lien } from '@/ui/composants/Lien';
import { Texte } from '@/ui/composants/Texte';
import { formaterGrammes, formaterPrix } from '@/ui/nombres';
import { ESPACES } from '@/ui/theme';
import { useRetour } from '@/ui/useRetour';

/** « D'où viennent ces chiffres ? » : les textes complets du moteur, résultat par résultat. */
export default function OrigineResultats() {
  const { id } = useBuild();
  const retour = <BoutonFermer onPress={useRetour(lienResultats(id))} />;
  return <EcranBuild retour={retour}>{(ouvert) => <Contenu {...ouvert} retour={retour} />}</EcranBuild>;
}

/** Textes du temps de vol qui parlent d'un courant lu dans le tableau du moteur. */
const TEMPS_DU_TABLEAU = ['cal.temps_vol.tableau', 'cal.temps_vol.tableau_incertain'];

function Contenu({ pret, retour }: BuildOuvert & { retour: ReactNode }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useBuild();
  const resultats = useMemo(() => calculerResultats(pret), [pret]);
  const { rapport, poussee, poids, prix, temps, affichageTemps, manques, pousseeInconnue, saisie_g, saisiePossible } = resultats;
  const { avecBatterie } = poids;
  const explique = (explication: Explication) => <Texte>{texteExplication(t, explication)}</Texte>;
  /** Explication d'une estimation, puis ses notes : aucun autre écran ne les montre. */
  const expliqueTout = ({ explication, notes = [] }: Estimation) => (
    <>
      {explique(explication)}
      {notes.map((note) => (
        <Texte key={note.cle}>{texteExplication(t, note)}</Texte>
      ))}
    </>
  );
  return (
    <Ecran sansOnglets retour={retour}>
      <Texte variante="titre" accessibilityRole="header">
        {t('cal.lien.origine')}
      </Texte>

      <Section
        resultat={t('cal.rapport.titre')}
        valeur={rapport.valeur === undefined ? undefined : `${texteRapport(rapport.valeur)}:1`}
      >
        {!pousseeInconnue && explique(rapport.explication)}
        {!pousseeInconnue && <ListeManques titre={rapport.valeur !== undefined} manques={manques} />}
        {(pousseeInconnue || poussee.valeur !== undefined) && expliqueTout(poussee)}
        {pousseeInconnue && <ListeManques titre manques={manques.filter(({ donnee }) => donnee !== 'poussee')} />}
        {saisiePossible && (
          <Lien
            bouton
            texte={t(saisie_g === undefined ? 'cal.poussee.lien_saisir' : 'cal.poussee.lien_changer')}
            onPress={() => router.navigate(lienPoussee(id))}
          />
        )}
      </Section>

      <Section
        resultat={t('cal.temps.titre')}
        valeur={affichageTemps.cas === 'fourchette' ? texteFourchette(t, affichageTemps) : undefined}
        // Le texte dit pourquoi il n'y a pas de temps, et rien ne manque.
        sansValeur={affichageTemps.cas === 'texte'}
      >
        {affichageTemps.cas === 'fourchette' && (
          <>
            {expliqueTout(temps)}
            {TEMPS_DU_TABLEAU.includes(temps.explication.cle) && explique(courantStationnaire(pret.build).explication)}
            <ListeManques titre manques={affichageTemps.manques} />
            <Texte>{t('cal.temps_vol.securite')}</Texte>
          </>
        )}
        {affichageTemps.cas === 'texte' && explique(affichageTemps.explication)}
        {affichageTemps.cas === 'texte' && <ListeManques titre manques={affichageTemps.manques} />}
        {affichageTemps.cas === 'manquant' && <Manquants texte={t('cal.temps_vol.manquant')} manques={affichageTemps.manques} />}
      </Section>

      <Section
        resultat={t('cal.poids.titre')}
        valeur={avecBatterie.valeur === undefined ? undefined : formaterGrammes(avecBatterie.valeur)}
      >
        {avecBatterie.valeur !== undefined && explique(avecBatterie.explication)}
        {avecBatterie.valeur !== undefined && <NonComptes poids={poids} />}
      </Section>

      <Section resultat={t('cal.prix.titre')} valeur={prix.valeur === undefined ? undefined : formaterPrix(prix.valeur)}>
        {explique(prix.explication)}
        {prix.valeur === undefined && <Texte>{t('cal.prix.aide')}</Texte>}
        {prix.diversNonComptes > 0 && <Texte>{t('cal.prix.divers_non_comptes')}</Texte>}
      </Section>
    </Ecran>
  );
}

/** Rien si tout est déjà cité plus haut. */
function Manquants({ texte, manques }: { texte: string; manques: readonly Manque[] }) {
  if (manques.length === 0) return null;
  return (
    <>
      <Texte>{texte}</Texte>
      <ListeManques manques={manques} />
    </>
  );
}

interface PropsSection {
  resultat: string;
  /** Absente : « Donnée manquante ». */
  valeur?: string;
  /** Titre seul : le texte remplace la valeur. */
  sansValeur?: boolean;
  children: ReactNode;
}

function Section({ resultat, valeur, sansValeur = false, children }: PropsSection) {
  const { t } = useTranslation();
  return (
    <View style={styles.section}>
      <Texte variante="titreSection" accessibilityRole="header">
        {sansValeur ? resultat : t('cal.origine.section', { resultat, valeur: valeur ?? t('commun.donnee_manquante') })}
      </Texte>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: ESPACES.esp2 } });
