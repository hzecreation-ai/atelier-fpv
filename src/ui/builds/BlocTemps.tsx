import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { StyleVol } from '@/domaine/parametres';
import { ESPACES } from '@/ui/theme';

import { ControleSegmente } from '../composants/ControleSegmente';
import { Texte } from '../composants/Texte';
import { BlocTotal } from './BlocTotal';
import { ListeManques } from './Manques';
import { texteDuree, texteExplication, texteFourchette, type AffichageTemps } from './resultats';

/** Du plus long temps de vol au plus court. */
const STYLES_VOL = ['calme', 'freestyle', 'course'] as const satisfies readonly StyleVol[];

interface Props {
  affichage: AffichageTemps;
  style?: StyleVol;
  onChangeStyle: (style: StyleVol) => void;
}

/** Temps de vol et style de vol. Un temps n'apparaît jamais sans son rappel de sécurité. */
export function BlocTemps({ affichage, style, onChangeStyle }: Props) {
  const { t } = useTranslation();
  const titre = <Texte couleur="texte2">{t('cal.temps.titre')}</Texte>;
  const choixStyle = (
    <ControleSegmente
      choix={STYLES_VOL.map((valeur) => ({ valeur, texte: t(`cal.style_vol.${valeur}`) }))}
      libelle={t('cal.style_vol.a11y')}
      valeur={style}
      onChangeValeur={onChangeStyle}
    />
  );
  switch (affichage.cas) {
    case 'fourchette': {
      const { basse_s, haute_s, manques } = affichage;
      const valeur = texteFourchette(t, affichage);
      const qualite = t(`cal.qualite.${affichage.qualite}`);
      const lecture =
        basse_s === haute_s
          ? `${t('cal.origine.section', { resultat: t('cal.temps.titre'), valeur })}, ${qualite}`
          : t('cal.temps.a11y', { min: texteDuree(t, basse_s), max: texteDuree(t, haute_s), qualite });
      return (
        <View style={styles.bloc}>
          <View accessible accessibilityLabel={lecture}>
            {titre}
            <Texte variante="valeur">{valeur}</Texte>
            <Texte variante="petit" couleur="texte2">
              {qualite}
            </Texte>
          </View>
          <ListeManques titre manques={manques} />
          {choixStyle}
          <Texte variante="petit">{t('cal.temps_vol.securite')}</Texte>
        </View>
      );
    }
    case 'manquant':
      return (
        <BlocTotal titre={t('cal.temps.titre')}>
          {affichage.manques.length > 0 && <Texte variante="petit">{t('cal.temps_vol.manquant')}</Texte>}
          <ListeManques manques={affichage.manques} />
        </BlocTotal>
      );
    case 'texte':
      return (
        <View style={styles.bloc}>
          <View>
            {titre}
            <Texte>{texteExplication(t, affichage.explication)}</Texte>
          </View>
          <ListeManques titre manques={affichage.manques} />
          {/* Les autres textes ne dépendent pas du style : le changer n'y ferait rien. */}
          {affichage.explication.cle === 'cal.temps_vol.style_manquant' && choixStyle}
        </View>
      );
  }
}

const styles = StyleSheet.create({ bloc: { gap: ESPACES.esp3 } });
