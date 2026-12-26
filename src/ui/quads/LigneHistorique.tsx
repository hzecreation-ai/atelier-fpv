import { useTranslation } from 'react-i18next';

import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import type { LigneChangement } from './historique';

/** Un changement, lu d'un bloc : date, ce qui a été fait, avant, après. `sousAnnee` : l'année est déjà en titre. */
export function LigneHistorique({ ligne, sousAnnee = false, filet }: { ligne: LigneChangement; sousAnnee?: boolean; filet: boolean }) {
  const { t } = useTranslation();
  const { titre, avant, apres } = ligne;
  const date = ligne.date ?? t('quad.date_inconnue');
  return (
    <Rang
      filet={filet}
      lecture={[date, titre, avant, apres].filter((mot) => mot !== undefined).join(', ')}
      gauche={
        <>
          <Texte variante="petit" couleur="texte2">
            {(sousAnnee && ligne.jour) || date}
          </Texte>
          <Texte fort>{titre}</Texte>
          {avant !== undefined && (
            <Texte variante="petit" couleur="texte2">
              {avant}
            </Texte>
          )}
          {apres !== undefined && <Texte variante="petit">{apres}</Texte>}
        </>
      }
    />
  );
}

export function ChangementsIllisibles({ nombre }: { nombre: number }) {
  const { t } = useTranslation();
  if (nombre === 0) return null;
  return (
    <Texte variante="petit" couleur="texte2">
      {t('quad.historique.illisible', { count: nombre })}
    </Texte>
  );
}
