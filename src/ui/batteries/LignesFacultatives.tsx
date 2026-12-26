import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, AppState, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { DetailsCycle } from '@/donnees/depots/cycles';
import { ouvrirDonnees } from '@/donnees/ouverture';
import type { LigneQuad } from '@/donnees/types';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { ChampNumerique } from '../composants/ChampNumerique';
import { LigneChoix } from '../composants/Ligne';
import { MessageChamp } from '../composants/MessageChamp';
import { RangFerme } from '../composants/RangFerme';
import { Texte } from '../composants/Texte';
import { controlerFacultatifs, SAISIE_VIDE, type ChampFacultatif, type SaisieFacultative } from './facultatifs';

/** `echec` : une valeur valable n'a pas pu être écrite. Il l'emporte sur `refusee`. */
export type IssueFacultatives = 'fait' | 'refusee' | 'echec';

export interface PoigneeFacultatives {
  /**
   * Enregistre ce qui est tapé et valable, avant de quitter la fiche ou de noter un autre cycle. Si tout n'est pas
   * `fait`, le message est affiché et amené à l'écran ; `malgreRefus` : une valeur refusée n'est pas montrée,
   * l'appelant le dit lui-même.
   */
  terminer: (options?: { malgreRefus?: boolean }) => Promise<IssueFacultatives>;
  /** Enregistre ce qui est valable sans rien amener à l'écran. Marche encore une fois les lignes disparues. */
  enregistrer: () => Promise<IssueFacultatives>;
}

interface Props {
  ref: Ref<PoigneeFacultatives>;
  /** Le cycle qui vient d'être noté : tout ce qui est tapé va dans celui-là. */
  cycle: { id: string; n: number };
  quads: readonly Pick<LigneQuad, 'id' | 'nom'>[];
  /** Amène à l'écran le champ refusé, à cette hauteur dans le contenu. */
  onMontrer: (y: number) => void;
}

type Bloc = 'quad' | ChampFacultatif;

