import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import { ESPACES, FILET, HAUTEURS, MARGE_ECRAN, POLICE_AGRANDIE, RAYONS, stylesParApparence, useStyles } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { ETATS } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';
import { formaterDixieme, formaterGrammes, formaterPrix, insecable, lireNombre } from '../nombres';
import { ChoixStyle, lectureTemps } from './BlocTemps';
import { nombreSansPrix, texteNonComptes } from './BlocTotal';
import { estNonCalcule, styleManque, type Compare, type CompteControles } from './comparaison';
import { DonneeManquante } from './Manques';
import { rolesAChoisir } from './roles';
import { texteAChoisir } from './TexteAChoisir';
import { texteFourchette, texteRapport } from './resultats';

type Paire<T> = readonly [T, T];
const COTES = [0, 1] as const;

/** Deux colonnes égales ; l'une sous l'autre quand la police est agrandie. */
function Duo({ children }: { children: (cote: 0 | 1, empile: boolean) => ReactNode }) {
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return (
    <View style={empile ? styles.pile : styles.duo}>
      {COTES.map((cote) => (
        <View key={cote} style={!empile && styles.colonne}>
          {children(cote, empile)}
        </View>
      ))}
    </View>
  );
}

/** Noms des deux builds ; un appui en change. */
export function NomsCompares({ noms, onChanger }: { noms: Paire<string>; onChanger: (cote: 0 | 1) => void }) {
  const { t } = useTranslation();
  const parApparence = useStyles(STYLES);
  return (
    <View style={parApparence.noms}>
      <Duo>
        {(cote) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('build.comparer.changer.a11y', { nom: noms[cote] })}
            onPress={() => onChanger(cote)}
            style={({ pressed }) => [styles.nom, pressed && parApparence.appui]}
          >
            <Texte fort numberOfLines={3} style={styles.texteNom}>
              {noms[cote]}
            </Texte>
            <Icone nom="chevron-down" couleur="texte2" />
          </Pressable>
        )}
      </Duo>
    </View>
  );
}

interface Props {
  colonnes: Paire<Compare>;
  style?: StyleVol;
  onChangeStyle: (style: StyleVol) => void;
  onVoir: (cote: 0 | 1) => void;
}

