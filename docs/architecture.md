# Architecture — Atelier FPV

État : **validée par le porteur le 2026-12-18**, avec toutes les propositions (voir « Décisions du porteur » ci-dessous).

### Décisions du porteur (2026-12-18)
- A1 : technologie **Expo (React Native) + TypeScript** (ADR 0001).
- A2 : **pas de compte Apple** pour l'instant ; le porteur a déjà un **compte Google Play** (diffusion de test possible par Google Play plus tard). Appareil de test : Samsung Galaxy S25 Ultra (Android).
- A3 : **photos des quads incluses dans la sauvegarde**, en version réduite (≈ 100 Ko).
- A4 : **dépôt GitHub créé par le porteur** avant le ticket 002 (guidé pas à pas).
- A5 : étiquettes poussée/poids : ajouter **« insuffisant » sous 2:1** (orange) et renommer « plus de 8:1 » en **« très nerveux (freestyle musclé / course) »**.
- A6 : facteurs de style de vol **inchangés** (1,2 / 2 / 3), à ajuster avec les temps de vol réels du porteur.
- A7 : ordre du découpage accepté (calculateur, atelier, batteries ; batteries en parallèle dès la coquille).
Base : `docs/besoins.md`, validé le 2026-12-18 (D1 à D16).
Décisions détaillées : `docs/adr/0001` à `docs/adr/0013`. Découpage : `docs/decoupage.md`.

---

## Résumé pour le porteur (en clair)

1. On écrit **une seule appli** qui marche sur Android **et** iPhone, avec un outil très répandu appelé **Expo** (une boîte à outils pour faire des applis téléphone).
2. Pendant toute la construction, tu l'essaies sur **ton propre téléphone** avec l'appli gratuite **Expo Go** : tu scannes un code, l'appli Atelier FPV s'ouvre. Pas besoin de Mac, ni de compte payant pour ça.
3. Toutes tes données restent **dans le téléphone**, dans une petite base de données interne. Elles n'en sortent que si tu le décides. Sur Android, l'outil de Google qui lit les QR codes envoie des mesures techniques à Google, pas tes données d'atelier (059, corrigé le 2026-12-26).
4. La sauvegarde est **un seul fichier** que tu envoies où tu veux (mail à toi-même, Drive…) et que tu peux réimporter.
5. Le **catalogue de pièces** est livré avec l'appli ; chaque pièce indique **d'où vient** son chiffre (fiche du fabricant).
6. Les **calculs** (poids, poussée, temps de vol, compatibilité) sont rangés à part et vérifiés par des tests automatiques, chiffre par chiffre.
7. Chaque batterie a un **QR code** qui ne contient qu'un numéro ; l'appli imprime une **planche A4 en PDF**.
8. Le **rappel de stockage** est une notification du téléphone, programmée à l'avance : elle marche **sans réseau**.
9. L'appli est en **français**, prête pour l'anglais plus tard.
10. Pour l'installer « pour de vrai » (sans Expo Go) ou la publier, il faudra plus tard des comptes (gratuit chez Expo ; payants chez Apple et Google) : **on n'en a pas besoin pour construire le MVP**.

---

## 1. Choix de la technologie

### Options comparées (vérifiées le 2026-12-18)

| Critère | **Expo / React Native** (TypeScript) | **Flutter** (Dart) | **Kotlin / Compose Multiplatform** |
|---|---|---|---|
| Une base de code Android + iPhone | Oui | Oui | Oui (iOS moins mûr) |
| Essai sur iPhone **depuis Windows**, sans Mac ni compte Apple | **Oui, via Expo Go** (tant qu'on n'utilise que les modules inclus) | Non : il faut un Mac ou un service de build + compte Apple dès le premier essai | Non : Mac obligatoire |
| Modules nécessaires (base locale, caméra QR, PDF, notifications locales, partage de fichiers, photos) | Tous officiels Expo, **inclus dans Expo Go** | Disponibles (paquets communautaires de bonne qualité) | Partiels, à assembler |
| Build iPhone sans Mac | Service EAS Build (cloud, offre gratuite limitée) | Services tiers (Codemagic…) | Difficile |
| Tests des calculs sous Windows | Jest, très simple | `flutter test`, très simple | Simple |
| Familiarité des agents développeurs | Très élevée (TypeScript) | Élevée | Moyenne |

Une appli web installable (PWA) a été écartée : sur iPhone, pas de notification locale programmée fiable hors ligne, et un stockage que le système peut vider.

### Recommandation : **Expo (React Native) + TypeScript** — ADR 0001

Raison décisive : le porteur est sous Windows, veut Android **et** iPhone, et doit valider chaque écran sur son téléphone. Expo Go permet ces essais sur les deux systèmes **dès le premier jour, sans Mac ni compte payant**. Flutter serait un bon choix technique, mais rend l'essai sur iPhone coûteux et lent pendant tout le développement.

Corollaire (ADR 0002) : **pendant le MVP, on n'utilise que des modules inclus dans Expo Go** ou du code 100 % TypeScript. Toute exception passe par l'architecte et un ADR.

### Versions retenues (vérifiées le 2026-12-18 sur expo.dev/changelog/sdk-58)

