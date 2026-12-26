import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { LigneBuildPiece } from '@/donnees/types';

import { Icone } from '../composants/Icone';
import { MessageChamp } from '../composants/MessageChamp';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterUnite, insecable } from '../nombres';
import { MentionOrigine, mentionDe } from '../pieces/MentionOrigine';
import { nombreDe, poidsDivers, type EtatRole } from './roles';

interface Props {
  etat: EtatRole;
  filet: boolean;
  onPress: () => void;
}

/** Un rôle du build : à choisir, choisi, introuvable, ou intégré à une autre pièce. Toute la ligne ouvre le choix. */
export function RangRole({ etat, filet, onPress }: Props) {
  const { t } = useTranslation();
  const { role } = etat;
  const libelle = t(`build.role.${role}`);
  const commun = { filet, onPress };
  const choisir = <Action texte={t('build.choisir')} />;

  switch (etat.etat) {
    case 'vide':
      return (
        <Rang
          {...commun}
          lecture={t('build.choisir.a11y', { role: t(`cal.role.${role}`) })}
          gauche={<Texte>{libelle}</Texte>}
          droite={choisir}
        />
      );
    case 'integre': {
      const integre = t('build.integre', { piece: etat.hote });
      return (
        <Rang
          {...commun}
          lecture={`${libelle}, ${integre}`}
          gauche={
            <>
              <Libelle texte={libelle} />
              <Texte>{integre}</Texte>
            </>
          }
          droite={<Icone nom="check-circle-outline" couleur="vert" />}
        />
      );
    }
    case 'introuvable': {
      const message = t('build.piece.introuvable');
      return (
        <Rang
          {...commun}
          lecture={`${libelle}, ${message}`}
          gauche={
            <View style={styles.introuvable}>
              <Libelle texte={libelle} />
              <MessageChamp avertissement texte={message} />
            </View>
          }
          droite={choisir}
        />
      );
    }
    case 'posee': {
      const { prete, ligne } = etat;
      const { nom, poids_g } = prete.piece;
      const mention = mentionDe(prete);
      const nombre = nombreDe(ligne);
      const fois = nombre > 1 ? `${nombre} × ` : '';
      const lecture = [
        libelle,
        nom,
        ...(mention ? [t(mention.cle)] : []),
        poids_g === undefined ? t('commun.donnee_manquante') : fois + t('cat.poids.a11y', { count: poids_g }),
      ];
      return (
        <Rang
          {...commun}
          lecture={lecture.join(', ')}
          gauche={
            <>
              <Libelle texte={libelle} />
              <Texte fort>{nom}</Texte>
              <MentionOrigine prete={prete} />
            </>
          }
          droite={<Poids poids_g={poids_g} fois={fois} />}
        />
      );
    }
  }
}

/** Un divers déjà ajouté ; un appui le modifie. */
export function RangDivers({ ligne, filet, onPress }: { ligne: LigneBuildPiece } & Omit<Props, 'etat'>) {
  const { t } = useTranslation();
  const libelle = t('build.role.divers');
  const nom = ligne.libelle_divers ?? '';
  const poids_g = poidsDivers(ligne);
  const poids = poids_g === undefined ? t('commun.donnee_manquante') : t('cat.poids.a11y', { count: poids_g });
  return (
    <Rang
      filet={filet}
      onPress={onPress}
      lecture={[libelle, nom, poids].filter((mot) => mot !== '').join(', ')}
      gauche={
        <>
          <Libelle texte={libelle} />
          {nom !== '' && <Texte fort>{nom}</Texte>}
        </>
      }
      droite={<Poids poids_g={poids_g} />}
    />
  );
}

/** Dernier rang de la liste : seul, il dit à quoi servent les divers. */
export function RangAjouterDivers({ premier, filet, onPress }: { premier: boolean } & Omit<Props, 'etat'>) {
  const { t } = useTranslation();
  const ajouter = t('build.divers.ajouter');
  return (
    <Rang
      filet={filet}
      onPress={onPress}
      lecture={premier ? `${ajouter}, ${t('build.divers.aide')}` : ajouter}
      gauche={
        premier ? (
          <>
            <Texte>{t('build.role.divers')}</Texte>
            <Texte variante="petit" couleur="texte2">
              {t('build.divers.aide')}
            </Texte>
          </>
        ) : (
          <Action texte={ajouter} />
        )
      }
      droite={premier ? <Action texte={t('commun.ajouter')} /> : undefined}
    />
  );
}

export const Libelle = ({ texte }: { texte: string }) => (
  <Texte variante="petit" couleur="texte2">
    {texte}
  </Texte>
);

export const Action = ({ texte }: { texte: string }) => (
  <Texte fort couleur="accent">
    {texte}
  </Texte>
);

export function Poids({ poids_g, fois = '' }: { poids_g?: number; fois?: string }) {
  const { t } = useTranslation();
  if (poids_g === undefined) return <Texte couleur="gris">{t('commun.donnee_manquante')}</Texte>;
  return <Texte>{insecable(fois + formaterUnite(poids_g, 'g'))}</Texte>;
}

const styles = StyleSheet.create({ introuvable: { alignSelf: 'stretch' } });
