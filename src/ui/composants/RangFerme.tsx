import { useTranslation } from 'react-i18next';

import { Rang } from './Rang';
import { Texte } from './Texte';

interface Props {
  libelle: string;
  /** Absente : « Ajouter ». */
  valeur?: string;
  filet?: boolean;
  /** Libellé en second plan : la valeur compte plus que lui. */
  discret?: boolean;
  onPress?: () => void;
}

/** Ligne facultative repliée : un appui ouvre son champ sur place. */
export function RangFerme({ libelle, valeur, filet, discret = false, onPress }: Props) {
  const { t } = useTranslation();
  return (
    <Rang
      filet={filet}
      lecture={`${libelle}, ${valeur ?? t('commun.ajouter')}`}
      onPress={onPress}
      gauche={<Texte couleur={discret ? 'texte2' : 'texte'}>{libelle}</Texte>}
      droite={
        valeur === undefined ? (
          <Texte fort couleur="accent">
            {t('commun.ajouter')}
          </Texte>
        ) : (
          <Texte>{valeur}</Texte>
        )
      }
    />
  );
}
