import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import type { Pertes } from '@/sauvegarde/comparaison';
import type { LigneNommee } from '@/sauvegarde/etats';

import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { creerNommage } from './etatsBatteries';
import type { FichierLu } from './fichierChoisi';
import { LignesFiletees } from './LignesFiletees';
import { trierNoms } from './noms';
import { stylesPage } from './Page';
import { TexteNomme } from './TexteNomme';
import { TitreBloc } from './TitreBloc';
import { useDepliage } from './useDepliage';

/** « Ce que tu vas perdre » (maquettes 031 à 033, §4.3), juste au-dessus des boutons. */
export function BlocPertes({ comparaison, brouillon }: Pick<FichierLu, 'comparaison' | 'brouillon'>) {
  const { t } = useTranslation();
  const { situation } = comparaison;
  const saisie = brouillon && <Texte>{t('sauvegarde.perte.brouillon')}</Texte>;
  const titre = t('sauvegarde.perte.titre');
  if (situation === 'base_illisible') {
    return (
      <View style={stylesPage.serre}>
        <TitreBloc avertissement texte={titre} />
        <Texte>{t('sauvegarde.perte.inconnue')}</Texte>
        <LignesFiletees>{saisie}</LignesFiletees>
      </View>
    );
  }
  if (situation !== 'pertes' && !brouillon) {
    return (
      <View style={stylesPage.serre}>
        <TitreBloc texte={titre} />
        <Texte>{t(situation === 'telephone_vide' ? 'sauvegarde.perte.telephone_vide' : 'sauvegarde.perte.rien')}</Texte>
      </View>
    );
  }
  const { etats, pertes } = comparaison;
  const nommer = creerNommage(t);
  const aRisque = (cle: 'batterie_gonflee' | 'batterie_illisible', batteries: LigneNommee[]) =>
    trierNoms(batteries).map(({ id, nom }) => (
      <TexteNomme key={id} nom={nommer(nom)} texte={t(`sauvegarde.perte.${cle}`, { nom: nommer(nom) })} />
    ));
  return (
    <View style={stylesPage.serre}>
      <TitreBloc avertissement texte={titre} />
      <Texte>{t('sauvegarde.perte.aide')}</Texte>
      <LignesFiletees>
        {/* Batteries à risque : une ligne chacune, jamais repliées. */}
        {aRisque('batterie_gonflee', etats.gonfleesDisparues)}
        {aRisque('batterie_illisible', etats.illisiblesDisparues)}
        {SORTES.map((sorte) => pertes[sorte].length > 0 && <Noms key={sorte} sorte={sorte} elements={pertes[sorte]} />)}
        {pertes.cycles > 0 && <Texte>{t('sauvegarde.perte.cycles', { count: pertes.cycles })}</Texte>}
        {saisie}
        {pertes.autres && <Texte>{t('sauvegarde.perte.autres')}</Texte>}
      </LignesFiletees>
    </View>
  );
}

const SORTES = ['batteries', 'quads', 'builds', 'pieces'] as const satisfies readonly (keyof Pertes)[];

/** Tous les noms sur une ligne ; au-delà de dix, « Tout voir ». */
function Noms({ sorte, elements }: { sorte: (typeof SORTES)[number]; elements: LigneNommee[] }) {
  const { t } = useTranslation();
  const nommer = creerNommage(t);
  const { visibles, caches, deplier } = useDepliage(trierNoms(elements));
  const liste = visibles.map(({ nom }) => nommer(nom)).join(', ');
  const noms = caches > 0 ? `${liste} ${t('sauvegarde.manque.autres', { count: caches })}` : liste;
  return (
    <View>
      <Texte>{t(`sauvegarde.perte.${sorte}`, { count: elements.length, noms })}</Texte>
      {caches > 0 && <Lien bouton texte={t('sauvegarde.manque.tout_voir')} onPress={deplier} />}
    </View>
  );
}
