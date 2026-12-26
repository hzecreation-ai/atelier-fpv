import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { Piece } from '@/domaine/modele/piece';
import { ESPACES, POLICE_AGRANDIE } from '@/ui/theme';

import { DonneeManquante } from '../builds/Manques';
import { lignesFiche, texteIntegre } from '../catalogue/caracteristiques';
import { MessageChamp } from '../composants/MessageChamp';
import { Rang } from '../composants/Rang';
import { Texte } from '../composants/Texte';
import { formaterPrix, formaterUnite } from '../nombres';
import { libellePoids, libellePrix } from '../pieces/libelles';
import { usePieces } from '../pieces/usePieces';
import type { PieceMontee } from './fiche';

/** Valeurs d'une pièce montée, d'après la copie de la fiche. Jamais celles du catalogue. */
export function FicheMontee({ montee }: { montee: PieceMontee }) {
  const { t } = useTranslation();
  const horsCatalogue = useHorsCatalogue(montee);
  const { role, nom, marque, illisible, poids_g, prix_centimes, caracteristiques } = montee;
  const libelle = t(role === 'batterie' ? 'quad.role.batterie' : `build.role.${role}`);
  if (illisible) {
    return (
      <View style={styles.identite}>
        <Texte variante="titre" accessibilityRole="header">
          {libelle}
        </Texte>
        <MessageChamp avertissement texte={t('quad.piece.illisible')} />
      </View>
    );
  }
  const divers = role === 'divers';
  const piece = divers ? undefined : ({ id: montee.id, categorie: role, nom: nom ?? '', caracteristiques } as Piece);
  const integre = piece && texteIntegre(piece, t);
  const lignes = [
    { libelle: divers ? t('build.divers.poids') : t(libellePoids(role)), valeur: poids_g === undefined ? undefined : formaterUnite(poids_g, 'g') },
    {
      libelle: t(divers ? 'perso.champ.prix' : libellePrix(role)),
      valeur: prix_centimes === undefined ? undefined : formaterPrix(prix_centimes),
    },
    ...(piece ? lignesFiche(piece, t) : []),
  ];
  return (
    <>
      <View style={styles.identite}>
        <Texte variante="titre" accessibilityRole="header">
          {nom ?? libelle}
        </Texte>
        <Texte couleur="texte2">{[marque, libelle].filter((mot) => mot !== undefined).join(' · ')}</Texte>
        {integre !== undefined && <Texte>{integre}</Texte>}
        {horsCatalogue && <Texte style={styles.note}>{t('quad.piece.hors_catalogue')}</Texte>}
      </View>
      <View>
        {lignes.map((ligne, index) => (
          <Valeur key={ligne.libelle} {...ligne} filet={index > 0} />
        ))}
      </View>
      {!divers && (
        <View style={styles.aide}>
          {role === 'batterie' && <Texte>{t('quad.piece.poids_batterie')}</Texte>}
          <Texte variante="petit" couleur="texte2">
            {t('quad.piece.valeurs')}
          </Texte>
        </View>
      )}
    </>
  );
}

function Valeur({ libelle, valeur, filet }: { libelle: string; valeur?: string; filet: boolean }) {
  const { t } = useTranslation();
  const empile = useWindowDimensions().fontScale >= POLICE_AGRANDIE;
  return (
    <Rang
      filet={filet}
      lecture={`${libelle}, ${valeur ?? t('commun.donnee_manquante')}`}
      gauche={<Texte couleur="texte2">{libelle}</Texte>}
      droite={valeur === undefined ? <DonneeManquante /> : <Texte style={!empile && styles.valeur}>{valeur}</Texte>}
    />
  );
}

/** Retirée du choix, ou inconnue de cette version. Dans le doute (base illisible), rien n'est dit. */
function useHorsCatalogue({ role, reference }: PieceMontee): boolean {
  const { etat } = usePieces();
  if (role === 'divers' || typeof etat !== 'object' || !etat.pilote) return false;
  const prete = reference && etat.pieces.lire(reference.ref_type, reference.ref_id);
  return !prete || prete.piece.retiree === true;
}

const styles = StyleSheet.create({
  identite: { gap: ESPACES.esp1 },
  note: { marginTop: ESPACES.esp3 },
  aide: { gap: ESPACES.esp2 },
  valeur: { textAlign: 'right' },
});
