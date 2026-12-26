/**
 * Avant chaque fichier de tests. `getByText` et `getByRole` ignorent le signe invisible qui rend insécable un numéro
 * de batterie (BUG-035), comme ils ignorent déjà les espaces insécables : sinon `queryByText('B-07')` ne trouverait
 * jamais rien, et un test « absent de l'écran » réussirait toujours.
 * Chemin interne de la bibliothèque : s'il change, tous les tests échouent avec un message clair.
 */
jest.mock('@testing-library/react-native/dist/matches', () => {
  const reel = jest.requireActual('@testing-library/react-native/dist/matches');
  return {
    ...reel,
    matches: (cherche: unknown, texte: unknown, ...reste: unknown[]) =>
      reel.matches(cherche, typeof texte === 'string' ? texte.replaceAll('\u2060', '') : texte, ...reste),
  };
});
