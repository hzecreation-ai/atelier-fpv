/**
 * BUG-040 : ce que le rappel quotidien attend d'expo-notifications. Le code natif installé est lu, pas exécuté : à
 * chaque montée de version, un échec ici demande de relire la planification avant de changer ce test.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const RACINE = join(__dirname, '../../node_modules/expo-notifications');
const ANDROID = 'android/src/main';
const NATIF = `${ANDROID}/java/expo/modules/notifications`;
const lire = (chemin: string) => readFileSync(join(RACINE, chemin), 'utf8');
/** Du premier repère au suivant. */
const extrait = (texte: string, debut: string, fin: string) => {
  const depart = texte.indexOf(debut);
  expect(depart).toBeGreaterThan(-1);
  return texte.slice(depart, texte.indexOf(fin, depart + debut.length));
};

it('Android : après chaque envoi, la même demande est replanifiée', () => {
  const planification = lire(`${NATIF}/service/delegates/ExpoSchedulingDelegate.kt`);
  const envoi = extrait(planification, 'fun triggerNotification', 'override fun');
  expect(envoi).toMatch(/NotificationsService\.receive\([\s\S]*NotificationsService\.schedule\(context, notificationRequest\)/);
});

it('Android : la prochaine fois est calculée à l’heure locale du moment, jamais par 24 h ajoutées', () => {
  const quotidien = extrait(lire(`${NATIF}/notifications/triggers/NotificationTriggers.kt`), 'class DailyTrigger', '@Parcelize');
  expect(quotidien).toContain('Calendar.getInstance()');
  expect(quotidien).toContain('nextTriggerDate[Calendar.HOUR_OF_DAY] = hour');
  expect(quotidien).toContain('nextTriggerDate.add(Calendar.DATE, 1)');
});

it('Android : remis en place après un redémarrage et après une mise à jour de l’appli', () => {
  const manifeste = lire(`${ANDROID}/AndroidManifest.xml`);
  for (const action of ['BOOT_COMPLETED', 'MY_PACKAGE_REPLACED']) expect(manifeste).toContain(`android.intent.action.${action}`);
  const planification = lire(`${NATIF}/service/delegates/ExpoSchedulingDelegate.kt`);
  expect(extrait(planification, 'fun setupScheduledNotifications', 'override fun')).toContain('scheduleNotification(it)');
});

it('iPhone : répété par le système, à l’heure locale', () => {
  const quotidien = extrait(lire('ios/ExpoNotifications/Notifications/TriggerRecords.swift'), 'struct DailyTriggerRecord', 'public struct');
  expect(quotidien).toContain('UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: true)');
});
