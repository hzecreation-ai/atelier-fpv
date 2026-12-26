import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { View } from 'react-native';

import { NoteDoublon } from '../builds/NoteDoublon';
import { RangAjouterDivers } from '../builds/RangRole';
import { estIntegrable } from '../builds/roles';
import type { RangPiece } from './fiche';
import { lienChoisirPour, lienDiversQuad, lienMontee } from './navigation';
import { RangMonte } from './RangMonte';

interface Props {
  id: string;
  pieces: readonly RangPiece[];
  /** Retire une pièce sans quitter la fiche. */
  onRetirer: (rang: RangPiece & { etat: 'posee' }) => void;
}

const aDoublon = (rang?: RangPiece) => rang?.etat === 'posee' && rang.role !== 'divers' && estIntegrable(rang.role) && rang.hote !== undefined;

/** Pièces de la fiche, puis « Ajouter un divers », puis la batterie prévue. Chaque ligne s'ouvre. */
export function ListeMontee({ id, pieces, onRetirer }: Props) {
  const router = useRouter();
  const batterie = pieces.findIndex(({ role }) => role === 'batterie');
  const avant = pieces.slice(0, batterie);
  const apres = pieces.slice(batterie);
  const ouvrir = (rang: RangPiece) => {
    if (rang.etat === 'vide' || rang.etat === 'integre') return () => router.navigate(lienChoisirPour(id, rang.role));
    return rang.role && (() => router.navigate(lienMontee(id, rang.cle)));
  };
  const ranger = (rangs: readonly RangPiece[], suite: boolean) =>
    rangs.map((rang, index) => (
      <Fragment key={rang.cle}>
        {/* Pas de filet sous une note : elle sépare déjà. */}
        <RangMonte rang={rang} filet={(suite || index > 0) && !aDoublon(rangs[index - 1])} onPress={ouvrir(rang)} />
        {rang.etat === 'posee' && rang.role !== 'divers' && estIntegrable(rang.role) && rang.hote !== undefined && (
          <NoteDoublon role={rang.role} hote={rang.hote} piece={rang.nom ?? ''} onRetirer={() => onRetirer(rang)} />
        )}
      </Fragment>
    ));
  return (
    <View>
      {ranger(avant, false)}
      <RangAjouterDivers
        premier={!pieces.some(({ role }) => role === 'divers')}
        filet={!aDoublon(avant.at(-1))}
        onPress={() => router.navigate(lienDiversQuad(id))}
      />
      {ranger(apres, true)}
    </View>
  );
}