/** Une bande par critère : jamais de meilleure valeur, d'écart ni d'ordre. */
export function Bandes({ colonnes, style, onChangeStyle, onVoir }: Props) {
  const { t } = useTranslation();
  const temps = colonnes.map(({ resultats }) => resultats.affichageTemps);
  const avecTemps = temps.some(({ cas }) => cas === 'fourchette');
  const sansStyle = colonnes.some(({ resultats }) => styleManque(resultats));
  return (
    <View>
      <Bande titre={t('cal.rapport.titre')} colonnes={colonnes} premiere>
        {({ resultats: { rapport, aVerifier } }) => {
          const { valeur, etiquette } = rapport;
          if (valeur === undefined || etiquette === undefined) return undefined;
          const texte = texteRapport(valeur);
          const nom = t(`cal.etiquette.${etiquette}`);
          const qualite = t(`cal.qualite.${rapport.qualite}`);
          return {
            valeur: `${texte}:1`,
            details: [nom],
            qualite,
            // Sans icône ni orange : d'un seul côté, la couleur se lirait comme un moins bon résultat.
            reserve: aVerifier ? t('cal.poussee.saisie_a_verifier_court') : undefined,
            lecture: t('cal.rapport.a11y', { valeur: texte, etiquette: nom, qualite }),
          };
        }}
      </Bande>
      <Bande
        titre={t('cal.temps.titre')}
        colonnes={colonnes}
        avant={
          <>
            {sansStyle && <Texte>{t('cal.temps_vol.style_manquant')}</Texte>}
            {/* Sans temps à montrer, changer de style ne ferait rien. */}
            {(avecTemps || sansStyle) && (
              <View style={styles.choix}>
                <ChoixStyle style={style} onChangeStyle={onChangeStyle} />
              </View>
            )}
          </>
        }
        sansColonnes={sansStyle}
        apres={
          avecTemps && (
            <Texte variante="petit" style={styles.phrase}>
              {t('cal.temps_vol.securite')}
            </Texte>
          )
        }
      >
        {({ resultats }) => {
          const { affichageTemps: affichage } = resultats;
          if (affichage.cas === 'fourchette') {
            const qualite = t(`cal.qualite.${affichage.qualite}`);
            return { valeur: texteFourchette(t, affichage), qualite, lecture: lectureTemps(t, affichage) };
          }
          return estNonCalcule(resultats) ? { mot: t('build.comparer.non_calcule') } : undefined;
        }}
      </Bande>
      <Bande titre={t('build.comparer.poids')} colonnes={colonnes}>
        {({ resultats: { poids } }) => {
          const { valeur, qualite } = poids.avecBatterie;
          if (valeur === undefined) return undefined;
          // Le nombre affiché, tel quel : `toFixed` arrondit 402,95 autrement.
          const lu = t('cat.poids.a11y', { count: lireNombre(formaterDixieme(valeur)) ?? valeur });
          return { valeur: formaterGrammes(valeur), qualite: t(`cal.qualite.${qualite}`), reserve: texteNonComptes(t, poids), lu };
        }}
      </Bande>
      <Bande titre={t('cal.prix.titre')} colonnes={colonnes}>
        {({ pret, resultats: { prix } }) =>
          prix.valeur === undefined
            ? undefined
            : {
                valeur: formaterPrix(prix.valeur),
                qualite: prix.incomplet ? insecable(t('cal.prix.sans_prix', { count: nombreSansPrix(prix) })) : undefined,
                // Deux totaux se comparent : celui d'un build à moitié choisi ne doit pas paraître avantageux.
                reserve: rolesAChoisir(pret).length > 0 ? texteAChoisir(pret, t) : undefined,
              }
        }
      </Bande>
      <Bande titre={t('cal.alertes.titre')} colonnes={colonnes}>
        {({ comptes }) => ({ comptes })}
      </Bande>
      <Duo>
        {(cote, empile) => {
          const { nom } = colonnes[cote];
          return (
            <>
              {empile && <Texte variante="petit">{nom}</Texte>}
              <Lien
                bouton
                texte={t('build.comparer.voir')}
                lecture={t('build.comparer.voir.a11y', { nom })}
                onPress={() => onVoir(cote)}
              />
            </>
          );
        }}
      </Duo>
    </View>
  );
}

/** Ce que montre une colonne. */
type Contenu =
  | {
      valeur: string;
      details?: readonly string[];
      qualite?: string;
      /** Sous la qualité : ce que la valeur ne compte pas, ou ce qu'il faut vérifier. Toujours lue. */
      reserve?: string;
      /** Lu d'un bloc après le nom du build, à la place du critère, de la valeur et de la qualité. */
      lecture?: string;
      /** Valeur telle qu'elle se lit : « 697,2 grammes ». */
      lu?: string;
    }
  | { mot: string }
  | { comptes: readonly CompteControles[] };

interface PropsBande {
  titre: string;
  colonnes: Paire<Compare>;
  premiere?: boolean;
  avant?: ReactNode;
  apres?: ReactNode;
  sansColonnes?: boolean;
  /** `undefined` : « Donnée manquante ». */
  children: (colonne: Compare) => Contenu | undefined;
}

function Bande({ titre, colonnes, premiere = false, avant, apres, sansColonnes = false, children }: PropsBande) {
  const parApparence = useStyles(STYLES);
  return (
    <View style={[styles.bande, premiere ? styles.premiere : parApparence.filet]}>
      {/* Chaque colonne lit déjà le critère. */}
      <Texte couleur="texte2" accessible={false} importantForAccessibility="no">
        {titre}
      </Texte>
      {avant}
      {!sansColonnes && (
        <Duo>
          {(cote, empile) => {
            const colonne = colonnes[cote];
            return <Cellule titre={titre} nom={colonne.nom} nomVisible={empile} contenu={children(colonne)} />;
          }}
        </Duo>
      )}
      {apres}
    </View>
  );
}