/** « Cycle 43, facultatif » : quad, durée et tension du vol. À monter avec `key={cycle.id}`. */
export function LignesFacultatives({ ref, cycle, quads, onMontrer }: Props) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const [saisie, setSaisie] = useState<SaisieFacultative>(SAISIE_VIDE);
  const [quad, setQuad] = useState<string>();
  const [ouverts, setOuverts] = useState<readonly Bloc[]>([]);
  /** Champs dont la saisie est finie : leur erreur peut être dite. */
  const [finis, setFinis] = useState<readonly ChampFacultatif[]>([]);
  const [echec, setEchec] = useState(false);
  const enregistres = useRef<DetailsCycle>({});
  /** Les écritures se suivent : la dernière saisie est toujours la dernière écrite. */
  const file = useRef<Promise<boolean>>(Promise.resolve(true));
  const positions = useRef<Partial<Record<ChampFacultatif | 'section', number>>>({});

  const { details, erreurs } = controlerFacultatifs(saisie);
  const erreur = (champ: ChampFacultatif) => {
    const cle = finis.includes(champ) ? erreurs[champ] : undefined;
    return cle && t(cle);
  };

  const ecrire = (valeurs: DetailsCycle): Promise<boolean> => {
    file.current = file.current.then(async () => {
      const nouvelles = Object.entries(valeurs).filter(
        ([champ, valeur]) => (enregistres.current[champ as keyof DetailsCycle] ?? null) !== valeur,
      );
      if (nouvelles.length === 0) return true;
      try {
        await (await ouvrirDonnees()).cycles.completer(cycle.id, Object.fromEntries(nouvelles));
        enregistres.current = { ...enregistres.current, ...Object.fromEntries(nouvelles) };
        setEchec(false);
        return true;
      } catch {
        setEchec(true);
        return false;
      }
    });
    return file.current;
  };
  const tout = { ...details, quad_id: quad ?? null };
  const finir = (champ: ChampFacultatif) => {
    setFinis((avant) => (avant.includes(champ) ? avant : [...avant, champ]));
    void ecrire(tout);
  };

  const refuse = (['duree', 'tension'] as const).find((champ) => erreurs[champ]);
  const ecrireTout = async (): Promise<IssueFacultatives> => {
    if (!(await ecrire(tout))) return 'echec';
    return refuse ? 'refusee' : 'fait';
  };
  const enregistrer = () => {
    setFinis(['duree', 'tension']);
    return ecrireTout();
  };
  const terminer: PoigneeFacultatives['terminer'] = async ({ malgreRefus = false } = {}) => {
    const issue = await (malgreRefus ? ecrireTout() : enregistrer());
    if (refuse && !malgreRefus) {
      onMontrer((positions.current.section ?? 0) + (positions.current[refuse] ?? 0));
      AccessibilityInfo.announceForAccessibility(t(erreurs[refuse]!));
    } else if (issue === 'echec') {
      onMontrer(positions.current.section ?? 0);
      AccessibilityInfo.announceForAccessibility(t('commun.erreur_enregistrement'));
    }
    return issue;
  };
  useImperativeHandle(ref, () => ({ terminer, enregistrer }));
  // Le téléphone peut fermer l'appli en arrière-plan sans prévenir.
  useEffect(() => {
    const ecoute = AppState.addEventListener('change', (etat) => {
      if (etat !== 'active') void ecrire(tout);
    });
    return () => ecoute.remove();
  });

  const ouvrir = (bloc: Bloc) => setOuverts([...ouverts, bloc]);
  const fermer = (bloc: Bloc) => setOuverts(ouverts.filter((ouvert) => ouvert !== bloc));
  const changer = (changement: Partial<SaisieFacultative>) => setSaisie({ ...saisie, ...changement });
  const duree = t('bat.fiche.duree');

  return (
    <View onLayout={({ nativeEvent }) => void (positions.current.section = nativeEvent.layout.y)}>
      <Texte variante="petit" couleur="texte2" accessibilityRole="header">
        {t('bat.fiche.cycle_facultatif', { n: cycle.n })}
      </Texte>
      {echec && <MessageChamp texte={t('commun.erreur_enregistrement')} />}
      {quads.length > 0 && (
        <View>
          <RangFerme
            libelle={t('bat.fiche.quad')}
            valeur={quads.find(({ id }) => id === quad)?.nom}
            onPress={() => (ouverts.includes('quad') ? fermer('quad') : ouvrir('quad'))}
          />
          {ouverts.includes('quad') && (
            <View accessibilityRole="radiogroup" accessibilityLabel={t('bat.fiche.quad')}>
              {[{ id: undefined, nom: t('bat.fiche.quad.aucun') }, ...quads].map(({ id, nom }) => (
                <LigneChoix
                  key={id ?? 'aucun'}
                  filet
                  libelle={nom}
                  choisie={id === quad}
                  onPress={() => {
                    setQuad(id);
                    fermer('quad');
                    void ecrire({ quad_id: id ?? null });
                  }}
                />
              ))}
            </View>
          )}
        </View>
      )}
      <View onLayout={({ nativeEvent }) => void (positions.current.duree = nativeEvent.layout.y)}>
        {ouverts.includes('duree') ? (
          <View style={styles.champ}>
            <Texte>{duree}</Texte>
            <View style={[styles.duo, empile && styles.empile]}>
              {(['minutes', 'secondes'] as const).map((partie) => {
                const libelle = t(`bat.fiche.duree.${partie}`);
                return (
                  <View key={partie} style={!empile && styles.moitie}>
                    <ChampNumerique
                      libelle={libelle}
                      lecture={`${duree}, ${libelle}`}
                      valeur={saisie[partie]}
                      onChangeValeur={(valeur) => changer({ [partie]: valeur })}
                      onFinSaisie={() => finir('duree')}
                      enErreur={erreur('duree') !== undefined}
                      actifAuDepart={partie === 'minutes'}
                    />
                  </View>
                );
              })}
            </View>
            {erreur('duree') !== undefined && <MessageChamp texte={erreur('duree')!} />}
          </View>
        ) : (
          <RangFerme filet={quads.length > 0} libelle={duree} onPress={() => ouvrir('duree')} />
        )}
      </View>
      <View onLayout={({ nativeEvent }) => void (positions.current.tension = nativeEvent.layout.y)}>
        {ouverts.includes('tension') ? (
          <View style={styles.champ}>
            <ChampNumerique
              libelle={t('bat.fiche.tension_repos')}
              unite={t('bat.fiche.tension_repos.unite')}
              valeur={saisie.tension}
              onChangeValeur={(tension) => changer({ tension })}
              onFinSaisie={() => finir('tension')}
              aide={t('bat.fiche.tension_repos.aide')}
              erreur={erreur('tension')}
              actifAuDepart
            />
          </View>
        ) : (
          <RangFerme filet={!ouverts.includes('duree')} libelle={t('bat.fiche.tension_repos')} onPress={() => ouvrir('tension')} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  champ: { paddingVertical: ESPACES.esp3, gap: ESPACES.esp2 },
  duo: { flexDirection: 'row', gap: ESPACES.esp3 },
  empile: { flexDirection: 'column' },
  moitie: { flex: 1 },
});
