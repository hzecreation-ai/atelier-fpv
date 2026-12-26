import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import type { Manque } from '@/sauvegarde/format';
import { resumerManques } from '@/sauvegarde/manques';
import { enDebutDeLigne, nomSurUneLigne, numeroInsecable } from '@/ui/textes';

import { Lien } from '../composants/Lien';
import { Texte } from '../composants/Texte';
import { LignesFiletees } from './LignesFiletees';
import { useDepliage } from './useDepliage';

interface Props {
  manques: readonly Manque[];
  /** Import : batteries présentes dans le fichier trié. Une batterie écartée qui y est encore était en double. */
  batteriesGardees?: ReadonlySet<string>;
}

/** Ce qui n'a pas pu entrer dans la sauvegarde. Au-delà de dix lignes, « Tout voir » déplie sur place. */
export function ListeManques({ manques, batteriesGardees }: Props) {
  const { t } = useTranslation();
  const lignes = resumerManques(manques, batteriesGardees);
  const { visibles, caches, deplier } = useDepliage(lignes);
  return (
    <View>
      <LignesFiletees>
        {visibles.map(({ cle, nom }, position) => (
          <Texte key={position}>
            {enDebutDeLigne(t(cle, { nom: nom === null ? t('sauvegarde.manque.sans_nom') : numeroInsecable(nomSurUneLigne(nom)) }))}
          </Texte>
        ))}
      </LignesFiletees>
      {caches > 0 && (
        <View>
          <Texte couleur="texte2">{t('sauvegarde.manque.autres', { count: caches })}</Texte>
          <Lien bouton texte={t('sauvegarde.manque.tout_voir')} onPress={deplier} />
        </View>
      )}
    </View>
  );
}
