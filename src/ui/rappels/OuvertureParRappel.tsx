import { useRouter, useSegments } from 'expo-router';
import { useEffect, useRef } from 'react';

import { ouvrirDonnees } from '@/donnees/ouverture';
import { estVisible } from '@/fonctions';
import { suivreRappelsTouches, type TypeTouche } from '@/rappels/ouvertures';

import { lienBatterie, lienLot, LISTE_BATTERIES } from '../batteries/navigation';
import { trierParEtat } from '../batteries/tri';

/** Déjà ouvert plus bas : le même écran passe devant, sans doublon dans le retour ni saisie perdue. */
const SANS_DOUBLON = { dangerouslySingular: true };

const SAUVEGARDE = '/plus/sauvegarde';
const estOuvrable = (type: TypeTouche) => estVisible(type === 'sauvegarde' ? 'sauvegarde' : 'batteries');

/** D'après la base, pas d'après le rappel : une batterie a pu être traitée depuis. `null` : la liste. */
async function choisirEcran(type: TypeTouche) {
  if (type === 'sauvegarde') return SAUVEGARDE;
  if (type === 'stockage') return lienLot('stocker');
  const { lignes } = await (await ouvrirDonnees()).batteries.lister();
  const gonflees = lignes.filter(({ etat, chargee_depuis }) => etat === 'gonflee' && chargee_depuis !== null);
  return gonflees.length === 1 ? lienBatterie(gonflees[0].id) : null;
}

/** Ouvre l'écran du rappel touché (maquettes 024 à 028, §6, et 031 à 033, §6.1). À placer une seule fois. */
export function OuvertureParRappel() {
  const router = useRouter();
  const groupe = (useSegments() as string[])[0];
  // Avant le premier écran, une navigation serait remplacée par lui. Le téléphone garde le rappel jusque-là.
  const pret = groupe !== undefined;
  const surOnglets = useRef(false);
  useEffect(() => void (surOnglets.current = groupe === '(onglets)'));
  const derniere = useRef(0);

  useEffect(() => {
    if (!pret || !(estVisible('batteries') || estVisible('sauvegarde'))) return;
    const arreter = suivreRappelsTouches(async (type) => {
      const numero = ++derniere.current;
      // Base illisible : la liste le dit, avec « Réessayer ».
      const ecran = await choisirEcran(type).catch(() => null);
      if (numero !== derniere.current) return;
      if (ecran === null) {
        trierParEtat();
        return router.navigate(LISTE_BATTERIES, SANS_DOUBLON);
      }
      // Dans l'onglet Plus. Elle n'exporte rien : le pilote choisit.
      if (ecran === SAUVEGARDE) return router.navigate(SAUVEGARDE, SANS_DOUBLON);
      // Le retour mène à la liste des batteries. Un autre écran ouvert, une saisie peut-être, reste dessous.
      if (surOnglets.current) router.navigate(LISTE_BATTERIES);
      router.navigate(ecran, SANS_DOUBLON);
    }, estOuvrable);
    return () => {
      derniere.current += 1;
      arreter();
    };
  }, [pret, router]);
  return null;
}
