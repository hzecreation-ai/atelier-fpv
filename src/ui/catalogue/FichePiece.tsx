import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { PieceCatalogue, SourcePiece } from '@/catalogue/schema';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterDate, formaterUnite, insecable } from '../nombres';
import { lignesFiche, texteIntegre } from './caracteristiques';
import { LIBELLE_TAILLE } from './taille';

const LIBELLE_POIDS = { moteur: 'cat.poids.moteur', helice: 'cat.poids.helice' } as const;
const TEXTE_SOURCE = {
  fabricant: 'cat.fiche.source_fabricant',
  boutique: 'cat.fiche.source_boutique',
  mesure_porteur: 'cat.fiche.source_mesure',
} as const satisfies Record<SourcePiece['type'], string>;

/** Fiche d'une pièce du catalogue : ce qu'on sait, ce qui manque, et d'où vient le chiffre. */
export function FichePiece({ piece }: { piece: PieceCatalogue }) {
  const { t } = useTranslation();
  const { categorie, source } = piece;
  const integre = texteIntegre(piece, t);
  const poids = formaterUnite(piece.poids_g, 'g');
  const libellePoids = t(categorie in LIBELLE_POIDS ? LIBELLE_POIDS[categorie as 'moteur' | 'helice'] : 'cat.poids.unite');
  const lignes = lignesFiche(piece, t);
  return (
    <>
      <View style={styles.identite}>
        <Texte variante="titre" accessibilityRole="header">
          {piece.nom}
        </Texte>
        <Texte couleur="texte2">
          {[piece.marque, t(`cat.type.${categorie}`), ...piece.classes.map((classe) => insecable(t(LIBELLE_TAILLE[classe])))]
            .filter((mot) => mot !== undefined)
            .join(' · ')}
        </Texte>
        {integre !== undefined && <Texte>{integre}</Texte>}
        {piece.retiree && <Texte style={styles.retiree}>{t('cat.fiche.retiree')}</Texte>}
      </View>

      <View accessible accessibilityLabel={`${libellePoids}, ${t('cat.poids.a11y', { count: piece.poids_g })}`}>
        <Texte variante="titre">{poids}</Texte>
        <Texte variante="petit" couleur="texte2">
          {libellePoids}
        </Texte>
      </View>

      {lignes.length > 0 && (
        <View>
          {lignes.map(({ libelle, valeur }, index) => (
            <Rang
              key={libelle}
              filet={index > 0}
              lecture={`${libelle}, ${valeur ?? t('commun.donnee_manquante')}`}
              gauche={<Texte couleur="texte2">{libelle}</Texte>}
              droite={valeur === undefined ? <DonneeManquante /> : <Valeur texte={valeur} />}
            />
          ))}
          {piece.categorie === 'moteur' && <Poussee connue={piece.caracteristiques.poussee !== undefined} />}
        </View>
      )}

      <View style={styles.source}>
        <Texte variante="titreSection" accessibilityRole="header">
          {t('cat.fiche.source')}
        </Texte>
        <Texte>{t(TEXTE_SOURCE[source.type], { date: formaterDate(source.verifie_le) })}</Texte>
        {source.reserves?.map((code) => (
          <Texte key={code} variante="petit" couleur="texte2">
            {insecable(t(`cat.reserve.${code}`))}
          </Texte>
        ))}
        {source.url !== undefined && <LienSource url={source.url} />}
      </View>
    </>
  );
}

/** Alignée à droite, sauf quand la police agrandie la fait passer sous son libellé. */
function Valeur({ texte }: { texte: string }) {
  const empilee = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return <Texte style={!empilee && styles.valeur}>{texte}</Texte>;
}

function DonneeManquante() {
  const { t } = useTranslation();
  return (
    <View style={styles.manquante}>
      <Icone nom="help-circle-outline" couleur="gris" />
      <Texte fort couleur="gris" style={styles.mot}>
        {t('commun.donnee_manquante')}
      </Texte>
    </View>
  );
}

function Poussee({ connue }: { connue: boolean }) {
  const { t } = useTranslation();
  const libelle = t('cat.fiche.poussee');
  const titre: ReactNode = <Texte couleur="texte2">{libelle}</Texte>;
  if (connue) {
    const valeur = t('cat.fiche.poussee_connue');
    return <Rang filet lecture={`${libelle}, ${valeur}`} gauche={titre} droite={<Valeur texte={valeur} />} />;
  }
  const consequence = t('cat.fiche.poussee_manquante');
  return (
    <Rang
      filet
      lecture={`${libelle}, ${t('commun.donnee_manquante')}. ${consequence}`}
      gauche={
        <View style={styles.poussee}>
          {titre}
          <DonneeManquante />
          <Texte variante="petit" couleur="texte2">
            {consequence}
          </Texte>
        </View>
      }
    />
  );
}

/** Ouvre la page dans le navigateur du téléphone, à l'adresse exacte de la source. */
function LienSource({ url }: { url: string }) {
  const { t } = useTranslation();
  const site = /^https:\/\/(?:www\.)?([^/?#]+)/.exec(url)?.[1] ?? url;
  // Aucun navigateur : rien à dire de plus, la fiche reste ouverte.
  return <Lien texte={t('cat.fiche.source_ouvrir', { site })} onPress={() => void Linking.openURL(url).catch(() => {})} />;
}

const styles = StyleSheet.create({
  identite: { gap: ESPACES.esp1 },
  retiree: { marginTop: ESPACES.esp3 },
  source: { gap: ESPACES.esp2 },
  poussee: { gap: ESPACES.esp1 },
  manquante: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  mot: { flexShrink: 1 },
  valeur: { textAlign: 'right' },
});