interface PropsCellule {
  titre: string;
  nom: string;
  nomVisible: boolean;
  contenu?: Contenu;
}

function Cellule({ titre, nom, nomVisible, contenu }: PropsCellule) {
  const { t } = useTranslation();
  const compte = ({ niveau, nombre }: CompteControles) => t(`cal.resume.${niveau}`, { count: nombre });
  let lecture: readonly (string | undefined)[];
  let visible: ReactNode;
  if (contenu === undefined) {
    lecture = [titre, nom, t('commun.donnee_manquante')];
    visible = <DonneeManquante />;
  } else if ('mot' in contenu) {
    lecture = [titre, nom, contenu.mot];
    visible = <Texte fort>{contenu.mot}</Texte>;
  } else if ('comptes' in contenu) {
    lecture = [titre, nom, ...contenu.comptes.map(compte)];
    visible = contenu.comptes.map((c) => <Compte key={c.niveau} niveau={c.niveau} texte={compte(c)} />);
  } else {
    const { valeur, details = [], qualite, reserve, lu } = contenu;
    lecture = [...(contenu.lecture === undefined ? [titre, nom, lu ?? valeur, ...details, qualite] : [nom, contenu.lecture]), reserve];
    visible = (
      <>
        <Texte variante="valeur">{valeur}</Texte>
        {details.map((detail) => (
          <Texte key={detail} variante="petit">
            {detail}
          </Texte>
        ))}
        {qualite !== undefined && (
          <Texte variante="petit" couleur="texte2">
            {qualite}
          </Texte>
        )}
        {reserve !== undefined && <Texte variante="petit">{reserve}</Texte>}
      </>
    );
  }
  return (
    <View accessible accessibilityLabel={lecture.filter((mot) => mot !== undefined).join(', ')} style={styles.cellule}>
      {nomVisible && <Texte variante="petit">{nom}</Texte>}
      <View>{visible}</View>
    </View>
  );
}

function Compte({ niveau, texte }: { niveau: CompteControles['niveau']; texte: string }) {
  const { icone, couleur } = ETATS[`controle_${niveau}`];
  return (
    <View style={styles.compte}>
      <Icone nom={icone} couleur={couleur} />
      <Texte fort couleur={couleur} style={styles.texteNom}>
        {texte}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  duo: { flexDirection: 'row', gap: ESPACES.esp3 },
  pile: { gap: ESPACES.esp5 },
  colonne: { flex: 1 },
  nom: { minHeight: HAUTEURS.zoneTactile, flexDirection: 'row', justifyContent: 'space-between', gap: ESPACES.esp1 },
  texteNom: { flexShrink: 1 },
  bande: { paddingVertical: ESPACES.esp4, gap: ESPACES.esp2 },
  premiere: { paddingTop: 0 },
  choix: { marginBottom: ESPACES.esp1 },
  phrase: { marginTop: ESPACES.esp1 },
  cellule: { gap: ESPACES.esp1 },
  compte: { flexDirection: 'row', gap: ESPACES.esp2 },
});

const STYLES = stylesParApparence(({ couleurs }) =>
  StyleSheet.create({
    // D'un bord à l'autre de l'écran : fixes, les noms cachent ce qui défile dessous.
    noms: {
      marginHorizontal: -MARGE_ECRAN,
      paddingHorizontal: MARGE_ECRAN,
      paddingVertical: ESPACES.esp3,
      backgroundColor: couleurs.fond,
      borderBottomWidth: FILET,
      borderBottomColor: couleurs.trait,
    },
    filet: { borderTopWidth: FILET, borderTopColor: couleurs.trait },
    appui: { backgroundColor: couleurs.surface2, borderRadius: RAYONS.petit },
  }),
);
