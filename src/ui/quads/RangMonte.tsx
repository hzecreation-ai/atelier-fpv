import { useTranslation } from 'react-i18next';

import { Libelle, Poids } from '../builds/RangRole';
import { Icone } from '../composants/Icone';
import { MessageChamp } from '../composants/MessageChamp';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import type { RangPiece } from './fiche';

/** Une pièce de la fiche, lue d'un bloc. Toucher une pièce arrive avec le 022. */
export function RangMonte({ rang, filet }: { rang: RangPiece; filet: boolean }) {
  const { t } = useTranslation();
  const { role } = rang;
  const libelle = role && t(role === 'batterie' ? 'quad.role.batterie' : `build.role.${role}`);
  const titre = libelle !== undefined && <Libelle texte={libelle} />;
  const lire = (...suite: (string | undefined)[]) => [libelle, ...suite].filter((mot) => mot !== undefined).join(', ');

  switch (rang.etat) {
    case 'posee': {
      const { nom, poids_g, nombre } = rang;
      const fois = nombre > 1 ? `${nombre} × ` : '';
      return (
        <Rang
          filet={filet}
          lecture={lire(nom, poids_g === undefined ? t('commun.donnee_manquante') : fois + t('cat.poids.a11y', { count: poids_g }))}
          gauche={
            <>
              {titre}
              {nom !== undefined && <Texte fort>{nom}</Texte>}
            </>
          }
          droite={<Poids poids_g={poids_g} fois={fois} />}
        />
      );
    }
    case 'integre': {
      const integre = t('build.integre', { piece: rang.hote });
      return (
        <Rang
          filet={filet}
          lecture={lire(integre)}
          gauche={
            <>
              {titre}
              <Texte>{integre}</Texte>
            </>
          }
          droite={<Icone nom="check-circle-outline" couleur="vert" />}
        />
      );
    }
    case 'vide':
      return (
        <Rang
          filet={filet}
          lecture={lire(t('quad.role.vide'))}
          gauche={
            <>
              {titre}
              <Texte couleur="texte2">{t('quad.role.vide')}</Texte>
            </>
          }
        />
      );
    case 'illisible':
      return (
        <Rang
          filet={filet}
          lecture={lire(t('quad.piece.illisible'))}
          gauche={
            <>
              {titre}
              <MessageChamp avertissement texte={t('quad.piece.illisible')} />
            </>
          }
        />
      );
  }
}
