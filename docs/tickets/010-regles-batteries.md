# 010 — Règles batteries (pures)

- Taille : S — Écran : non
- US : BAT-2, BAT-3, BAT-4, BAT-5 (partie logique). Dépend de : 001. Parallèle avec 002 à 009.
- Branche : `feature/010-regles-batteries`
- Statut : **en revue**
- Démarré en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

## But

Écrire et tester, sans téléphone, les règles des batteries : contenu et code du QR, comptage des cycles avec annulation, états, échéances du rappel de stockage. Les écrans (024 à 029) et le dépôt de données (009) s'appuieront dessus.

## Critères d'acceptation

1. Types `Batterie`, `Cycle`, `EtatBatterie` avec les noms de champs de l'architecture §4.
2. Contenu `AFPV:B:<code>` : construit, relu, et tout autre contenu refusé sans exception. Code de 8 caractères sans 0/O ni 1/I ; aléa passé en paramètre ; collision avec un code existant gérée.
3. Cycles : seuls les non annulés comptent ; « -1 » annule le dernier sans l'effacer.
4. États : gonflée et retirée absentes des choix par défaut et mises en évidence.
5. Rappels : `chargee_depuis` + X jours (2 par défaut, réglable), une notification par jour, relance quotidienne, 7 jours planifiés au plus ; heure courante en paramètre ; fuseau, changement d'heure et échéance passée traités ; pas de rappel pour une batterie retirée.
6. Textes `bat.*` des besoins §6.6 mot pour mot dans `fr.json`, sous un seul bloc `bat`.
7. Tests en tableaux (nominal, limites, donnée manquante) ; couverture de `src/domaine` ≥ 95 %.
8. `src/domaine` sans React ni Expo ; aucune nouvelle dépendance.

## Réalisation (2026-12-25)

### Fichiers
| Fichier | Contenu |
|---|---|
| `src/domaine/modele/batterie.ts` | types `Batterie`, `Cycle`, `EtatBatterie`, liste `ETATS_BATTERIE` |
| `src/domaine/batteries/code.ts` | `genererCode`, `estCodeBatterie`, alphabet |
| `src/domaine/batteries/cycles.ts` | `compterCycles`, `dernierCycle`, `annulerDernierCycle` |
| `src/domaine/batteries/etats.ts` | `estProposable`, `batteriesProposees`, `badgeEtat` |
| `src/domaine/batteries/rappels.ts` | `planifierRappelsStockage`, `joursAvantRappelValides` |
| `src/domaine/batteries/fuseau.ts` | passage instant / heure locale, injectable pour les tests |
| `src/qr/contenu.ts` | `construireContenuQr`, `lireContenuQr` (dans `src/qr`, comme le prévoit l'architecture §2) |
| `src/domaine/parametres.ts` | section « Batteries » à la fin |
| `src/i18n/fr.json` | bloc `bat` (16 textes) |

Chaque module a son test à côté ; `src/i18n/batteries.test.ts` vérifie les textes.

### Choix faits
- **Une seule notification par jour**, avec toutes les batteries échues. Quand les durées diffèrent, `{jours}` est la plus courte : la phrase reste vraie pour toutes.
- **Heure** : 18 h locale, ou l'heure exacte de l'échéance si elle tombe plus tard ce jour-là (chargée à 20 h 30 → rappel à 20 h 30) : jamais avant X jours complets.
- **Échéance passée** : prochain créneau de 18 h, jamais dans le passé, et pas de notification immédiate à chaque ouverture de l'appli.
- **7 jours** comptés à partir du premier rappel, pas d'aujourd'hui : sinon un délai réglé à plus de 7 jours ne donnerait aucun rappel sans rouvrir l'appli.
- **Jours du calendrier local**, pas 24 h : l'heure ne bouge pas au changement d'heure.
- Délai réglable de 1 à 30 jours ; une valeur hors limites ou absente redonne 2.
- État inconnu : non proposé par défaut. Date `chargee_depuis` illisible : pas de rappel (à refuser à l'import, ticket 011).
- `fr.json` : `bat.etat.gonflee` est à la fois un texte et le début de `bat.etat.gonflee.badge`, impossible en JSON imbriqué. Les sous-clés sont écrites à plat (`"gonflee.badge"`) ; i18next et le typage acceptent les clés exactes du PO.
- `{n}` et `{jours}` deviennent `{{n}}` et `{{jours}}` (syntaxe i18next).

### Comment tester
`npx jest src/domaine/batteries src/qr src/i18n`, puis `npm run verifier` et `npm run test:couverture`.

### Résultats (Windows, Node 24.24.0)
- Types : 0 erreur. Lint : 0 erreur, 0 avertissement.
- Tests : **11 suites, 129 tests, tous verts**.
- Couverture `src/domaine` et `src/qr` : 100 % (lignes et branches).
- Tests des batteries rejoués avec la machine réglée sur UTC, Paris, Los Angeles et Auckland : verts.
- Textes comparés par script au tableau §6.6 : 16 clés, 0 écart.
- **`npm run verifier` finit en échec sur expo-doctor (19/20)** : 5 paquets Expo ont une version corrective plus récente (`expo`, `expo-linking`, `expo-router`, `expo-splash-screen`, `jest-expo`). Sans lien avec ce ticket (`package.json` et `package-lock.json` identiques à `develop`), non corrigé ici.

### Conditions de vérification
Pas d'écran : thème, police et petit écran sans objet. Rien n'utilise le réseau. Non vérifié sur appareil : fuseau du téléphone et envoi réel des notifications, à essayer au ticket 027.

### Points ouverts
Pour le PO :
1. **Batterie gonflée et chargée** : la fiche ne tranche pas ; le rappel est gardé. Mais le texte ne parle que de stockage : faut-il un texte dédié ?
2. **« 1 jours »** : avec un délai de 1 jour, les textes validés donnent « depuis 1 jours ». Fournir une variante au singulier, ou un délai minimal de 2 jours.
3. **Heure du rappel (18 h) et délai maximal (30 jours)** : valeurs [P] choisies ici, à valider.
4. **« +1 cycle » après le vol** : la fiche ne dit pas s'il retire la marque « chargée ». Sans cela, une batterie vidée en vol continue de déclencher des rappels. À trancher avant 026 et 027.
5. **`glossaire.tension_stockage` et `glossaire.batterie_gonflee`** (§6.6) non ajoutés : leur clé est hors du bloc `bat` et aucun ticket ne porte le glossaire. `bat.tension.basse` non ajouté non plus (proposition non validée).

Pour les autres tickets :
- 009 : `nom`, `c`, `marque`, `date_achat`, `prix_centimes`, `poids_g` peuvent être `null` ; `s`, `capacite_mah`, `numero` et `code` sont obligatoires ; `annule` vaut 0 ou 1 comme en base. À aligner avec la migration.
- 024 : pour un ajout en série, ajouter chaque code tiré à `codesExistants` avant le suivant.
- 024 à 028 : placer les nouveaux textes sans réécrire les sous-clés à plat de `bat.etat`.
- `docs/sources.md` (registre) : colonne « Ticket » des lignes BAT-4 et BAT-5 à compléter, non touchée pour éviter un conflit avec les tickets en parallèle.
