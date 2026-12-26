import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { ESPACES, LARGEUR_PETIT_ECRAN, POLICE_AGRANDIE } from '@/ui/theme';

import { Bouton } from '../composants/Bouton';
import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { MentionEtat } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';
import { insecable } from '../nombres';
import { Graduation } from './Graduation';
import { DonneeManquante, ListeManques } from './Manques';
import { texteExplication, texteRapport, type Resultats } from './resultats';

interface Props {
  resultats: Resultats;
  onChoisirPieces: () => void;
  onSaisir: () => void;
  onGarder: () => void;
}

/** Rapport poussée/poids, en très grand, ou ce qui manque pour le calculer ; puis la poussée saisie. */
export function BlocRapport({ resultats, onChoisirPieces, onSaisir, onGarder }: Props) {
  const { t } = useTranslation();
  const petitEcran = useWindowDimensions().width < LARGEUR_PETIT_ECRAN;
  const { rapport, poussee, manques, pousseeInconnue, piecesAChoisir, saisieUtile } = resultats;
  const { valeur, etiquette } = rapport;
  if (valeur === undefined || etiquette === undefined) {
    return (
      <View style={styles.bloc}>
        <View>
          <Texte couleur="texte2">{t('cal.rapport.titre')}</Texte>
          <DonneeManquante grand />
        </View>
        <Texte>{texteExplication(t, (pousseeInconnue ? poussee : rapport).explication)}</Texte>
        {/* Le tableau de poussée absent est déjà dans le texte de la poussée inconnue. */}
        <ListeManques
          titre={pousseeInconnue}
          manques={pousseeInconnue ? manques.filter(({ donnee }) => donnee !== 'poussee') : manques}
        />
        {piecesAChoisir && <Bouton texte={t('cal.bouton.choisir_pieces')} onPress={onChoisirPieces} />}
        {saisieUtile && (
          <Bouton
            variante={piecesAChoisir ? 'secondaire' : 'principal'}
            texte={t('cal.poussee.bouton_saisir')}
            onPress={onSaisir}
          />
        )}
        <PousseeSaisie resultats={resultats} onSaisir={onSaisir} onGarder={onGarder} />
      </View>
    );
  }
  const texte = texteRapport(valeur);
  const nom = t(`cal.etiquette.${etiquette}`);
  const qualite = t(`cal.qualite.${rapport.qualite}`);
  const orange = rapport.niveau === 'orange';
  return (
    <View style={styles.bloc}>
      <View accessible accessibilityLabel={t('cal.rapport.a11y', { valeur: texte, etiquette: nom, qualite })}>
        <Texte couleur="texte2">{t('cal.rapport.titre')}</Texte>
        <Texte variante={petitEcran ? 'rapportPetitEcran' : 'rapport'} numberOfLines={1} adjustsFontSizeToFit>
          {`${texte}:1`}
        </Texte>
        <View style={styles.etiquette}>
          {orange && <Icone nom="alert" taille="barre" couleur="orange" />}
          <Texte variante="titreSection" couleur={orange ? 'orange' : 'texte'} style={styles.mot}>
            {nom}
          </Texte>
        </View>
        <Texte variante="petit" couleur="texte2">
          {qualite}
        </Texte>
      </View>
      <ListeManques titre manques={manques} />
      <Graduation rapport={valeur} etiquette={etiquette} />
      <PousseeSaisie resultats={resultats} onSaisir={onSaisir} onGarder={onGarder} />
    </View>
  );
}

/** La valeur du pilote : à vérifier si le build a changé depuis, sinon un simple lien pour la changer. */
export function PousseeSaisie({ resultats, onSaisir, onGarder }: Pick<Props, 'resultats' | 'onSaisir' | 'onGarder'>) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  const { saisie_g, aVerifier } = resultats;
  if (saisie_g === undefined) return null;
  if (!aVerifier) return <Lien bouton texte={t('cal.poussee.lien_changer')} onPress={onSaisir} />;
  return (
    <View style={styles.avis}>
      <MentionEtat etat="controle_orange" />
      <Texte>{t('cal.poussee.saisie_a_verifier')}</Texte>
      <Texte couleur="texte2">{insecable(t('cal.poussee.saisie_rappel', { poussee_g: saisie_g }))}</Texte>
      <View style={[styles.boutons, empile && styles.empiles]}>
        <View style={!empile && styles.moitie}>
          <Bouton variante="secondaire" texte={t('cal.poussee.garder')} onPress={onGarder} />
        </View>
        <View style={!empile && styles.moitie}>
          <Bouton variante="secondaire" texte={t('cal.poussee.changer')} onPress={onSaisir} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: ESPACES.esp4 },
  etiquette: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  mot: { flexShrink: 1 },
  avis: { gap: ESPACES.esp1 },
  boutons: { flexDirection: 'row', gap: ESPACES.esp3, marginTop: ESPACES.esp2 },
  empiles: { flexDirection: 'column' },
  moitie: { flex: 1 },
});
