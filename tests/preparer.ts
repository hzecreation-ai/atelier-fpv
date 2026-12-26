/**
 * Avant chaque fichier de tests. Un texte **affiché** est cherché sans le signe invisible qui rend insécable un numéro
 * de batterie (BUG-035) : sinon `queryByText('B-07')` ne trouverait jamais rien, et un test « absent de l'écran »
 * réussirait toujours. Ce qui est lu, saisi ou suggéré est comparé tel quel : une fuite du signe y fait échouer la recherche.
 * Chemin interne de la bibliothèque : s'il change, tous les tests échouent avec un message clair.
 */
jest.mock('@testing-library/react-native/dist/helpers/text-content', () => {
  const reel = jest.requireActual('@testing-library/react-native/dist/helpers/text-content');
  return { ...reel, getTextContent: (element: unknown) => reel.getTextContent(element).replaceAll('\u2060', '') };
});
