import { useState } from 'react';

import { ecrirePrix, ecrireSaisie } from '../nombres';
import { lireMesure, lirePrix } from '../pieces/saisie';
import type { PieceMontee } from './fiche';

/** Symboles, les mêmes dans toutes les langues. */
export const GRAMME = 'g';
export const EURO = '€';

/** Poids et prix d'une pièce de la fiche, tels que tapés. Vide : la donnée devient manquante. */
export function useSaisiePoidsPrix({ poids_g, prix_centimes }: Pick<PieceMontee, 'poids_g' | 'prix_centimes'>) {
  const [depart] = useState({
    poids: poids_g === undefined ? '' : ecrireSaisie(poids_g),
    prix: prix_centimes === undefined ? '' : ecrirePrix(prix_centimes),
  });
  const [poids, setPoids] = useState(depart.poids);
  const [prix, setPrix] = useState(depart.prix);
  const poidsLu = lireMesure(poids, 'perso.poids.invalide');
  const prixLu = lirePrix(prix);
  return {
    poids,
    setPoids,
    prix,
    setPrix,
    poidsChange: poids !== depart.poids,
    prixChange: prix !== depart.prix,
    erreurs: { poids: poidsLu.erreur, prix: prixLu.erreur },
    valeurs: { poids_g: poidsLu.valeur ?? null, prix_centimes: prixLu.valeur ?? null },
  };
}
