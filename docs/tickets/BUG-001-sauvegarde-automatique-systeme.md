# BUG-001 — Les données peuvent partir dans la sauvegarde automatique du téléphone

- Trouvé le 2026-12-25 pendant la revue + QA du ticket 009, par lecture de la configuration (non reproduit sur appareil).
- Gravité : importante, à régler **avant la première version installable**. Sans effet dans Expo Go.
- Statut : ouvert.

## Constat
- **Android** : `app.json` ne fixe pas `android.allowBackup`. Expo le met alors à `true`, et Android peut copier les données de l'appli, base comprise, dans le Google Drive de l'utilisateur.
- **iPhone** : expo-sqlite range la base dans le dossier Documents (`Documents/SQLite`), en principe inclus dans la sauvegarde iCloud. À confirmer.

## Attendu
« Rien ne part du téléphone sans action volontaire (export) » (`docs/besoins.md` §3, principe 5, et D4).

## Pistes
1. Respecter la règle : `"allowBackup": false` dans `app.json`, et exclure la base de la sauvegarde iCloud.
2. Garder la sauvegarde du système (elle protège d'une perte de téléphone) et le dire dans l'appli : cela change un principe produit, donc décision du porteur.

Recommandation : piste 1, conforme aux besoins validés.
