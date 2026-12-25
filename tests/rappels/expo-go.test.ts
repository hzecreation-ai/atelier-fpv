/**
 * Garde-fou de l'ADR 0002 : dans Expo Go sur Android, charger expo-notifications ne doit rien lever.
 * D'anciennes versions le faisaient ; ce test le revérifie à chaque montée de version d'Expo.
 * Les modules natifs sont simulés : l'essai sur le téléphone reste nécessaire.
 */
jest.mock('expo', () => {
  const expo = jest.requireActual<typeof import('expo')>('expo');
  return { ...expo, isRunningInExpoGo: () => true, Platform: { ...expo.Platform, OS: 'android' } };
});

it('Expo Go sur Android : import sans erreur, seules les fonctions « push » sont refusées', () => {
  const avertissements = jest.spyOn(console, 'warn').mockImplementation(() => {});
  // Chargé ici et non en tête, pour relever ses avertissements.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const notifications = require('expo-notifications') as typeof import('expo-notifications');

  expect(avertissements.mock.calls.flat().join()).toContain('Local notifications remain available');
  expect(typeof notifications.scheduleNotificationAsync).toBe('function');
  expect(() => notifications.addPushTokenListener(() => {})).toThrow(/removed from Expo Go/);
  avertissements.mockRestore();
});
