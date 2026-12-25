/** Catalogue d'essai : pièces FICTIVES en grand nombre, jamais livrées dans l'appli (ticket 013). */
import { fichierFictif, pieceMinimale } from '@/catalogue/pieces-de-test';
import { CATEGORIES } from '@/catalogue/schema';

const CLASSES = ['5po', '3.5po', '65mm', '75mm'];
const MARQUES = ['Écureuil', 'Faucon', 'Martinet'];

/**
 * 1 500 pièces : 300 moteurs, et 150 dans chacune des 8 autres catégories. Noms « Essai moteur 300 » à
 * « Essai moteur 1 », dans le désordre ; la classe et la marque tournent avec le numéro.
 */
export function fichiersDe1500Pieces() {
  return CATEGORIES.map((categorie) => {
    const nombre = categorie === 'moteur' ? 300 : 150;
    return fichierFictif(
      Array.from({ length: nombre }, (_, i) => {
        const numero = nombre - i;
        return pieceMinimale(categorie, {
          id: `${categorie}-essai-${numero}`,
          nom: `Essai ${categorie} ${numero}`,
          marque: MARQUES[numero % 3],
          classes: [CLASSES[numero % 4]],
        });
      }),
    );
  });
}
