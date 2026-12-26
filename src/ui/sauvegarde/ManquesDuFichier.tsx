import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import type { Manque } from '@/sauvegarde/format';
import type { AnalyseValide } from '@/sauvegarde/import';

import { MentionEtat } from '../composants/MentionEtat';
import { Texte } from '../composants/Texte';
import { ListeManques } from './ListeManques';
import { stylesPage } from './Page';

const estComplet = ({ trouves, dejaNotes }: AnalyseValide) => trouves.length + dejaNotes.length === 0;

/** Avant l'import : manques trouvés à la lecture, puis ceux que l'export avait notés. */
export function ManquesAvant({ analyse }: { analyse: AnalyseValide }) {
  const { t } = useTranslation();
  if (estComplet(analyse)) return null;
  return (
    <View style={stylesPage.serre}>
      <MentionEtat etat="controle_orange" />
      <Listes analyse={analyse} titres={[t('sauvegarde.import.abime'), t('sauvegarde.import.deja_incomplet')]} />
      <Texte>{t('sauvegarde.import.autre_copie')}</Texte>
    </View>
  );
}

/** Au bilan : les deux mêmes listes, sous un seul titre. */
export function ManquesApres({ analyse }: { analyse: AnalyseValide }) {
  const { t } = useTranslation();
  if (estComplet(analyse)) return null;
  return (
    <View style={stylesPage.serre}>
      <MentionEtat etat="controle_orange" />
      <Texte>{t('sauvegarde.apres.manques')}</Texte>
      <Listes analyse={analyse} />
      <Texte variante="petit" couleur="texte2">
        {t('sauvegarde.apres.liste_unique')}
      </Texte>
    </View>
  );
}

function Listes({ analyse: { trouves, dejaNotes, sauvegarde }, titres = [] }: { analyse: AnalyseValide; titres?: string[] }) {
  const gardees = new Set(sauvegarde.donnees.batteries.map(({ id }) => id));
  const liste = (manques: Manque[], titre?: string): ReactNode =>
    manques.length > 0 && (
      <View>
        {titre && <Texte>{titre}</Texte>}
        <ListeManques manques={manques} batteriesGardees={gardees} />
      </View>
    );
  return (
    <>
      {liste(trouves, titres[0])}
      {liste(dejaNotes, titres[1])}
    </>
  );
}