| Outil | Version | Remarque |
|---|---|---|
| Expo SDK | **58** (sorti le 2026-10-15) | Embarque React Native 0.88. L'appli Expo Go des magasins ne prend en charge **que la dernière version** du SDK : à revérifier au ticket 001. |
| Node.js | **24 LTS, version 24.3 ou plus** | Exigence Expo SDK 58 : 22.13+, 24.3+ ou 26+ ; versions impaires refusées. |
| npm | celui fourni avec Node 24 | Gestionnaire de paquets unique (pas de yarn/pnpm). |
| TypeScript | celui fixé par le gabarit Expo 58 | Mode `strict`. |
| Jest | via le préréglage `jest-expo` 58 | Tests unitaires. |
| Expo Go (téléphone) | version compatible SDK 58 | Depuis le Play Store / l'App Store. |

Les numéros exacts (`package.json`, `package-lock.json`) sont figés au ticket 001 avec `npx expo install`, qui choisit les versions compatibles avec le SDK.

---

## 2. Structure en modules

```
app/                      écrans et navigation (expo-router : un fichier = un écran)
src/
  domaine/                AUCUNE dépendance à React Native / Expo (vérifié par le lint)
    modele/               types : Piece, Build, Quad, Batterie, Cycle…
    calcul/               poids, prix, poussée, temps de vol (fonctions pures)
    compatibilite/        les 8 contrôles CAL-5 (fonctions pures)
    parametres.ts         TOUS les seuils et facteurs (section 7 de la fiche)
    batteries/            règles pures : état, cycles, échéance de rappel
  catalogue/
    donnees/*.json        catalogue embarqué (une liste par catégorie)
    schema.ts             validation du format (zod)
    chargeur.ts           chargement + index de recherche (sans accents, sans casse)
  donnees/                stockage local
    sql/                  migrations numérotées 001.ts, 002.ts… (SQL dans une chaîne TypeScript : Metro et Jest le chargent sans configuration)
    base.ts               interface minimale « BaseSql » + adaptateur expo-sqlite
    depots/               lecture/écriture par entité (pieces, builds, quads, batteries…)
  pieces/                 catalogue + pièces du pilote + corrections : listes, recherche, build résolu (ADR 0012)
  quads/                  du build au quad : copie des pièces, puis relecture pour les totaux (pur)
  sauvegarde/             export / import : format, validation, migrations de format (pur)
  qr/                     contenu du code, génération SVG, page HTML A4 (pur) + impression
  rappels/                planification des notifications locales
  i18n/                   fr.json (en.json plus tard), initialisation
  ui/                     thème, composants (gros boutons, champs numériques, alertes)
  fonctions.ts            interrupteurs « fonction visible » (voir découpage)
tests/                    utilitaires de test (base sql.js, jeux de données)
```

Règles :
- `src/domaine`, `src/catalogue/schema.ts`, `src/sauvegarde` (hors accès fichiers) et `src/qr` (hors impression) sont **purs** : testables sous Windows avec Jest, sans téléphone.
- Les écrans n'écrivent jamais de SQL : ils passent par `src/donnees/depots`.
- Les calculs ne lisent jamais la base : on leur passe un build « résolu » (pièces déjà chargées).

---

## 3. Stockage local — ADR 0003

