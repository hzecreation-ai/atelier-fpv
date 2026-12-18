# ADR 0002 — Rester compatible Expo Go pendant le MVP

Date : 2026-12-18 — État : proposé

## Contexte
Expo Go permet d'essayer l'appli sur le téléphone du porteur sans build ni compte, mais n'accepte que les modules qu'il contient, et seulement la dernière version du SDK.

## Décision
Pendant le MVP, seuls sont autorisés : les modules inclus dans Expo Go et les bibliothèques 100 % JavaScript/TypeScript.
Liste de départ : expo-router, expo-sqlite, expo-camera, expo-print, expo-sharing, expo-document-picker, expo-file-system, expo-notifications (local uniquement), expo-localization, expo-crypto, expo-image-picker, expo-image-manipulator, react-native-svg ; bibliothèques JS : i18next, react-i18next, zod, qrcode.
Toute bibliothèque s'ajoute avec `npx expo install`. Une exception demande un nouvel ADR.

## Conséquences
- Essais immédiats sur les deux systèmes.
- À chaque nouveau SDK Expo, un ticket de montée de version (sinon Expo Go cesse de lancer le projet).
- Si un besoin futur sort de cette liste, passage à un « development build » (EAS, compte Expo du porteur).
