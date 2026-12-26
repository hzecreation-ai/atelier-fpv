/** Lignes « état de tes batteries », avant et après l'import (maquettes 031 à 033, §4.3 et §4.4). */
import type { TFunction } from 'i18next';

import type { EtatsCompares, LigneNommee } from '@/sauvegarde/etats';

import { nomSurUneLigne, numeroInsecable } from '../textes';
import { trierNoms } from './noms';

export interface LigneBatterie {
  cle: string;
  texte: string;
  nom: string;
}

/** Nom à afficher : un numéro court ne se coupe pas. */
export function creerNommage(t: TFunction) {
  return (nom: string | null) => (nom === null ? t('sauvegarde.manque.sans_nom') : numeroInsecable(nomSurUneLigne(nom)));
}

const parEtat = ({ gardes }: EtatsCompares) => ({
  gonflees: gardes.filter(({ ici }) => ici === 'gonflee'),
  autres: gardes.filter(({ ici }) => ici !== 'gonflee'),
});

/** Avant l'import, sous le numéro que le pilote connaît sur ce téléphone. */
export function lignesAvant(etats: EtatsCompares, t: TFunction): LigneBatterie[] {
  const { gonflees, autres } = parEtat(etats);
  const nommer = creerNommage(t);
  const lignes = <E extends LigneNommee & { nomIci: string | null }>(liste: readonly E[], ecrire: (e: E, nom: string) => string) =>
    trierNoms(liste.map((e) => ({ ...e, nom: e.nomIci ?? e.nom }))).map((e) => {
      const nom = nommer(e.nom);
      return { cle: e.id, nom, texte: ecrire(e, nom) };
    });
  return [
    ...lignes(gonflees, ({ fichier }, nom) => t('sauvegarde.import.etat_gonflee', { nom, etat: t(`bat.etat.${fichier}`) })),
    ...lignes(autres, ({ ici, fichier }, nom) =>
      t('sauvegarde.import.etat_autre', { nom, ici: t(`bat.etat.${ici}`), etat: t(`bat.etat.${fichier}`) }),
    ),
    ...lignes(etats.illisibles, ({ fichier }, nom) =>
      t('sauvegarde.import.etat_illisible', { nom, etat: t(`bat.etat.${fichier}`) }),
    ),
    ...lignes(etats.gonfleesDuFichier, (_, nom) => t('sauvegarde.import.etat_gonflee_fichier', { nom })),
  ];
}

/** Au bilan, sous le numéro que la batterie a désormais. */
export function lignesApres(etats: EtatsCompares, t: TFunction): { presentes: LigneBatterie[]; disparues: LigneBatterie[] } {
  const { gonflees, autres } = parEtat(etats);
  const nommer = creerNommage(t);
  const lignes = <E extends LigneNommee>(liste: readonly E[], ecrire: (e: E, nom: string) => string) =>
    trierNoms(liste).map((e) => {
      const nom = nommer(e.nom);
      return { cle: e.id, nom, texte: ecrire(e, nom) };
    });
  return {
    presentes: [
      ...lignes(gonflees, ({ fichier }, nom) => t('sauvegarde.apres.etat_gonflee', { nom, etat: t(`bat.etat.${fichier}`) })),
      ...lignes(autres, ({ ici, fichier }, nom) =>
        t('sauvegarde.apres.etat_autre', { nom, avant: t(`bat.etat.${ici}`), etat: t(`bat.etat.${fichier}`) }),
      ),
      ...lignes(etats.illisibles, ({ fichier }, nom) =>
        t('sauvegarde.apres.etat_illisible', { nom, etat: t(`bat.etat.${fichier}`) }),
      ),
      ...lignes(etats.gonfleesDuFichier, (_, nom) => t('sauvegarde.apres.etat_gonflee_fichier', { nom })),
    ],
    disparues: [
      ...lignes(etats.gonfleesDisparues, (_, nom) => t('sauvegarde.apres.batterie_gonflee', { nom })),
      ...lignes(etats.illisiblesDisparues, (_, nom) => t('sauvegarde.apres.batterie_illisible', { nom })),
    ],
  };
}