- **SQLite** via `expo-sqlite` (inclus dans Expo Go), mode WAL.
- **Migrations** : fichiers SQL numérotés, appliqués au démarrage ; la version courante est dans `PRAGMA user_version`. On ne modifie jamais une migration déjà livrée.
- **Fiabilité** (« aucune perte si l'appli est fermée brutalement ») : chaque modification de champ est enregistrée immédiatement (léger délai de 300 ms au plus), les opérations sur plusieurs lignes (valider un build, ajout en série, import) sont dans une **transaction**.
- **Préférences du téléphone et brouillons** (ADR 0013) : apparence, filtre du catalogue et saisie en cours d'une pièce sont dans `expo-sqlite/kv-store`, un fichier à part, hors sauvegarde. Un formulaire à bouton « Enregistrer » garde ainsi sa saisie si l'appli est fermée.
- **Identifiants** : UUID (`expo-crypto`), stables à vie, conservés à l'export/import.
- **Dates** : texte ISO 8601 en UTC. **Prix** : entiers en centimes d'euro. **Poids** : grammes (décimal, 0,1 g pour les whoops).
- **Photos** de quad : copiées dans le dossier privé de l'appli, réduites (1 200 px au plus, JPEG qualité 0,6) via `expo-image-manipulator`, puis débarrassées de toute métadonnée (position comprise) par `src/photos/jpeg.ts`. Chemin relatif en base ; un fichier que la base ne note plus est effacé, au plus tard à l'ouverture suivante (`src/photos`).
- Tests : les dépôts parlent à une interface `BaseSql` (exécuter, lire, transaction). En test, elle est branchée sur **sql.js** (SQLite compilé en JavaScript, aucune compilation native sous Windows) ; dans l'appli, sur `expo-sqlite`. Mêmes migrations, même SQL.

---

## 4. Modèle de données

Le **catalogue embarqué** n'est pas dans la base : il est lu depuis les fichiers JSON de l'appli (lecture seule). La base ne contient que les données du pilote.

| Table | Champs principaux | Couvre |
|---|---|---|
| `piece_perso` | id, categorie, nom, marque, poids_g, prix_centimes, caracteristiques (JSON validé par catégorie), source_texte, **id_catalogue_origine** (si c'est une correction : seules les valeurs changées sont remplies), cree_le, modifie_le, archive | CAT-2, CAT-3 |
| `build` | id, nom, notes, style_vol (calme/freestyle/course), poussee_saisie_g (valeur saisie par le pilote si le tableau manque), poussee_saisie_pour (pièces pour lesquelles elle a été saisie), cree_le, modifie_le | CAL-1, CAL-3 |
| `build_piece` | id, build_id, role (chassis, moteur, helice, esc, fc, batterie, camera, vtx, recepteur, divers), ref_type (catalogue/perso), ref_id, quantite, libelle_divers, poids_divers_g | CAL-1 |
| `quad` | id, nom, photo_chemin, build_origine_id, date_construction, poids_pese_g, poids_pese_le (date de la pesée, vide si inconnue), notes, style_vol, cree_le, modifie_le, archive | QUAD-1, QUAD-2 |
| `quad_piece` | id, quad_id, role, ref_type, ref_id, quantite, **instantane** (JSON : copie complète de la pièce au moment de la pose) | QUAD-1, CAL-7 |
| `quad_historique` | id, quad_id, date, role, piece_retiree (instantané), piece_posee (instantané), note | QUAD-3 |
| `batterie` | id, **code** (identifiant court du QR), numero (affiché, ex. « B-012 »), nom, s, capacite_mah, c, chimie (lipo/lihv/li_ion, vide si inconnue), marque, date_achat, prix_centimes, poids_g, etat (bonne/a_surveiller/gonflee/retiree), chargee_depuis (date ou vide), cree_le, modifie_le | BAT-1, BAT-2, BAT-4, BAT-5 |
| `cycle` | id, batterie_id, date, quad_id (facultatif), duree_vol_s (facultatif), tension_repos_mv_par_element (facultatif), annule (0/1) | BAT-3 (et V2) |
| `batterie_quad` | batterie_id, quad_id | QUAD-4 |
| `resistance_interne` | id, batterie_id, date, valeur_totale_mohm, valeurs_par_element_mohm (JSON, facultatif) | BAT-6 |
| `evenement_batterie` | id, batterie_id, date, type (etat, chargee, stockage), valeur | historique BAT-4/BAT-5 |
| `reglage` | cle, valeur | jours de rappel (2 par défaut), dernière sauvegarde, rappel de sauvegarde |

Points de conception :
- **« Ma valeur passe avant celle du catalogue »** (principe 3) : corriger une pièce du catalogue crée une `piece_perso` avec `id_catalogue_origine`, une seule par pièce, qui ne contient **que les valeurs changées**. Elle est appliquée **à la lecture**, donc à tous les builds (portée M2, validée par le porteur le 2026-12-25, D18) ; un build renvoie toujours à l'identifiant du catalogue. L'écran montre la valeur d'origine lue dans le catalogue (ADR 0012).
- **Instantanés dans les quads** : une fiche quad garde la copie exacte des pièces posées, corrections comprises ; ni une mise à jour du catalogue ni une correction ne modifie un quad déjà construit.
- **Cycles** : comptés par `COUNT` des cycles non annulés ; « -1 » marque le dernier cycle comme annulé (rien n'est effacé).
- **Cartes tout-en-un** (ADR 0011) : une pièce physique = une seule ligne, dans son rôle hôte (`fc` ou `vtx`). Les autres rôles assurés sont dans `roles_integres`, dans le JSON `caracteristiques` (et donc dans `instantane`) : aucune table ni migration en plus.
- Suppression : une pièce perso est **archivée** (pas effacée) quand un build ou un quad y renvoie. Un quad est **effacé pour de bon**, avec ses pièces, son historique et ses liens avec les batteries (D28) ; ses cycles restent, avec `quad_id` vide.

### Préparer la V2 sans la construire
- **Heures de vol (VOL-1)** : `cycle` a déjà `quad_id` et `duree_vol_s` ; les heures de vol se déduiront des cycles.
- **Crashs (VOL-2)** : future table `crash` (quad, date, pièces cassées, coût) ; les remplacements utiliseront déjà `quad_historique`.
- **Recalage (VOL-3)** : le calcul du temps de vol accepte déjà un paramètre `facteurCorrection` (1 par défaut) ; la V2 le calculera par quad à partir des durées réelles et l'ajoutera par une migration (`quad.facteur_correction`).
- Rien de tout cela n'est visible dans le MVP.

---

## 5. Moteur de calcul et de compatibilité — ADR 0004

Fonctions **pures** en TypeScript dans `src/domaine`, sans accès à la base ni à l'écran. Chaque résultat est un objet qui dit **la valeur, sa qualité et d'où elle vient**, jamais un simple nombre :

```
Estimation = { valeur?, qualite: "exacte" | "approchee" | "saisie" | "tres_approximative" | "manquante",
               manquants: liste des données manquantes, explication: clé de texte + paramètres }
```

### Fonctions (formules de la section 7 de la fiche)
| Fonction | Formule | Cas particuliers |
|---|---|---|
| `poidsTotal(build)` | somme des poids (moteurs × 4, hélices × 4) + divers ; avec et sans batterie | poids manquant → listé dans `manquants` |
| `prixTotal(build)` | somme des prix connus | prix manquant → `incomplet` |
| `rolesCouverts(build)`, `pieceQuiAssure(build, role)` | rôles assurés par une ligne ou intégrés à une pièce hôte ; pièce du rôle, sinon pièce hôte (ADR 0011) | rôle intégré : ni manquant ni « non compté », poids et prix de la carte comptés une fois ; aussi posé à part : les deux comptent, la pièce posée à part l'emporte ; rôle inconnu : ignoré |
| `pousseeMax(moteur, helice, s)` | 4 × poussée à 100 % du tableau du moteur pour cette hélice et ce nombre d'éléments | combinaison absente → la plus proche dans les limites du PO (même S, mêmes pales, diamètre ≤ 4 %, pas ≤ 15 %) marquée « approchée », au-delà « manquante » ; valeur saisie par le pilote → « saisie » et prioritaire |
| `rapportPousseePoids` | poussée max ÷ poids total, avec étiquette selon les seuils | |
| `courantStationnaire` | interpolation linéaire du courant dans le tableau au point « poids total ÷ 4 » par moteur | poussée insuffisante pour voler → alerte dédiée |
| `tempsVol(build, style)` | capacité utilisable (Ah) ÷ (courant stationnaire × 4 × facteur de style) × 60, × `facteurCorrection` | sans tableau : repli par puissance moyenne par kilo, qualité « très approximative » ; résultat en **fourchette** |
| `vitesseAVide` | KV × tension | |
| `courantMaxTotal` | 4 × courant max moteur | |
| `controlerCompatibilite(build)` | les 8 contrôles CAL-5 | chaque contrôle : `ok`, `alerte` (niveau rouge « bloquant probable » ou orange « à vérifier ») ou `non_verifie` (donnée manquante, jamais « ok ») |

- **Tous les nombres réglables** (marge ESC, capacité utilisable, facteurs de style, seuils d'étiquettes, largeur des fourchettes, puissance par kilo, tableau des repères KV, tension par élément) sont dans **un seul fichier** `src/domaine/parametres.ts`, avec en commentaire leur origine (section 7 de la fiche, H1 à H5). Les valeurs font foi dans `docs/besoins.md` ; le product-owner les ajuste là, le développeur les recopie.
- Le niveau (rouge/orange) de chaque contrôle est aussi un paramètre ; proposition par défaut : hélices, entraxes, S hors plage = rouge ; KV, caméra, décharge batterie = orange ; ESC = rouge sous le courant moteur, orange entre 100 % et 100 % + marge.
- Les messages sont des **clés de traduction** avec paramètres (ex. `compat.helice_trop_grande`, `{max: 5, choisie: 5.1}`), pas du texte en dur.

### Tests
- Un fichier de test par fonction, en **tableaux d'exemples** calculés à la main et écrits dans le test (entrée, résultat attendu, tolérance).
- Chaque formule de la section 7 a au moins : un cas nominal, un cas « donnée manquante », un cas limite (seuil exact).
- Les 8 contrôles ont chacun : ok, alerte, non vérifié.
- Objectif de couverture sur `src/domaine` : **95 % des lignes**, vérifié en CI.

---

## 6. Catalogue embarqué — ADR 0005

- Fichiers JSON dans `src/catalogue/donnees/` (un par catégorie), avec en tête `versionCatalogue` (date, ex. `2026.12.1`).
- Chaque pièce :

```json
{
  "id": "mot-exemple-2207-1950",
  "categorie": "moteur",
  "nom": "…", "marque": "…",
  "classes": ["5po"],
  "poids_g": 32.5,
  "caracteristiques": { "taille": "2207", "kv": 1950, "entraxe_mm": [16, 16], "courant_max_a": 45, "s_min": 4, "s_max": 6,
    "poussee": [ { "helice": { "diametre_po": 5.1, "pas_po": 3.6, "pales": 3 }, "s": 6, "tension_v": 24,
                   "points": [ { "gaz_pct": 50, "poussee_g": 640, "courant_a": 9.8 }, { "gaz_pct": 100, "poussee_g": 1650, "courant_a": 41 } ] } ] },
  "source": { "type": "fabricant", "url": "https://…", "verifie_le": "2026-12-20" }
}
```

(Valeurs ci-dessus purement illustratives, pas des données réelles.)

- **Carte tout-en-un** (ADR 0011) : une pièce `fc` avec `roles_integres` (`esc`, `vtx`, `recepteur`) et, si `esc` est intégré, `courant_continu_a` par moteur ; caméra + VTX : une pièce `vtx` avec `roles_integres: ["camera"]` et `format`. Règles de saisie : `docs/catalogue.md`.
- **Source obligatoire pour chaque pièce** (`fabricant`, `mesure_porteur` ou `boutique`), avec date de vérification. Jamais de données reprises d'eCalc ou d'une base concurrente.
- **Réserves** : `source.reserves`, liste facultative de codes fermés, affichés avec le texte `cat.reserve.<code>` ; `source.remarque` n'est jamais affichée (ADR 0005).
- Un test automatique valide tout le catalogue (schéma, identifiants uniques, source présente, unités plausibles) : une pièce mal saisie fait échouer la CI.
- Recherche : index en mémoire (≈ 500 pièces), texte normalisé sans accents ni majuscules, recherche par morceau de nom ou de marque.
- Les identifiants du catalogue ne changent jamais (les builds y renvoient) ; une pièce retirée reste dans le fichier, marquée `retiree: true`.
- Mise à jour du catalogue = nouvelle version de l'appli (pas de téléchargement en ligne dans le MVP).

---

## 7. Export / import — ADR 0006

- Un seul fichier **JSON** : `atelier-fpv-AAAA-MM-JJ-HHMM.atelierfpv.json`, à l'heure du téléphone.
- Contenu :

```json
{
  "format": "atelier-fpv-sauvegarde",
  "versionFormat": 2,
  "versionAppli": "0.1.0",
  "versionCatalogue": "2026.12.1",
  "exporteLe": "2026-12-18T20:15:00Z",
  "donnees": { "piecesPerso": [], "builds": [], "buildPieces": [], "quads": [], "quadPieces": [], "quadHistorique": [],
               "batteries": [], "cycles": [], "batteriesQuads": [], "resistancesInternes": [], "evenementsBatteries": [], "reglages": [] },
  "photos": { "<id du quad>": "<image JPEG réduite en base64>" },
  "manques": [{ "table": "batteries", "id": "…", "nom": "B-07", "champ": "etat", "effet": "ligne_ecartee" }]
}
```

- `versionFormat` : 2 à partir du ticket 047 ; les fichiers en version 1 sont convertis à la lecture.
- `manques` (obligatoire, vide si tout y est) : ce qui n'a pas pu entrer dans la sauvegarde. `effet` : `champ_vide` ou `ligne_ecartee`.
- Pas d'empreinte du contenu : raisons et condition de réexamen dans l'ADR 0006.
- Taille : 50 millions de caractères au plus. Les données passent d'abord, puis les photos tant qu'elles tiennent ; les autres sont dans `manques`.

- Photos incluses en version réduite (1 200 px au plus, JPEG qualité 0,6, ≈ 200 Ko chacune, estimation à mesurer ; ticket 021) pour que **le fichier soit vraiment complet** (question au porteur, section 13).
- Export : écriture dans le cache, puis **feuille de partage du téléphone** (`expo-sharing`). Deux étapes : préparer le fichier, montrer ce qui y manque, puis partager. Le fichier partagé est gardé une heure, le temps que l'appli choisie finisse de le lire, puis effacé ; après un arrêt brutal, il l'est à la prochaine utilisation (ticket 031a).
- Import : choix du fichier (`expo-document-picker`), puis :
  1. lecture et **tri complets** (zod) **avant** toute écriture ; autre appli ou fichier illisible dans son ensemble → refus avec un message clair, rien n'est touché. Quelques données abîmées → **import partiel** : champ facultatif vidé, sinon ligne écartée avec celles qui en dépendent, rien de deviné (ticket 011) ; copie illisible d'une pièce de quad vidée, la ligne reste et le poids manque (BUG-013) ;
  2. `versionFormat` plus ancien → convertie par des fonctions de migration pures ; plus récent → refus (« mets l'appli à jour ») ;
  3. confirmation : ce qui manque dans le fichier, les nombres des deux côtés, les états de batterie différents, puis ce qui sera perdu, avec les noms (ticket 031) ;
  4. remplacement **dans une seule transaction** ; en cas d'erreur, retour à l'état d'avant. `derniere_sauvegarde` prend la date du fichier, ou est effacée s'il est incomplet ou si un état ou une trace « gonflée » du téléphone est gardé (BUG-020). L'état de chaque batterie est le plus prudent du téléphone et du fichier, relu dans cette transaction (ticket 031b).
- MVP : import = **remplacement complet** (pas de fusion), sauf pour la sécurité : état le plus prudent (031b), trace « gonflée » (BUG-020) et charge d'une gonflée (BUG-042) gardés du téléphone. Les identifiants étant conservés, les QR codes déjà collés restent valables après un changement de téléphone.
- Tests : aller-retour export → import → données identiques ; fichiers abîmés ; ancienne version de format.

---

## 8. QR codes — ADR 0007

- **Contenu du code = identifiant seul** : `AFPV:B:<code>` où `<code>` est l'identifiant court de la batterie (8 caractères, alphabet sans confusion 0/O, 1/I). Le préfixe permet de reconnaître nos codes et de refuser les autres ; le code reste petit (QR version 1–2), lisible à 15 mm.
- Le `code` ne change jamais, même si le pilote renumérote la batterie.
- Génération : bibliothèque JavaScript pure `qrcode` (sortie SVG), sans module natif.
- **Planche A4** : page HTML (grille de codes de 15 mm, numéro lisible sous chaque code, repères de découpe) convertie en PDF par `expo-print` (`printToFileAsync`, page 595 × 842 points = A4), puis partagée ou imprimée. SVG intégré directement dans le HTML (pas de fichier local, non pris en charge sur iPhone). Option « image à partager » : même page.
- **Scan** : `expo-camera` (`CameraView` avec lecture de codes QR), lampe activable, gros cadre de visée. Code reconnu → ouverture directe de la fiche batterie. Code inconnu → message « ce code n'est pas une batterie de ton atelier ».
- Rapidité (< 5 s) : bouton **Scanner** visible dès l'ouverture de l'appli, permission caméra demandée une seule fois.

---

## 9. Notifications locales (rappel de stockage) — ADR 0008

- Module `expo-notifications`, **notifications locales uniquement** (pas de push, pas de serveur ; inclus dans Expo Go — vérifié le 2026-12-18).
- Règle pure (`src/domaine/batteries`) : échéance = `chargee_depuis` + X jours (X = réglage de 1 à 7, 2 par défaut), à la même heure locale. Rappel à 18 h, ou à l'heure de l'échéance si elle tombe entre 18 h et 21 h ; après 21 h, le lendemain à 18 h.
- À chaque changement (batterie marquée chargée / en stockage, réglage modifié, import) et à **chaque ouverture de l'appli** : on **replanifie nos rappels** : ceux devenus inutiles sont annulés, les autres sont remplacés sur place, jamais annulés d'abord (fermer l'appli en plein travail ne fait perdre aucun rappel juste). Une notification par jour, qui regroupe les batteries échues, puis une relance quotidienne tant qu'elles restent chargées. Textes exacts : besoins §6.6.
- **Gonflées encore chargées** (BUG-040) : une seule notification pour toutes, à part, **répétée chaque jour à 18 h par le téléphone**, sans fin, dès le prochain 18 h et sans attendre le délai. Identifiant fixe, remplacé sur place ; annulée quand plus aucune gonflée n'est notée chargée.
- Stockage : au plus **7 jours de rappels, comptés à partir du premier rappel** et non d'aujourd'hui : avec un délai de 7 jours, le dernier peut tomber environ deux semaines après la charge. Avec les gonflées et la sauvegarde, 20 notifications en attente au plus (limite de l'iPhone : 64).
- **Horloge déréglée** : une date de charge illisible ou à plus de 24 h dans le futur n'est pas fiable. La batterie est traitée comme échue : rappel de stockage au prochain créneau de 18 h, puis chaque jour, avec un texte sans durée. La date n'est jamais ramenée à « maintenant » et aucune date passée n'est réécrite ; une action faite maintenant est datée au moins 1 ms après la dernière action de la batterie.
- Limite : si l'heure du téléphone est corrigée sans rouvrir l'appli, les rappels déjà planifiés gardent leur mauvaise date jusqu'à la prochaine ouverture. Après un changement de fuseau, celui des gonflées se corrige seul dès sa deuxième notification (lu dans le code Android, non essayé).
- **Batterie devenue « Gonflée » ou « Retirée »**, ou écartée par un import (ticket 052) : chaque rappel garde les identifiants des batteries qu'il compte. Les anciens rappels de stockage sont corrigés **avant** de lire la base ; si la mise à jour échoue ensuite, ceux qui la comptent encore sont annulés. La liste des écartées reste en mémoire.
- Autorisation ou canal coupé : mêmes rappels planifiés, que le téléphone n'affiche pas ; l'écran dit « Rappels coupés ».
- Permission demandée **au premier marquage « chargée »**, pas au lancement. Android 13+ : permission notifications ; pas besoin d'alarme exacte (un retard de quelques minutes est acceptable).
- Même mécanisme pour le rappel de sauvegarde mensuel (SAV-3, ticket 032) : 30 jours après la dernière sauvegarde notée, vers 18 h, sans relance entre deux ; réglage dans l'écran Sauvegarde. Préfixe, file et canal Android à lui ; 12 rappels planifiés d'avance.
- Texte prudent, sans promesse (risque sécurité batteries de la fiche).

---

## 10. Écrans et navigation

Navigation par onglets (expo-router), gros boutons, contraste fort pour le plein soleil.

| Onglet | Écrans |
|---|---|
| **Batteries** (onglet d'ouverture par défaut, gros bouton « Scanner ») | liste (tri cycles/état/date), fiche batterie (+1 / -1 cycle, état, chargée/stockage, résistance interne), ajout simple/en série, planche QR |
| **Builds** | liste, composition (choix des pièces par rôle), résultats (poids, prix, poussée/poids, temps de vol, alertes, « d'où vient ce chiffre ? »), comparaison, « valider en quad » |
| **Atelier** | liste des quads, fiche quad (pièces, poids calculé/pesé, photo, notes, historique, batteries associées), remplacer une pièce |
| **Plus** | catalogue et « mes pièces », sauvegarde (export, import, rappel mensuel), réglages (jours de rappel), à propos (sources du catalogue, mention « estimations ») |

Le scanner est un écran plein, ouvert depuis le bouton de l'onglet Batteries.

---

## 11. Traductions — ADR 0009

- `i18next` + `react-i18next`, langue du téléphone lue par `expo-localization`.
- Un fichier `src/i18n/fr.json` ; **aucun texte en dur** dans les écrans ni dans les messages du moteur (vérifié en revue).
- Espaces insécables posées au démarrage par `src/i18n/insecables.ts` (BUG-012) : `fr.json` garde des espaces simples.
- Clés hiérarchiques (`bat.fiche.bouton_cycle`), pluriels gérés par i18next (« 1 batterie » / « 4 batteries »).
- Nombres et dates formatés via `Intl` selon la langue (virgule décimale en français).
- Anglais en V2 : ajouter `en.json`, rien d'autre à changer.

---

## 12. Sécurité et vie privée

- Aucune connexion réseau dans le code de l'appli ; aucun module d'analyse, de publicité ou de rapport de plantage en ligne ajouté par nous.
- **Bibliothèques natives, sur Android** (corrigé le 2026-12-26) : ML Kit, embarqué par `expo-camera`, envoie à Google des mesures techniques et un identifiant d'installation. Firebase Messaging, embarqué par `expo-notifications`, ne devrait rien envoyer sans configuration : à contrôler au premier build. Ticket 059.
- **Play Console** : Google y montre les plantages des utilisateurs qui ont accepté ce partage, sans module ajouté par nous. Brouillon de la politique de confidentialité : `docs/politique-confidentialite.md`.
- Données dans le dossier privé de l'appli (inaccessible aux autres applis). Pas de chiffrement supplémentaire : pas de données sensibles (à revoir si on ajoute des données personnelles).
- Permissions demandées au moment du besoin : caméra (scan, photo), notifications, galerie (photo de quad, facultatif).
- Le fichier d'export n'est pas chiffré : l'écran d'export le dit (« ce fichier contient tes données d'atelier »).

---

## 13. Points incertains et questions

| # | Point | Recommandation |
|---|---|---|
| I1 | Expo Go SDK 58 bien disponible sur les deux magasins | Vérifier au ticket 001 ; sinon démarrer en SDK 57 et monter ensuite. |
| I2 | Photos dans le fichier d'export (taille du fichier) | Inclure une version réduite (question au porteur). |
| I3 | SVG dans le PDF sur iPhone et Android | Essai au ticket « planche QR » ; repli : images PNG en base64. |
| I4 | Lisibilité d'un QR de 15 mm imprimé sur imprimante de bureau | Essai réel par le porteur dès le ticket QR ; taille réglable 15/20/25 mm si besoin. |
| I5 | Fiabilité des notifications locales sur certains Android (économie d'énergie agressive) | Rappel replanifié à chaque ouverture ; relance quotidienne. Essai sur le téléphone du porteur. |
| I6 | Disponibilité de tableaux de poussée fabricants pour 3,5 pouces et whoops | Catalogue avec données manquantes signalées ; saisie manuelle toujours possible. |

---

## 14. Stratégie de tests

| Niveau | Outil | Contenu | Où |
|---|---|---|---|
| Unitaires purs | Jest (`jest-expo`) | moteur de calcul, compatibilité, règles batteries, format d'export, contenu QR, planche HTML | Windows et CI |
| Données | Jest + **sql.js** | migrations, dépôts, transactions, aller-retour export/import | Windows et CI |
| Catalogue | Jest | validation de tout le catalogue (schéma, sources, unicité) | Windows et CI |
| Écrans | `@testing-library/react-native` | écrans clés : +1 cycle, alertes affichées, confirmation d'import | Windows et CI |
| Vérification de compilation | `npx expo export` | le paquet de l'appli se construit pour Android et iOS | Windows et CI |
| Sur téléphone | Expo Go | recette manuelle par la QA (scénarios écrits dans le ticket) et validation par le porteur | téléphone du porteur |

Tout changement visible est essayé sur téléphone **avant la PR** ; sinon « Non vérifié sur appareil » est écrit dans le ticket. Des tests de bout en bout automatisés (Maestro) pourront venir après le MVP.

---

## 15. Outillage, commandes et environnement

### Prérequis obligatoires (poste Windows)
- **Node.js 24 LTS, version 24.3 ou plus** (`node -v`), npm fourni avec.
- **Git** pour Windows.
- Sur le téléphone : **Expo Go** (Play Store / App Store), téléphone et PC sur le **même Wi-Fi** (sinon `npx expo start --tunnel`).
- Facultatif : Android Studio (émulateur Android, build Android local).
- PowerShell peut bloquer `npm`/`npx` (« l'exécution de scripts est désactivée ») : utiliser `npm.cmd` / `npx.cmd`, ou l'outil Bash ; ne pas modifier la politique de sécurité de Windows sans l'accord du porteur.

### Commandes (à recopier dans le `CLAUDE.md` du projet après validation)
| But | Commande |
|---|---|
| Installer les dépendances (après clonage) | `npm ci` |
| Ajouter une bibliothèque compatible | `npx expo install <paquet>` |
| Lancer l'appli pour l'essai sur téléphone | `npx expo start` (le porteur scanne le code avec Expo Go) |
| Tests | `npm test` (= `jest`) |
| Tests avec couverture | `npm run test:couverture` |
| Vérification des types | `npm run typecheck` (= `tsc --noEmit`) |
| Lint | `npm run lint` (= `expo lint`) |
| Vérification de cohérence Expo | `npx expo-doctor` |
| Vérifier que l'appli se construit | `npx expo export --platform android --platform ios --output-dir dist-verif` |
| Mettre à jour les licences, **après tout changement de dépendance** | `npm run licences` (exporte avec les cartes, puis écrit `src/licences/licences.json`) |
| Vérifier les licences après un export fait avec `--source-maps external --dump-assetmap` | `npm run licences:verifier` |
| Avant de donner un APK ou un AAB à quelqu'un | `npm run licences:publication` (échoue tant que le relevé Android est absent, retouché ou plus ancien que les paquets natifs) |
| Construire l'APK (ou l'AAB), l'arbre de ses dépendances et leur empreinte, sur le poste de build, après `prebuild` | `npm run android:construire -- --sortie <dossier hors du dépôt> [--format aab]` (voir `docs/premier-build-android.md`, §4) |
| Relever les licences natives Android, **après tout build où une dépendance change** | `npm run licences:android -- --arbre <fichier> --apk <fichier> --travail <dossier>` (écrit `src/licences/licences-android.json` ; voir `docs/premier-build-android.md`, §6) |
| Tout vérifier d'un coup (avant PR) | `npm run verifier` (= typecheck + lint + test + expo-doctor) |

### iPhone (à savoir)
- **Développement** : Expo Go suffit, depuis Windows.
- **Appli installable sans Expo Go** (TestFlight ou App Store) : build dans le cloud par **EAS Build** (compte Expo gratuit, quota mensuel limité) **et** compte **Apple Developer** (99 $ par an). Aucun Mac nécessaire.
- **Android installable** : APK par EAS Build (compte Expo gratuit) ou build local avec Android Studio ; Google Play : 25 $ une fois.

### CI (GitHub Actions, `.github/workflows/ci.yml`)
Sur chaque PR vers `develop` et à chaque push sur `develop`. Machines Ubuntu, Node 24 ; durée visée < 10 min.

| Travail | Contenu | Limite |
|---|---|---|
| Contrôles | `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo export` (Android + iOS, avec les cartes de source), `npm run licences:verifier` | 10 min |
| Tests (parties 1 à 4) | `npm test -- --coverage --shard=N/4`, sans seuil ; chaque partie transmet sa couverture (artefact gardé 1 jour) | 10 min |
| Vérifier | en dernier, toujours lancé : rouge si un travail ci-dessus n'a pas réussi, puis `node scripts/couverture-ci.mjs` réunit la couverture et contrôle les seuils de `jest.config.js` sur l'ensemble | 5 min |

- Avant une fusion : les 6 vérifications sont vertes. « Vérifier » résume les autres.
- Les parties sont formées par Jest d'après le chemin des fichiers, sans tenir compte de leur durée : elles sont inégales. Si la plus longue dépasse 7 min, ajouter une partie : liste `partie` **et** `PARTIES_DE_TESTS` dans `ci.yml` (un écart entre les deux fait échouer la CI).
- Pour voir le détail de la couverture : journal du travail « Vérifier », ou `npm run test:couverture` en local.
- Pas de build signé en CI pour le MVP ; les builds EAS se feront avec l'accord et les comptes du porteur.

### Conventions (à recopier dans le `CLAUDE.md`)
- TypeScript `strict` ; pas de `any` sans commentaire.
- Code, noms de fichiers et de fonctions **en français** quand c'est le vocabulaire métier (`tempsVol`, `batterie`), cohérent avec la fiche.
- Aucun texte affiché en dur : toujours une clé `fr.json`.
- `src/domaine` n'importe ni `react`, ni `react-native`, ni `expo-*` (règle de lint).
- Une nouvelle bibliothèque : seulement via `npx expo install`, compatible Expo Go, et mentionnée dans le ticket.
- Unités dans les noms de champs : `_g`, `_mm`, `_po`, `_a`, `_v`, `_mah`, `_centimes`.

---

## 16. Proposition de `.claude/settings.json` (pour le devops, ne pas créer ici)

Autorise les commandes courantes ; interdit ce qui est visible de l'extérieur ou contraire aux règles Git.

```json
{
  "permissions": {
    "allow": [
      "Bash(node -v)",
      "Bash(npm -v)",
      "Bash(npm ci)",
      "Bash(npm ci *)",
      "Bash(npm test)",
      "Bash(npm test *)",
      "Bash(npm run *)",
      "Bash(npm ls *)",
      "Bash(npx expo install *)",
      "Bash(npx expo lint *)",
      "Bash(npx expo export *)",
      "Bash(npx expo-doctor)",
      "Bash(npx expo-doctor *)",
      "Bash(npx jest *)",
      "Bash(npx tsc *)",
      "Bash(git status *)",
      "Bash(git diff *)",
      "Bash(git log *)",
      "Bash(git show *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(git branch *)",
      "Bash(git switch *)",
      "Bash(git checkout *)",
      "Bash(git merge *)",
      "Bash(git worktree *)",
      "Bash(git fetch *)",
      "Bash(git pull --ff-only *)",
      "Bash(gh pr checks *)",
      "Bash(gh pr view *)",
      "Bash(gh pr list *)"
    ],
    "deny": [
      "Bash(git push *)",
      "Bash(git stash *)",
      "Bash(git rebase *)",
      "Bash(git reset --hard *)",
      "Bash(npm publish *)",
      "Bash(eas submit *)",
      "Bash(npx eas-cli submit *)",
      "Bash(gradle --stop *)"
    ]
  }
}
```

Remarques pour le devops :
- `npx expo start` (serveur qui ne s'arrête pas) **n'est pas** autorisé aux agents en arrière-plan : c'est le chef de projet ou le porteur qui le lance pour les essais.
- `eas build` reste hors liste : il utilise le compte du porteur.
- Adapter la syntaxe si les agents passent par PowerShell (mêmes commandes avec `npm.cmd` / `npx.cmd`).

---

## 17. Risques techniques

| Risque | Effet | Parade |
|---|---|---|
| Expo Go ne prend en charge que le dernier SDK | Une mise à jour d'Expo Go peut empêcher l'essai tant que le projet n'est pas monté de version | Monter de version à chaque nouveau SDK (ticket dédié) ; sinon passer à un « development build » (EAS, compte Expo) |
| Besoin futur d'un module absent d'Expo Go | Fin des essais via Expo Go | ADR obligatoire ; passage au development build |
| Données du catalogue fausses ou incomplètes | Crédibilité | Source et date par pièce, validation automatique, relecture par le porteur |
| Estimations éloignées du réel | Confiance | Fourchettes, qualité affichée, paramètres centralisés, recalage V2 |
| Notifications retardées ou supprimées par certains Android | Rappel de stockage manqué | Replanification à l'ouverture, relance quotidienne, texte prudent |
| Import qui écrase des données | Perte | Validation avant écriture, confirmation, transaction unique ; conseil d'exporter avant |
| QR illisible à 15 mm | Scan lent | Essai réel tôt ; taille réglable |
| Compilation iPhone impossible sous Windows | Pas d'appli installable iPhone sans comptes | EAS Build + compte Apple au moment de la livraison (choix du porteur) |
