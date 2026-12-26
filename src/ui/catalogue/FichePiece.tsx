import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, useWindowDimensions, View } from 'react-native';

import type { SourcePiece } from '@/catalogue/schema';
import type { PiecePrete } from '@/pieces';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { Icone } from '../composants/Icone';
import { Lien } from '../composants/Lien';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterDate, formaterPrix, formaterUnite, insecable } from '../nombres';
import { libellePoids, libellePrix } from '../pieces/libelles';
import { MentionOrigine } from '../pieces/MentionOrigine';
import { lignesFiche, texteIntegre } from './caracteristiques';
import { LIBELLE_TAILLE } from './taille';

const TEXTE_SOURCE = {
  fabricant: 'cat.fiche.source_fabricant',
  boutique: 'cat.fiche.source_boutique',
  mesure_porteur: 'cat.fiche.source_mesure',
} as const satisfies Record<SourcePiece['type'], string>;

interface Props {
  prete: PiecePrete;
  /** Boutons, à la suite de la source. */
  children?: ReactNode;
}

/** Fiche d'une pièce : ce qu'on sait, ce qui manque, d'où vient le chiffre, et ce que le pilote a changé. */
export function FichePiece({ prete, children }: Props) {
  const { t } = useTranslation();
  const { piece, catalogue, champsCorriges } = prete;
  const { categorie, poids_g, prix_centimes } = piece;
  const integre = texteIntegre(piece, t);
  const manque = t('commun.donnee_manquante');
  const libelle = t(libellePoids(categorie));
  const lignes = lignesFiche(piece, t, champsCorriges);
  const deCatalogue = new Map(catalogue && lignesFiche(catalogue, t, champsCorriges).map((ligne) => [ligne.libelle, ligne.valeur]));
  const origine = (valeur = manque) => t('perso.corriger.origine', { valeur });
  const poidsOrigine =
    catalogue && champsCorriges.includes('poids_g') ? origine(formaterUnite(catalogue.poids_g, 'g')) : undefined;
  return (
    <>
      <View style={styles.identite}>
        <Texte variante="titre" accessibilityRole="header">
          {piece.nom}
        </Texte>
        <Texte couleur="texte2">
          {[
            piece.marque,
            t(`cat.type.${categorie}`),
            ...(catalogue?.classes ?? []).map((classe) => insecable(t(LIBELLE_TAILLE[classe]))),
          ]
            .filter((mot) => mot !== undefined)
            .join(' · ')}
        </Texte>
        {integre !== undefined && <Texte>{integre}</Texte>}
        <MentionOrigine prete={prete} />
        {prete.caracteristiquesRefusees && <Texte style={styles.note}>{t('perso.correction_ignoree')}</Texte>}
        {piece.retiree && <Texte style={styles.note}>{t(catalogue ? 'cat.fiche.retiree' : 'perso.retiree')}</Texte>}
      </View>

      <View
        accessible
        accessibilityLabel={[
          libelle,
          poids_g === undefined ? manque : t('cat.poids.a11y', { count: poids_g }),
          ...(poidsOrigine ? [poidsOrigine] : []),
        ].join(', ')}
      >
        {poids_g === undefined ? <DonneeManquante /> : <Texte variante="titre">{formaterUnite(poids_g, 'g')}</Texte>}
        <Texte variante="petit" couleur="texte2">
          {libelle}
        </Texte>
        {poidsOrigine !== undefined && (
          <Texte variante="petit" couleur="texte2">
            {poidsOrigine}
          </Texte>
        )}
      </View>

      {(lignes.length > 0 || prix_centimes !== undefined) && (
        <View>
          {lignes.map(({ libelle, champs, valeur }, index) => {
            const corrigee = champs.some((champ) => champsCorriges.includes(champ));
            const avant = corrigee ? origine(deCatalogue.get(libelle)) : undefined;
            return (
              <Rang
                key={libelle}
                filet={index > 0}
                lecture={[libelle, valeur ?? manque, ...(avant ? [avant] : [])].join(', ')}
                gauche={<Texte couleur="texte2">{libelle}</Texte>}
                droite={
                  <>
                    {valeur === undefined ? <DonneeManquante /> : <Valeur texte={valeur} />}
                    {avant !== undefined && <Origine texte={avant} />}
                  </>
                }
              />
            );
          })}
          {piece.categorie === 'moteur' && <Poussee connue={piece.caracteristiques.poussee !== undefined} />}
          {prix_centimes !== undefined && (
            <Rang
              filet={lignes.length > 0}
              lecture={`${t(libellePrix(categorie))}, ${formaterPrix(prix_centimes)}`}
              gauche={<Texte couleur="texte2">{t(libellePrix(categorie))}</Texte>}
              droite={<Valeur texte={formaterPrix(prix_centimes)} />}
            />
          )}
        </View>
      )}

      <View style={styles.source}>
        <Texte variante="titreSection" accessibilityRole="header">
          {t('cat.fiche.source')}
        </Texte>
        {catalogue ? <SourceCatalogue source={catalogue.source} /> : <Texte>{t('cat.fiche.source_perso')}</Texte>}
      </View>
      {children}
    </>
  );
}

function SourceCatalogue({ source }: { source: SourcePiece }) {
  const { t } = useTranslation();
  return (
    <>
      <Texte>{t(TEXTE_SOURCE[source.type], { date: formaterDate(source.verifie_le) })}</Texte>
      {source.reserves?.map((code) => (
        <Texte key={code} variante="petit" couleur="texte2">
          {insecable(t(`cat.reserve.${code}`))}
        </Texte>
      ))}
      {source.url !== undefined && <LienSource url={source.url} />}
    </>
  );
}

/** Valeur du catalogue, sous celle du pilote. */
function Origine({ texte }: { texte: string }) {
  const empilee = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return (
    <Texte variante="petit" couleur="texte2" style={!empilee && styles.valeur}>
      {texte}
    </Texte>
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
  note: { marginTop: ESPACES.esp3 },
  source: { gap: ESPACES.esp2 },
  poussee: { gap: ESPACES.esp1 },
  manquante: { flexDirection: 'row', alignItems: 'center', gap: ESPACES.esp2 },
  mot: { flexShrink: 1 },
  valeur: { textAlign: 'right' },
});
