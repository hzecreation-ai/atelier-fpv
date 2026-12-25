# 011 — Format de sauvegarde (pur)

- Taille : M — Écran : non
- US : SAV-1, SAV-2 (partie logique). Dépend de : 009.
- Branche : `feature/011-format-sauvegarde`
- Statut : **en revue**
- Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But
Construire le fichier de sauvegarde à partir de la base, et le réimporter sans jamais abîmer les données en place (architecture §7, ADR 0006). L'écran, le partage et l'accès aux fichiers sont le ticket 031.

## Critères d'acceptation
- [x] Le fichier contient les 12 tables ; une table ou une colonne oubliée fait échouer un test.
- [x] Aller-retour : base remplie dans toutes les tables → fichier → base vide → bases identiques, ordre des lignes compris.
- [x] Validation complète avant toute écriture ; chaque refus donne une clé de texte.
- [x] Import = remplacement complet, dans une seule transaction : une erreur au milieu laisse la base intacte.
- [x] Version plus récente refusée, version plus ancienne convertie par des fonctions pures.
- [x] Fichiers hostiles refusés : JSON tronqué, trop gros, trop imbriqué, mauvais type, version inconnue, clés ou identifiants en double, renvois vers une ligne absente, `__proto__`, nombre infini.
- [x] État de batterie inconnu refusé avec un message dédié ; `code` de batterie validé.
- [x] À l'export, toute donnée illisible est signalée, jamais omise en silence.
- [x] La batterie importée est identique à l'originale, marque « chargée » et événements compris.

## Réalisation (2026-12-25)

### Fichiers
- `src/sauvegarde/export.ts` : `exporterSauvegarde(depots, options)` rend `{ nomFichier, contenu, signalements, photosAbsentes }`.
- `src/sauvegarde/import.ts` : `analyserSauvegarde(texte)` (pur, sans la base), puis `importerSauvegarde(depots, sauvegarde, cheminsPhotos)`. La confirmation du pilote se place entre les deux.
- `src/sauvegarde/format.ts` (schémas zod, renvois, unicités), `controle.ts` (contrôles communs à l'export et à l'import), `migrations.ts` (conversions de format, aucune pour l'instant).
- `src/donnees/depots/sauvegarde.ts` : nouveau dépôt, `lireTout` et `remplacerTout`. **Ajout dans `src/donnees`**, avec deux lignes dans `depots/index.ts` ; aucun dépôt existant modifié.
- `src/i18n/fr.json` : bloc `sauvegarde.refus` (6 textes).
- Tests : `tests/sauvegarde/`, `tests/jeux/atelier.ts`.

### Choix
- **Lecture directe des tables, par `rowid`**, sans passer par les listes des autres dépôts : l'ordre d'enregistrement est gardé et rien n'est recalculé à l'import (`chargee_depuis`, `modifie_le`).
- **Données illisibles à l'export** : un champ facultatif abîmé est vidé, sinon la ligne est écartée avec celles qui en dépendent. Chaque cas est dans `signalements`. Une pièce perso aux caractéristiques illisibles garde son nom, son poids et son prix.
- L'export relit son propre fichier et échoue plutôt que d'en rendre un que l'import refuserait.
- **Chemin des photos** : celui du fichier vient de l'autre téléphone (ou d'un fichier piégé), il n'est jamais repris. L'appelant range les photos avant l'import et donne leurs chemins ; une photo oubliée est une erreur.
- Une pièce du catalogue inconnue est acceptée : le fichier peut venir d'un catalogue plus récent.
- Les instantanés des quads ne sont contrôlés que sur leurs champs communs, pour qu'un ancien instantané ne bloque jamais une sauvegarde.
- **Règle pour la suite** : une modification des tables ou de `schemasCaracteristiques` qui refuserait une ancienne sauvegarde demande une nouvelle version de format et sa conversion. `tests/sauvegarde/reference-v1.json` le vérifie, dans la limite des données qu'il contient ; ne jamais le régénérer.

### Remarques de la revue du 009
- M1 : toutes les opérations de l'import sont attendues, dans une seule transaction.
- M2 : `code`, `etat` et `archive` validés avant écriture. M3 : `NaN` et infinis refusés à l'import, vidés ou écartés et signalés à l'export. M7 : ordre conservé.
- M4, M5, M6 : hors de ce ticket.

### Comment tester
`npx jest tests/sauvegarde`, puis `npm run verifier`.

### Résultats (Windows)
- Types et lint : 0 erreur. **32 suites, 739 tests verts**, dont 92 pour ce ticket ; 100 % des lignes de `src/sauvegarde` et du nouveau dépôt.
- `expo-doctor` : 19/20 (versions correctives d'Expo, cause connue, corrigée sur `develop` par le 036), donc `npm run verifier` se termine en erreur.
- 11 contre-épreuves (ordre, transaction, renvois, unicité, `__proto__`, infini, clés en double, code, signalement, chemin de photo, événements), toutes détectées ; code restauré.
- Fichier de 15 Mo (100 photos, 10 000 cycles), sur PC avec sql.js : export 0,24 s, validation 0,08 s, import 0,23 s.

## À la fusion du 035
Essayé le 2026-12-25 dans une copie jetable du 035 (dae330f) avec les fichiers de ce ticket : types sans erreur, 270 tests de `tests/sauvegarde` et `tests/donnees` verts. Aucun ajustement de code attendu.
- Les nouvelles formes de `batteries.lister()`, `batteriesDuQuad()`, `cycles.lister()` et `listerEvenements()` n'ont pas d'effet : l'export ne les utilise pas. Une batterie à l'état inconnu est déjà signalée.
- Relancer `tests/sauvegarde` après la fusion : le test « +1 » puis « -1 » après import n'éprouve vraiment les dépôts qu'avec le 035. Avant, « +1 » ne touche pas à la marque.
- Conflits possibles seulement dans `docs/tests.md`.

## À confirmer par le PO
1. **Textes** `sauvegarde.refus.*` de `fr.json` : proposés ici, aucun n'était fixé. Les deux derniers affichent le nom technique de la table et du champ (« batteries, ligne 2, champ code »).
2. Un fichier avec **une seule** donnée non valable est refusé en entier, y compris pour une photo abîmée : jamais d'import partiel.
3. Export d'une base abîmée : le fichier est produit, et l'écran 031 devra dire ce qui manque. Le fichier lui-même ne note pas qu'il est incomplet ; l'ajouter plus tard demanderait une version 2 du format.
4. Les réglages sont remplacés aussi, dont la date de dernière sauvegarde.
5. Taille maximale : 50 millions de caractères, soit environ 350 quads avec photo. Au-delà, l'export échoue.

## Pour le ticket 031
- Vérifier la taille du fichier (`TAILLE_MAX`) avant de le lire.
- Conseiller d'exporter avant d'importer (architecture, risques) et afficher `signalements` et `photosAbsentes`.
- Le nom du fichier suit la date UTC : entre minuit et 1 h ou 2 h en France, c'est la veille.
- Replanifier les rappels de stockage après un import.

## Non vérifié
- **Non vérifié sur appareil** : `expo-sqlite` réel, durée et mémoire d'un gros fichier sur téléphone ; à essayer avec le 031.
- CI non exécutée. Conditions d'affichage : sans objet.
