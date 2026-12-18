# ADR 0001 — Expo (React Native) + TypeScript comme technologie unique

Date : 2026-12-18 — État : proposé (à valider avec l'architecture)

## Contexte
Appli pour Android et iPhone (D8), hors ligne, sans serveur. Le porteur travaille sous Windows, n'est pas développeur et doit valider chaque écran sur son téléphone. Le code est écrit par des agents.

Options étudiées : Expo / React Native (TypeScript), Flutter (Dart), Kotlin/Compose Multiplatform, appli web installable (PWA).

## Décision
Expo SDK 58 (React Native 0.88), TypeScript strict, Node.js 24 LTS (≥ 24.3), npm, navigation expo-router.
Versions vérifiées le 2026-12-18 sur https://expo.dev/changelog/sdk-58.

## Conséquences
- Essais sur Android et iPhone depuis Windows via Expo Go, sans Mac ni compte.
- Modules officiels pour tous les besoins (SQLite, caméra, PDF, notifications locales, partage, photos).
- Build iPhone installable seulement via EAS Build (cloud) + compte Apple Developer, au moment de la livraison.
- Il faut suivre le rythme des versions du SDK (voir ADR 0002).
- Flutter écarté : essai iPhone impossible sans Mac ou service de build payant dès le début. KMP écarté : Mac obligatoire, iOS moins mûr. PWA écartée : notifications locales et stockage non fiables sur iPhone.
