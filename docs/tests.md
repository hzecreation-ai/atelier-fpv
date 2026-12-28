# Tests — Atelier FPV

## Stratégie
Voir `docs/architecture.md` §14 : tests unitaires purs (Jest, `jest-expo`) pour le moteur, tests de données avec sql.js, validation du catalogue, tests d'écran avec `@testing-library/react-native`, construction par `npx expo export`, recette sur téléphone (Expo Go, Samsung S25 Ultra).

Règles de la passe « revue + QA » :
- Chaque garde-fou important a une **contre-épreuve** : casser le code, constater l'échec du test, annuler (`git diff` vide).
- Test instable : le rejouer seul plusieurs fois, puis sur `develop`, avant d'accuser le ticket.
- Bug hors périmètre : fiche `docs/tickets/BUG-NNN-titre.md` et test reproducteur désactivé portant `BUG-NNN`.

## Commandes
| But | Commande |
|---|---|
| Installer | `npm ci` |
| Tout vérifier | `npm run verifier` (types + lint + tests + expo-doctor ; demande le réseau pour expo-doctor) |
| Tests seuls | `npm test` ; un fichier : `npx jest chemin/du/test` |
| Couverture | `npm run test:couverture` (seuil 95 % des lignes sur `src/domaine`). En CI, les tests passent en 4 parties et le même seuil est contrôlé sur leur couverture réunie : `docs/architecture.md` §15 |
| Versions conformes au SDK | `npx expo install --check` |
| Construction | `npx expo export --platform android --platform ios --output-dir dist-verif`, puis supprimer `dist-verif` |
| Licences | même export avec `--source-maps external --dump-assetmap`, puis `npm run licences:verifier` |

Emplacement des tests : à côté du code dans `src/`, ou dans `tests/` ; jamais dans `app/` (chaque fichier y devient un écran).

## Cas de test par fonctionnalité

### Socle (ticket 001)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/parametres.test.ts` | valeurs initiales de `parametres.ts` (capacité utilisable 80 %, facteurs de style A6) |
| `src/fonctions.test.ts` | fonctions visibles en développement, cachées en version diffusée tant que leur ticket « rendre visible » n'est pas fusionné |
| `src/i18n/langue.test.ts` | choix de la langue du téléphone, repli sur le français |
| `src/i18n/insecables.test.ts` | BUG-012 : espaces insécables devant les signes et les unités ; valeurs insérées, heures et adresses inchangées ; nombres au-delà de mille sans espace double |
| `src/i18n/insecables-revue.test.ts` | revue du BUG-012 : clés et emplacements de chaque texte intacts, valeur piégée rendue telle quelle, noms de builds enregistrés sans insécable |
| `tests/outillage/regle-domaine-pur.test.ts` | règle de lint : `src/domaine` refuse React, React Native, Expo ; ne s'applique pas ailleurs |
| `tests/outillage/sauvegarde-systeme.test.ts` | BUG-001 : sauvegarde automatique d'Android coupée dans la configuration et le manifeste calculés par Expo ; autorisations inutiles retirées, icône des rappels |
| `tests/outillage/chemins-apk.test.ts` | BUG-038 : le contrôle d'un APK trouve chemins du poste et nom de session, sans les afficher ; réglage du compilateur ajouté au prebuild |
| `tests/outillage/premier-build-revue.test.ts` | revue du premier build Android : autorisations utiles jamais retirées, aucun droit aux notifications d'un serveur, icône des rappels blanche sur fond transparent, clés, APK et AAB ignorés par Git |
| (typage) `src/i18n/i18next.d.ts` | une clé absente de `fr.json` est refusée par `npm run typecheck` |

### Coquille de l'appli (ticket 012)
`tests/ui/lancer-appli.tsx` lance la vraie appli (dossier `app/`) et simule une version diffusée.

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/appli.test.tsx` | onglets et leur ordre, onglets cachés d'une version diffusée, états vides ; choix du thème (défaut, valeur inconnue, stockage en panne, relance sans l'autre thème) ; démonstration : 41 à 42, saisie gardée, absente d'une version diffusée, même par un lien direct |
| `tests/ui/composants.test.tsx` | hauteurs minimales, bouton désactivé et sa raison, coche, segments, champ numérique, icône **et** mot de chaque état, police agrandie (dont BUG-027 : écart avant le chevron), petit écran |
| `tests/ui/contrastes.test.ts` | contrastes WCAG calculés d'après les jetons, seuils du ticket, tableau §3.2 de `identite.md` |
| `tests/ui/apparence-sauvegarde.test.ts` | choix du thème absent de la sauvegarde, inchangé par un import |
| `src/ui/nombres.test.ts` | virgule et point acceptés, saisies refusées, format français |
| `tests/outillage/regles-interface.test.ts` | `app` et `src/ui` : ni couleur, ni taille, ni texte en dur hors du thème, pas de capitales par style ; chaque détection a son cas fautif |
| `tests/i18n/textes-coquille.test.ts` | textes mot pour mot ceux de la fiche 012 et de `identite.md` §8 |

Les textes affichés ont des espaces insécables, `fr.json` non (BUG-012). Pour comparer mot pour mot `i18n.t(…)` ou un `accessibilityLabel`, passer par `enEspacesSimples` (`tests/jeux/textes.ts`) ; `getByText` et `getByRole` acceptent les deux.

Un numéro de batterie affiché contient un signe invisible, U+2060 (BUG-035). `tests/preparer.ts` le retire du texte affiché, donc de `getByText`, et `enEspacesSimples` aussi : chercher « B-07 » normalement. Il ne le retire pas de ce qui est lu ou saisi : un `getByLabelText('B-07')` qui échoue peut montrer une vraie fuite. L'audit signale ce signe dans un texte lu, une saisie ou un texte à copier.

Un test de charge ou de rappel fixe son heure de départ (`jest.setSystemTime`, après `prechargerAppli`) : après 21 h, un rappel attend un jour de plus et les durées attendues changent.

Sous Jest, l'écran simulé a une police × 2 : pour tester la taille normale, régler `Dimensions.set`.

Panne pendant un rendu : la simuler à **chaque** appel (`mockImplementation`), jamais une seule fois. React refait un rendu qui échoue, et le test réussirait sans protection.

Voir le rendu sans téléphone : dans une copie jetable hors du dépôt, ajouter `react-native-web` (version de `expo/bundledNativeModules.json`) et `@expo/metro-runtime`, mettre `asyncRoutes: false`, remplacer `expo-sqlite/kv-store`, puis `npx expo export --platform web --dev`. Sans `--dev`, on voit la version diffusée ; garder `asyncRoutes: false`, sinon une adresse cachée se comporte autrement que sur le téléphone. La taille de police du téléphone et la réduction du mot des onglets n'y existent pas. Prendre un profil Edge neuf à chaque lancement, sinon les couleurs peuvent être assombries.

Verdict de la revue et de la contre-vérification du 2026-12-25 : **vert**, non vérifié sur appareil (fiche 012). La remarque 6 de la revue est corrigée au 013, son test est normal.

Un fichier qui lance l'appli appelle `prechargerAppli()` : le premier lancement charge tous les modules et a son propre délai (30 s). Chaque test garde 5 s. S'il ouvre d'autres écrans, il donne leurs adresses : `prechargerAppli('/plus/catalogue')`.

Tests longs (BUG-010) :
- Un premier chargement (appli, sql.js, premier rendu) se fait dans un `beforeAll` avec son propre délai. Importer `tests/baseSqlJs.ts` suffit pour sql.js.
- Dans une boucle de milliers de tours, comparer directement et n'appeler `expect` qu'en cas d'écart ; n'appeler que le calcul vérifié.
- Une telle boucle se termine par un compteur vérifié : vide, elle passerait sinon en silence.
- Un délai de plus de 5 s est réservé aux tirages au hasard asynchrones, avec la raison en commentaire. Parcours complets qui l'ont encore : « chaque champ » de `revue-robustesse` et `fiches-catalogue`, dont la durée suit les données.
- Un test **synchrone** ne dépasse jamais le délai de Jest, même en 15 s, mais il ralentit les autres.

### Catalogue, écrans (ticket 013)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/catalogue.test.tsx` | accueil, catégorie et fiche dans la vraie appli : comptes, recherche, filtre gardé, tri, aucun résultat, erreur et « Réessayer », lien de la source, pièce retirée, retours, 1 500 pièces d'essai ; version diffusée : entrée cachée, liens directs ramenés à « Plus » |
| `tests/ui/catalogue-limites.test.tsx` | caractères spéciaux, espaces, texte de 5 000 lettres ; stockage en panne à chaque appel ; retours sans rien derrière ; version diffusée sans aucune fonction ; adresses de source avec paramètres, aucune requête de l'appli |
| `tests/ui/fiches-catalogue.test.tsx` | fiche de **chaque** pièce livrée : ni 0, ni vide, ni « OK », ni nom de champ, ni `source.remarque` ; données absentes et valeurs de chaque catégorie |
| `tests/i18n/textes-catalogue.test.ts` | textes mot pour mot ceux du §5.1 de la maquette ; liste fermée de ceux qui arrivent au 014 et au 015 |
| `tests/ui/apparence-sauvegarde.test.ts` | complété : filtre de taille absent de la sauvegarde, inchangé par un import |

`tests/jeux/catalogue.ts` fabrique les 1 500 pièces d'essai. Aucun de ces tests ne dépend du nombre de pièces livrées.

### « Mes pièces » (ticket 014)
`tests/ui/donnees-appli.ts` met une vraie base sql.js sous un test d'écran (`nouvelleBase()`), et simule sa panne (`mettreEnPanne()`). `ouvrirEcran(adresse)` attend les données de l'écran.

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/mes-pieces.test.tsx` | dans la vraie appli : ajout depuis une recherche, erreurs, carte tout-en-un, double appui, échec d'enregistrement ; liste, pièce abîmée, base illisible ; modifier, retirer, « Annuler » 6 s ; corriger, rétablir, correction à vérifier, builds qui suivent ; abandon et brouillon ; version diffusée |
| `tests/ui/mes-pieces-limites.test.tsx` | revue : chaque pièce livrée rouverte puis enregistrée sans rien corriger ; bornes, prix seul, borne vidée ; appuis répétés ; pannes ; brouillon repris après une mise à jour du catalogue ; enregistrement lent ou en échec ; entraxes multiples, jusqu’au contrôle de la pile. Le `it.failing` est le défaut 6 de la revue, à passer en `it` une fois corrigé |
| `src/ui/pieces/saisie.test.ts` | formulaire sans écran : chaque champ de chaque schéma se saisit, messages, bornes, aller-retour d'une pièce, champ vidé d'une correction, tableau de poussée gardé |
| `tests/pieces/ajout.test.ts` | ajout, modification, retrait, refus sans écriture ; nombre de builds qui utilisent une pièce ; sauvegarde puis restauration |
| `src/catalogue/verification.test.ts` | complété : valeur peu plausible par catégorie, champ et rôles |
| `tests/i18n/textes-catalogue.test.ts` | complété : §5.2 de la maquette |

### Composer un build (ticket 015)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/builds.test.tsx` | dans la vraie appli : liste, build neuf effacé ou gardé, nom, copie, suppression ; choix, remplacement, retrait et « Annuler » dans les 9 rôles ; rôles intégrés et doublons ; divers ; pièces introuvables, retirées ou non lues |
| `tests/ui/builds-limites.test.tsx` | revue : appuis répétés, retours pendant un enregistrement, « Annuler » depuis la liste, échecs, pièce introuvable sous une carte tout-en-un. BUG-015 : fermeture d'un divers, retour pendant « Supprimer » ou « Dupliquer » |
| `tests/ui/builds-annuler-revue.test.tsx` | revue du BUG-015 : build neuf effacé puis remis une seule fois, build supprimé jamais remis, retours et échecs pendant chaque écriture |
| `tests/donnees/builds-composer.test.ts` | copie complète, effacement des seuls builds vides, « Annuler » dans la base |
| `src/ui/builds/roles.test.ts`, `src/ui/builds/dates.test.ts` | état de chaque rôle ; dates de la liste et noms provisoires |
| `tests/i18n/textes-builds.test.ts` | textes du §5.3 de la maquette |

### Base de données locale (ticket 009)
Outil : `tests/baseSqlJs.ts` (base sql.js en mémoire, `creerDepotsDeTest()` avec identifiants et heure prévisibles).

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/donnees/base.test.ts` | transactions (retour arrière au milieu, transactions imbriquées), écritures concurrentes, opération après la fin, transaction bloquée annulée après 10 s d'inactivité, long import non coupé, écriture tardive ou en cours au moment de l’annulation |
| `tests/donnees/migrations.test.ts` | base vide → toutes les tables, colonnes conformes à `src/donnees/tables.ts`, migration rejouée sans effet, échec au milieu, base plus récente refusée ; base de version 1 remplie, passée en version 2 sans perte |
| `tests/donnees/depots.test.ts` | chaque dépôt, contraintes, archivage ou suppression, « +1 / -1 », opérations multi-lignes annulées en entier, valeurs hostiles (SQL dans les champs), JSON abîmé écarté et signalé |
| `tests/donnees/quads-changements.test.ts` | pièces d'un quad (049) : annuler chaque geste à l'identique, refus s'il n'est plus le dernier, panne à chaque écriture ; pièce illisible remplacée ou retirée, puis sauvegardée ; « Corriger ici » et ses refus ; pesée à vérifier, y compris heure du téléphone reculée |
| `tests/donnees/quads-revue.test.ts` | revue du 049 : 30 suites de gestes au hasard sur trois quads, heure déréglée, comparées à un modèle écrit à part ; panne à chaque écriture des autres gestes ; totaux après « Corriger ici » |
| `tests/donnees/ouverture.test.ts` | adaptateur expo-sqlite avec un **faux** module natif (branché sur sql.js) : réglages, ouverture unique, nouvel essai après échec |
| `tests/donnees/contraintes.test.ts` | chaque contrainte des migrations 001 et 002 (CHECK, clés étrangères, unicité, types), index des clés étrangères ; toute nouvelle contrainte y ajoute un cas |
| `tests/donnees/fichier.test.ts` | base sur un vrai fichier en WAL (SQLite de Node, version 24 ou plus) : migration interrompue puis reprise (001 et 002), processus tué pendant une transaction |
| `tests/donnees/migration-002-revue.test.ts` | revue du 047, sur un vrai fichier : base de version 1 avec valeurs limites (valeurs, types, rangs, index et contraintes gardés), panne à chaque commande et après chaque colonne, base déjà à jour ou plus récente, même sauvegarde par mise à jour ou par import |

### Pièces du pilote et corrections (ticket 042)
Catalogue fictif (`pieces-de-test.ts`) et vraie base sql.js : rien ne dépend du nombre de pièces livrées.

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/pieces/correction.test.ts` | fusion pure : valeurs changées seulement, champs liés, champs non corrigeables, caractéristiques refusées, valeur égale au catalogue, borne vidée |
| `tests/pieces/pieces.test.ts` | une seule ligne par correction, effacement, doublons, saisie refusée, panne au milieu ; listes, recherche, pièces retirées ou abîmées ; builds qui suivent, instantané figé, renvoi vers une correction, pièce introuvable jamais « ok » ; aller-retour de sauvegarde |
| `tests/pieces/pieces-revue.test.ts` | revue : valeurs absurdes sur les pièces réelles, pièce introuvable dans chacun des 9 rôles, panne à chaque écriture, dates égales avant et après une sauvegarde |

### Poussée saisie à vérifier (ticket 046)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/pieces/poussee.test.ts` | avis selon le moteur, l'hélice et le S ; empreinte absente ou illisible ; saisir, garder, retirer ; copie, sauvegarde ; calculs inchangés |
| `tests/pieces/poussee-revue.test.ts` | revue : appels simultanés, écriture refusée, mises à jour du catalogue, pièces livrées, sauvegarde v1, poussée seule refusée par les types |

### Du build au quad (ticket 020a)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/quads/quads.test.ts` | copie entière, corrections comprises, puis figée ; mêmes totaux que le build ; carte tout-en-un comptée une fois ; pièce introuvable dans chacun des 9 rôles : liste complète, aucun quad ; copies abîmées ; export puis import |
| `tests/quads/quads-revue.test.ts` | revue : chaque pièce livrée copiée à l'identique ; D18 sur poids, prix, plage et entraxes ; pièce du pilote, pièce retirée, unité vidéo ; 7 façons d'abîmer une copie dans 7 rôles ; sauvegarde puis import d'un quad abîmé : poids et prix jamais complets (BUG-013) |
| `tests/quads/quads-import-abime.test.ts` | revue du BUG-013 : copie abîmée dans 8 rôles, trois aller-retour, perte dite une seule fois ; gestes du 049 sur une copie vide importée ; fichiers de référence v1 et v2 à la copie abîmée |
| `tests/quads/quads-lignes-perdues.test.ts` | pièce de « Mes pièces » perdue : ligne du quad gardée, poids juste ; quantité, référence ou rôle abîmés : ligne écartée et perte dite, limite acceptée (BUG-014) |
| `tests/quads/quads-piece-perdue.test.ts` | revue du BUG-014 : quad dont la pièce de « Mes pièces » n'existe plus ; gestes du 049, aller-retour suivants, comparaison du 031b, ligne du build toujours écartée |

### Format de sauvegarde (ticket 011)
Jeu de données : `tests/jeux/atelier.ts` remplit toutes les tables ; toute nouvelle table ou colonne y est ajoutée.

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/sauvegarde/aller-retour.test.ts` | base → fichier → base vide identique, ordre des lignes, marque « chargée » et événements, remplacement complet, erreur au milieu sans effet, base abîmée : manques notés et relus à l'identique, réglage `derniere_sauvegarde`, nom à l'heure locale, photos au-delà de la limite, toutes les tables et colonnes dans le format |
| `tests/sauvegarde/fichiers-hostiles.test.ts` | refus total : fichiers tronqués, trop gros, étrangers, clés en double, piégés (`__proto__`, imbrication, nombre infini), versions, enveloppe |
| `tests/sauvegarde/fichiers-abimes.test.ts` | import partiel : une donnée abîmée dans chaque table, liens cassés en cascade, état de batterie inconnu, doublons, photos, manques déjà notés ou trouvés, plus rien à garder ; `profil_3d` accepté ou refusé selon la pièce (048) |
| `tests/sauvegarde/doublons-batteries.test.ts` | BUG-004 : batteries en double (identifiant, code, de proche en proche) dans tous les ordres, historique écarté, manques comptés ; identifiants `__proto__`, `constructor`… |
| `tests/sauvegarde/doublons-revue.test.ts` | revue de BUG-004 : 4 000 fichiers de doublons au hasard comparés à une règle écrite à part, codes presque identiques, `__proto__` dans chaque identifiant et chaque renvoi |
| `tests/sauvegarde/reference-v1.json` | sauvegarde figée de version 1, qui doit toujours s'importer : **ne jamais la régénérer** |
| `tests/sauvegarde/reference-v2.json` | sauvegarde figée de version 2 (ticket 047), même règle |
| `tests/jeux/sauvegardeV1.ts` | résultat attendu de l'import d'un fichier v1, écrit sans le code de conversion |
| `tests/sauvegarde/revue-robustesse.test.ts` | tests de la revue : 150 bases au hasard remplies en SQL direct (aller-retour, puis mêmes actions et mêmes rappels des deux côtés), chaque champ de chaque ligne avec 24 valeurs abîmées, 500 fichiers à plusieurs défauts (base relue après chaque import), panne à chaque étape de l'import, fichiers hostiles, valeurs figées de la version 1 (catégories, caractéristiques, rôles, styles, états) : **ne jamais en retirer** ; remarques I1 et M1 de la revue, corrigées par BUG-004 |
| `tests/sauvegarde/etats-prudents.test.ts` | 031b : les 16 cas d'état par identifiant et par code de QR, deux batteries pour une, état illisible, gonflée dans le fichier, gonflée ou illisible disparue, historique, date de sauvegarde effacée, import répété, changement de dernière minute, panne à chaque étape, base illisible ; BUG-041 : Gonflée l'emporte sur Retirée |
| `tests/sauvegarde/historique-gonflee.test.ts` | BUG-020 : après un import, la question « a déjà été notée gonflée » reste posée ; date, ordre et absence de doublon de la trace, charge et cycles inchangés, panne. 024b, m1 : `changerEtat` rend la question sans rien écrire |
| `tests/sauvegarde/comparaison.test.ts` | 031b : pertes nommées, cycles, chaque champ modifié un par un, téléphone vide, aucune perte ou base illisible ; 053 : photo ajoutée, remplacée, identique, retirée ou illisible, avec ou sans autre changement, plusieurs quads, quad absent |
| `tests/sauvegarde/comparaison-revue.test.ts` | revue du 031b : 1 200 imports au hasard comparés à la base avant et après (états, pertes, date), doublons contradictoires, retirée puis « Bonne », panne à chaque étape avec un état gardé ; BUG-041 : tous les états, une ou deux batteries d'ici pour une du fichier, phrases exactes avant et après, second import ; BUG-042 : charge après l'import comparée à une règle écrite à part |
| `tests/sauvegarde/charge-gonflee.test.ts` | BUG-042 : gonflée après l'import (d'ici ou du fichier) et chargée ici, non chargée dans le fichier : marque, historique et rappel gardés dans les quatre états ; « +1 », « -1 », stockage ; événements plus récents, date illisible, batteries en double, réimport, export puis réimport, panne ; autres batteries inchangées |
| `tests/sauvegarde/charge-gonflee-revue.test.ts` | revue du BUG-042 : 300 paires de téléphones au hasard, horloge parfois fausse, comparées à la règle réécrite à part ; aucun cycle inventé, export et réimport stables, anciens cycles annulés, aucune durée absurde |
| `tests/ui/import-rappel-gonflee.test.tsx` | revue du BUG-042 : de l'écran d'import à la notification planifiée, vrais rappels, appli relancée ; sept paires d'états, et une bonne batterie dont le rappel part |
| `tests/sauvegarde/fichiers.test.ts` | ticket 031a, faux téléphone en mémoire : export préparé, partagé une ou plusieurs fois ou abandonné, puis relu et importé, limite en octets, délai avant effacement, pannes, choix annulé ou refusé, restes d'un arrêt brutal, une seule opération à la fois |
| `tests/sauvegarde/fichiers-expo.test.ts` | ticket 031a : adaptateur Expo sur le système de fichiers simulé d'`expo-file-system` ; partage et choix de fichier simulés |
| `tests/sauvegarde/fichiers-revue.test.ts` | revue du 031a, logique et adaptateur ensemble : aller-retour de toutes les tables avec photo et accents, fichiers voisins intacts, limite à l'octet près, disque plein, double appui, délai avec les minuteurs de Jest, copie de l'iPhone |
| `tests/sauvegarde/manques.test.ts` | ticket 031c : une ligne par sorte de perte et par élément, texte choisi et ordre des manques ; copie de pièce abîmée (BUG-013) |
| `tests/i18n/textes-sauvegarde.test.ts` | tickets 031c, 031d et 053 : textes de l'export et de l'import, mot pour mot |
| `tests/ui/sauvegarde.test.tsx` | ticket 031c, faux téléphone : date notée seulement après « Oui », manques avant le partage, double appui, départ pendant la préparation, échecs, nettoyage au démarrage, version diffusée |
| `tests/ui/sauvegarde-revue.test.tsx` | revue du 031c : départ pendant un partage encore ouvert, réponse tardive, écran rouvert pendant la préparation, liste des manques quittée, doubles appuis, défilement remis en haut |
| `tests/ui/import-sauvegarde.test.tsx` | ticket 031d, vraie base et faux téléphone : refus, confirmation, pertes nommées, états de batterie avant et après, mêmes manques, échec sans effet, page fermée pendant l'import, noms piégés, base illisible, notifications ; 053 : photos perdues nommées, place dans la liste, « Tout voir », police × 2, lecture des photos impossible, double appui et écran quitté pendant cette lecture |
| `tests/sauvegarde/comptes.test.ts` | ticket 031d : nombres du tableau et du bilan, fichier vide |
| `tests/rappels/autorisation.test.ts` | ticket 031d : notifications accordées, à demander ou bloquées |

`tests/jeux/sauvegardes.ts` fabrique un fichier et un téléphone à partir de la sauvegarde de référence.

Durée de `revue-robustesse` : environ 20 s. Nom du fichier : à rejouer dans plusieurs fuseaux, avec la méthode ci-dessous (ticket 035) et les arguments `tests/sauvegarde -t "nom du fichier"`.

### Moteur : poids, prix, poussée, rapport (ticket 002)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/calcul/poids.test.ts` | poids avec et sans batterie, 4 moteurs et 4 hélices, poids ou pièce manquants |
| `src/domaine/calcul/prix.test.ts` | somme en centimes, prix incomplet, aucun prix connu |
| `src/domaine/calcul/poussee.test.ts` | exacte, approchée (17 exemples du PO), saisie, manquante |
| `src/domaine/calcul/rapport.test.ts` | rapport, étiquettes et bornes 2, 3, 5, 8 |
| `src/domaine/parametres.test.ts` | seuils poussée/poids et écarts d'hélice |
| `tests/domaine/moteur-builds.test.ts` | builds 3,5 pouces et whoop calculés à la main, limites de 4 % et 15 % des deux côtés, données absurdes (R1, R2) |
| `tests/domaine/catalogue-assignable.test.ts` | pièces du vrai catalogue assignables à `Piece`, sans champ inconnu (contrôle par `npm run typecheck`), et comptées dans un build |
| `tests/i18n/textes-calcul.test.ts` | chaque clé rendue par le moteur existe et s'affiche sans trou |
| `tests/outillage/regle-domaine-pur.test.ts` | complété : `react-i18next`, `require()` et `import()` refusés dans `src/domaine` |

### Moteur : temps de vol (ticket 003)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/calcul/courant.test.ts` | interpolation, point sous le tableau, mesures en désordre ou en double, trop lourd pour voler, mesures absurdes |
| `src/domaine/calcul/temps-vol.test.ts` | trois styles et fourchettes, repli par puissance moyenne, facteur de correction, données manquantes ou absurdes |
| `tests/domaine/temps-vol-builds.test.ts` | 5 pouces du vrai catalogue, 3,5 pouces et whoop calculés à la main |
| `tests/domaine/temps-vol-revue.test.ts` | tests de la revue : recalculs à la main (trois styles, bas et haut), limites exactes du poids, 12 valeurs absurdes par donnée, 5 000 builds tirés au hasard (graine fixe), plein gaz mesuré deux fois ; remarques M1 et M2 et BUG-003, corrigés au 038 |
| `tests/i18n/textes-calcul.test.ts` | complété : textes du temps de vol, rappel de sécurité mot pour mot |

### Temps de vol selon la taille d'hélice (ticket 040)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/temps-vol-helices.test.ts` | exemples du PO, vols publiés dans la fourchette, limite de 2 pouces, repli égal au haut du tableau, diamètre illisible, donnée manquante gardée quand le haut est élargi, blocages des whoops, textes mot pour mot ; sur chaque tableau du catalogue et dans les trois styles, minutes jamais croissantes avec le poids et sans saut là où le repli prend le dessus |
| `tests/domaine/catalogue-builds.test.ts` | fourchette des témoins 5 pouces : BlackBird V4 et XING-E Pro inchangés, haut de l'AF2207.5 élargi |

### Règles 2 à 3 pouces (lot 041-11)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/regles-2-3-pouces.test.ts` | 270 résultats des autres tailles identiques à ceux d'avant le lot ; fourchette et note de 2 à 3 pouces, et leurs limites ; repères KV en 4S, « non vérifié » ailleurs |
| `tests/domaine/reference-avant-041-11.json` | résultats produits par le code d'avant le lot. À ne régénérer que si le PO change une règle des autres tailles ; fait pour trois lignes, 1,8 pouce en 1S, 2S et 3S (BUG-016), puis pour le KV de 1,2, 1,38, 1,77 et 1,8 pouce (BUG-018) |
| `tests/ui/catalogue.test.tsx` | complété : le filtre ne propose que les tailles qui ont une pièce, et garde le choix en cours |
| `tests/ui/mes-pieces.test.tsx` | complété : une pièce ajoutée, sans taille, reste visible en 2,5 pouces et ne fait proposer aucune taille de plus |
| `src/catalogue/verification.test.ts` | complété : pièces de 2 à 3 pouces dans les bornes de plausibilité |

### Bornes et repère KV du 7 pouces (041-14a)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | complété : chaque nouvelle borne des deux côtés, 12S réservé aux ESC et aux FC |
| `src/ui/pieces/saisie.test.ts` | complété : le formulaire avertit au-delà de ces bornes, sans bloquer |
| `src/domaine/compatibilite/electrique.test.ts` | complété : repère 7 pouces en 6S, limites de diamètre et de KV (1 500 / 1 800 depuis le 067, seule exception à la règle des + 25 %) ; ESC et FC 4-12S avec une 6S |

### Type de batterie dans les calculs (041-14b)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/type-batterie.test.ts` | exemples du PO (contrôles 5 et 8, repli 7 pouces) ; contrôle 5 près du minimum et du maximum sur l'ESC, le FC, le VTX et le moteur ; trop de tension : même niveau en Li-ion qu'en lipo (remarque I1) ; notes et qualité d'une Li-ion ; type absent, inconnu ou LiHV : résultats identiques sur chaque pièce du catalogue ; lipo : seule la remarque LiHV disparaît ; jamais un « ok » de plus en Li-ion ; textes mot pour mot |
| `src/catalogue/schema.test.ts`, `src/ui/pieces/saisie.test.ts`, `tests/i18n/textes-compatibilite.test.ts` | complétés : types acceptés et refusés ; type lu, retiré ou gardé par le formulaire (041-14c) ; message de la Li-ion |
| `tests/ui/type-batterie.test.tsx` | vraie appli (041-14c) : type jamais deviné, choisi, retrouvé après fermeture puis après export et import, retiré ; seulement pour une batterie ; batterie du catalogue corrigée puis rétablie ; trois choix si le catalogue connaît le type, quatre sinon, correction du pilote gardée, même après import, 320 police × 2, brouillon enregistré sans type (041-19) ; résultats, origine, comparaison et alertes selon le type, quad déjà créé inchangé ; alerte de décharge Li-ion entière, à l'écran et à la lecture ; **chaque note du moteur (`cal.*.note_*`) a sa place à l'écran** |

### Robustesse du moteur (ticket 038, BUG-003)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/robustesse-moteur.test.ts` | exemples du PO : quad au-delà du tableau, résultat non calculable, contrôles 4 et 8 sans le S de la batterie ou avec une hélice incomplète, courant inconnu dans le haut du tableau, essai au S illisible, repli sur quatre vols de whoops |
| `tests/domaine/structure-abimee.test.ts` | pièce, `caracteristiques`, tableaux et mesures remplacés par 10 formes de JSON abîmé, pour chaque rôle : aucune exception, même résultat que si la donnée était absente (sauf un essai du moteur illisible, qui retire le « ok » de l'ESC, BUG-007) ; lignes illisibles, nom de pièce illisible ; 6 000 builds au hasard (graine fixe, quelques secondes) : une pièce illisible ne donne jamais un « ok » ni un chiffre de plus |
| `tests/domaine/robustesse-revue.test.ts` | revue : chaque champ de deux builds remplacé par 13 valeurs abîmées (ni exception, ni chiffre infini, ni trou dans un texte) ; 20 000 tirages (graine fixe) : un « ok » du contrôle 4 a toujours le S de la batterie et 20 % de marge sur tout essai qui pourrait le contredire ; 4 textes du PO mot pour mot ; défauts B1, I1 et I2, corrigés |
| `tests/domaine/robustesse-contre-verification.test.ts` | contre-vérification : pièce posée à part illisible ou introuvable, pour chaque rôle intégrable ; le temps de vol ne remonte jamais avec le poids, sur 4 000 tableaux abîmés (graine fixe, quelques secondes) et tous les moteurs du catalogue ; ni l'import ni la base ne rendent une ligne sans rôle |

### Règles batteries (ticket 010)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/batteries/code.test.ts` | alphabet, code valide, collisions, tirage sans biais |
| `src/qr/contenu.test.ts` | contenu `AFPV:B:<code>`, contenus hostiles ou tronqués refusés |
| `src/domaine/batteries/cycles.test.ts` | comptage, « -1 » sans effacement, dates égales |
| `src/domaine/batteries/charge.test.ts` | marque « chargée » après « +1 » / « -1 », toutes les suites de 7 actions |
| `src/domaine/batteries/etats.test.ts` | états proposés par défaut, badges |
| `src/domaine/batteries/numeros.test.ts` | séries, doublons, retirées, zéros en tête, passage de 99 à 100 |
| `src/domaine/batteries/rappels.test.ts` | échéances, créneau de 18 h à 21 h, changements d'heure, fuseaux, 7 jours au plus, parcs tirés au hasard |
| `src/i18n/batteries.test.ts` | textes assemblés, singulier et pluriel, aucune invitation à recharger une gonflée |
| `tests/outillage/textes-batteries.test.ts` | bloc `bat` de `fr.json` identique au tableau §6.6 des besoins |

### « Mes batteries », liste et ajout (ticket 024a)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/batteries/liste.test.ts` | les trois tris et leurs égalités ; durée de charge en jours du calendrier : 0, 1, 60 et 61 jours, demain, illisible |
| `src/domaine/batteries/numeros.test.ts` | complété : début de numéro proposé, numéro d'une batterie à l'état illisible |
| `tests/donnees/charge.test.ts` | complété : une batterie illisible garde son numéro, son code, sa charge et ses cycles |
| `tests/i18n/textes-batteries.test.ts` | textes d'écran mot pour mot : maquette 024 à 028 §8.3 et `identite.md` §8 |
| `tests/ui/mes-batteries.test.tsx` | dans la vraie appli : liste vide, erreur, tris gardés, illisible en tête, mentions de charge (illisible comprise), lecture d'écran mot pour mot, police × 2 ; ajout d'une batterie, doublon, refus, date d'achat choisie puis effacée, type ; série de 10, bornes, panne au milieu ; brouillon, abandon ; version diffusée; valeur inhabituelle signalée sans bloquer |

### Fiche d'une batterie (ticket 024b)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/batteries/etats.test.ts` | complété : quand demander confirmation avant un changement d'état |
| `src/ui/batteries/question.test.ts` | question coupée après sa première phrase, même si le numéro contient un point |
| `tests/ui/fiche-batterie.test.tsx` | dans la vraie appli : fiche bonne, gonflée, retirée ; choix de l'état, confirmations, échec, rappels ; état illisible réparé ; modification, numéro, type, date effacée, brouillon ; suppression, refus ; version diffusée ; appuis rapides, panne au milieu de l'écriture, fenêtre qui défile; panne selon le choix tenté, message ramené à l'écran, gonflée encore chargée, refus propre à une gonflée |

Dans un test d'écran, ne pas lire la base dans un `waitFor` : attendre d'abord un texte (la confirmation), puis lire.

### Planche de QR codes (ticket 025)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/qr/planche.test.ts` | chaque code du HTML relu par `jsqr` (`lirePlanche.ts`), son numéro dessous, 90 par page, cotes de la maquette, signes du HTML, ordre par numéro |
| `tests/qr/numero.test.ts` | numéro long coupé au milieu, fin gardée, signes composés entiers, emojis à leur largeur ; textes en double annoncés, jamais à tort |
| `tests/qr/pdf-expo.test.ts` | création, partage et impression par Expo, annulation, fichier temporaire |
| `tests/ui/expliquer-qr.test.tsx` | ticket 061 : écran après l'ajout d'une batterie ou d'une série, première seconde sans effet, retours, ajouts à la suite ; « Imprimer son QR code » selon l'état |
| `tests/ui/expliquer-qr-revue.test.tsx` | revue du 061 : écriture lente ou en panne, double appui et retours à chaque étape, jamais de batterie en double ni perdue ; étiquette seule jusqu'au PDF, état changé menu ouvert ; aucune espace insécable en base, dans l'annonce ni dans le numéro imprimé |
| `tests/ui/planche-qr.test.tsx` | dans la vraie appli : après une série, choix, aperçu, avertissement, échecs et leurs messages, double appui |
| `tests/ui/planche-revue.test.tsx` | revue : bords du parcours, batterie supprimée ou changée entre le choix et le PDF, retour arrière |

Ces tests ne voient pas la mise en page réelle. Après un changement du HTML : l'imprimer en PDF avec un navigateur, relire les codes et mesurer le trait.

### Raccord de la marque « chargée » (ticket 035)
Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

| Fichier | Ce qui est vérifié |
|---|---|
| `tests/donnees/charge.test.ts` | cas du PO en base (sql.js), toutes les suites de 4 actions, dates égales ou passées, échec au milieu sans trace, état inconnu écarté et signalé |
| `tests/donnees/charge-robustesse.test.ts` | 300 suites d'actions au hasard (graine fixe) comparées à un modèle à part, panne à chaque étape, aucune opération sur la base globale, 200 parcs de la base au rappel de stockage |
| `src/domaine/batteries/rappels.test.ts` | complété : aucun rappel pour un état inconnu |

### Horloge du téléphone déréglée (ticket 037, BUG-002)
Réalisé en local sans dépôt distant, sur décision du porteur du 2026-12-25 ; CI non exécutée.

| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/batteries/charge.test.ts` | complété : `dateNouvelleAction` (même milliseconde, action future, cycle annulé, autre batterie, date illisible) |
| `src/domaine/batteries/rappels.test.ts` | complété : date illisible ou à plus de 24 h dans le futur, limite de 24 h, texte sans durée, gonflée, retirée, ouverture quotidienne |
| `tests/donnees/charge.test.ts` | complété : toutes les suites de 5 actions avec une horloge figée ou qui recule (un test par première action) |
| `tests/donnees/charge-robustesse.test.ts` | complété : 4 cas de `BUG-002` réactivés, critères du ticket de la base au rappel, aucune date réécrite |
| `tests/donnees/horloge-dereglee.test.ts` | tests de la revue : 600 suites d'actions et de sauts d'heure (graine fixe), appli ouverte chaque jour ou une seule fois, rappel en moins de (réglage + 2) jours ; pause acceptée par le PO mesurée pour 1, 2 et 7 jours ; test de BUG-005 réactivé |
| `tests/outillage/textes-batteries.test.ts`, `src/i18n/batteries.test.ts` | complétés : les deux textes sans date, mot pour mot et assemblés |

### Durée fausse dans le rappel de stockage (BUG-005)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/batteries/rappels.test.ts` | complété : 60, 61 et 2 546 jours, mélange de 3 et 2 546 jours, passage du 60e au 61e jour dans les relances, changements d'heure d'été et d'hiver, gonflées inchangées |
| `tests/donnees/horloge-dereglee.test.ts` | test reproducteur réactivé |

Rejouer dans un autre fuseau : sous Git Bash (Windows), `TZ=... npx jest` est sans effet. Passer par Node :
`node -e "process.env.TZ='America/Los_Angeles'; require('child_process').spawnSync(process.execPath, ['node_modules/jest/bin/jest.js', 'src/domaine/batteries'], { stdio: 'inherit' })"`

### Planification des rappels (ticket 027a)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/rappels/replanification.test.ts` | de la base (sql.js) à un faux téléphone : textes, réglage, stockage, autorisation, état illisible, heure corrigée, appels simultanés, échecs |
| `tests/rappels/telephone.test.ts` | adaptateur expo-notifications ; canal Android créé avant toute planification, coupé seul ; replanification au lancement et au retour au premier plan, sans demander l'autorisation |
| `tests/ui/charge-rappels.test.tsx` | ticket 027b, dans la vraie appli : bouton de charge selon l'état, double appui, base changée ailleurs, téléphone muet ou en panne ; panneau de la première charge ; « Rappels coupés » selon la cause, retour des réglages ; délai réglé, illisible, en panne, police agrandie ; gonflée ou retirée, rappels non mis à jour dits dans la page et dans la liste ; autorisation illisible ; garde d'une seconde du panneau ; aucun message sans « Annuler » sur la consigne d'une gonflée ou d'une retirée |
| `tests/ui/marquer-lot.test.tsx` | ticket 027c, dans la vraie appli : liste à cocher, lot tout ou rien, « Annuler », base changée écran ouvert ; rappel touché, appli fermée ou ouverte, deux fois, ancien, pendant une saisie ou un menu |
| `tests/donnees/lot-batteries.test.ts` | ticket 027c : refus du lot entier, annulation deux fois, en panne, après un vol ou une charge, batterie importée |
| `tests/ui/lot-rappels-revue.test.tsx` | revue du 027c, départ fixe : 1 500 gestes au hasard sur les lots et leur « Annuler », rappels compris ; rappel touché par-dessus une fiche, un lot ou une sauvegarde ; import dont le rangement des photos échoue ou ne finit pas |
| `tests/ui/charge-rappels-revue.test.tsx` | revue du 027b : 750 gestes au hasard, export et import compris, rappels comparés à la base ; échec dit une fois sur chaque écran ; panneau jamais posé sur un autre écran ; appuis rapides et panne sur le délai. BUG-028 : second appui après une écriture lente |
| `tests/rappels/expo-go.test.ts` | charger expo-notifications dans Expo Go sur Android (simulé) ne lève aucune erreur |
| `tests/rappels/robustesse.test.ts` | actions, ouvertures croisées et refus au hasard ; voyage, heure d'été ; appel pendant une transaction ; arrêt en plein travail sans perte de rappel ; base ou téléphone sans réponse, réponse en retard |
| `src/domaine/batteries/rappels.test.ts` | BUG-040, gonflée encore chargée : 17 h 59, 18 h, 18 h 01, délai sans effet, date illisible, plusieurs gonflées, changements d'heure, stockage inchangé |
| `tests/rappels/gonflee-quotidien.test.ts` | BUG-040, de la base au faux téléphone : un seul rappel répété, passage à « Gonflée », une retirée sur deux, fin du rappel, import, base illisible ; anciens rappels datés remplacés, appli tuée après chaque écriture. Revue : « Retirée » puis base illisible ; remplacement sous refus, silences, retards et mises à jour croisées au hasard. BUG-041 : gonflée et retirée, vrai export et vrai import, marque « chargée » et rappel. BUG-042 : rappel gardé après l'import, puis « +1 » et « -1 » |
| `tests/rappels/ouvertures.test.ts` | BUG-040 : rappel quotidien touché deux jours de suite, ouvert chaque fois et une seule fois par jour, appli fermée ou ouverte ; ancien rappel daté resté affiché |
| `tests/rappels/declencheur-quotidien.test.ts` | BUG-040 : lit le code natif d'expo-notifications (replanifié après chaque envoi, heure locale, redémarrage, iPhone) ; à revoir à chaque montée de version |
| `tests/rappels/heure-hiver-revue.test.ts` | revue du 027b : passage à l'heure d'hiver, téléphone avancé puis corrigé, sans doublon |
| `tests/rappels/demarrage.test.tsx` | le démarrage lance le suivi des rappels ; l'appli s'affiche même si la base est illisible ou ne répond pas |
| `tests/rappels/ecartees.test.ts` | ticket 052 : batterie écartée retirée des anciens rappels avant de lire la base ; refus ou silence à chaque étape ; écriture en retard ; arrêt après chaque opération ; rappels sans liste ; import ; 840 gestes au hasard avec pannes et arrêts |
| `tests/rappels/ecartees-revue.test.ts` | revue du 052 : 400 suites au hasard, départ fixe, avec refus, silence, retard ou arrêt à chaque lecture et écriture, import et notifications coupées ; batterie ajoutée pendant un import, durée de la perte ; ouverture sur une base illisible ; BUG-029 : base lue sans la liste du téléphone puis l'inverse, batterie ajoutée ou revenue entre-temps toujours comptée |
| `src/domaine/sauvegarde/rappel.test.ts` | ticket 032 : échéance, changements d'heure, avant et après 18 h, date absente, future ou illisible, pas de relance entre deux, « À faire » et « À refaire » |
| `tests/rappels/sauvegarde.test.ts` | ticket 032 : de la base au téléphone simulé, à côté des rappels de batteries sans jamais y toucher ; nombre total ; refus, silence, écriture en retard |
| `tests/rappels/sauvegarde-revue.test.ts` | revue du 032 : refus, silences et retards au hasard, chaque sorte de rappel comparée à elle-même sans l'autre ; 20 rappels au plus avec 200 batteries ; ouvertures au hasard pendant un an, toujours 30 jours entre deux rappels. `QA_ESSAIS=700` pour plus d'essais |
| `tests/ui/rappel-sauvegarde.test.tsx` | ticket 032, dans la vraie appli : réglage, autorisation, redémarrage, onglet Plus, rappel touché, version diffusée |

Aucun test ne prouve qu'une notification s'affiche : liste des essais sur le téléphone dans la fiche 027a.

### Catalogue (ticket 005)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | **tout le catalogue livré** (schéma, identifiants uniques, source, unités plausibles) ; chaque contrôle détecte bien un cas fautif |
| `src/catalogue/schema.test.ts` | pièce minimale acceptée dans les neuf catégories ; pièces mal formées refusées |
| `src/catalogue/chargeur.test.ts` | recherche sans accents ni casse, filtres, pièces retirées, présence de chaque catégorie |

### Données 5 pouces (ticket 006)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | complété : chaque tableau de poussée a une hélice de mêmes dimensions ; rendement de chaque mesure plausible (bornes : voir ticket 008) |
| `tests/domaine/catalogue-builds.test.ts` | trois quads du catalogue livré (6S, 6S lourd, 4S) : poids, rapport, courant et temps de vol calculés à la main |

Aucun test ne remplace la relecture à la source : une valeur plausible mais fausse passe.

### Données whoops (ticket 008)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | complété : rendement de 1 à 6 g/W, ou dès 0,6 g/W pour un stator de 7 mm jusqu'à 20 % des gaz ; poids d'un `fc` limité à 40 g, 100 g avec `esc` intégré ; poussée de whoop saisie en kg refusée |
| `tests/domaine/catalogue-builds.test.ts` | complété : trois whoops du catalogue (65 mm 1S, 75 mm 1S, 45 mm 2S) avec cartes tout-en-un : poids, rapport, courant, temps de vol et huit contrôles, calculés à la main |

Passe du 2026-12-25 : **rouge**, deux pièces en double après la réunion avec le 007 (test en `it.failing`, à remettre en `it`). 32 tableaux sur 42 relus par la QA ; pièces à relire dans un navigateur : liste dans la fiche 008.

### Données 3,5 pouces (ticket 007)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-builds-3-5-pouces.test.ts` | trois quads du catalogue livré (4S, 6S, 6S avec AIO) : poids, rapport, courant et temps de vol calculés à la main, niveaux des 8 contrôles ; exemples du PO du BUG-008 (moteur essayé seulement à moins de S : jamais « ok ») |

Les règles communes (`src/catalogue/verification.test.ts`) couvrent aussi ces pièces : hélice de chaque tableau, rendement, courant maximal jamais sous l'essai.

### Réserves du catalogue (ticket 043, ADR 0005)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/schema.test.ts` | codes connus acceptés ; liste vide, doublon et code inconnu refusés |
| `src/catalogue/verification.test.ts` | un texte par code et un code par texte ; code qui ne convient pas à la pièce et codes contraires refusés ; les 32 batteries Tattu à ± 20 g, et aucune autre ; marges de 10, 15 et 20 g : permises pour une batterie ou un châssis, une seule par pièce, posées quand la remarque les dit |
| `src/catalogue/verification.test.ts` (041-2) | aucun nom en double dans une catégorie, à la casse et à la ponctuation près ; récepteurs et caméras : une remarque sur l'antenne, le câble ou le récepteur seul a son code |
| `src/catalogue/chargeur.test.ts` | la TAKER F405 20A sort au filtre 75 mm, pas au filtre 3,5 pouces |
| `tests/i18n/textes-reserves.test.ts` | textes identiques, mot pour mot, au §8 de `docs/design/maquettes-013-015.md` |

Aucun test ne voit une réserve oubliée : elle se trouve en relisant la page source.

### Châssis 5 et 3,5 pouces (ticket 041-3)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/chassis-041-3.test.ts` | vrais châssis du lot dans les contrôles hélice, entraxe moteur, pile et caméra ; niveaux attendus tirés des pages sources ; donnée non publiée ou contradictoire : « non vérifié » |

### Moteurs essayés avec une « 51466 » sans marque (ticket 039)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-moteurs-51466.test.ts` | neuf tableaux comparés au relevé de la QA (plein gaz et sommes) ; rapport, courant et temps de vol calculés à la main ; ESC de 50 et 60 A ; moteur laissé sans tableau ; dans tout le catalogue, aucun essai ne répète trois mesures d’un autre moteur |

### ESC et cartes de vol vendues en pile (lot 041-1)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-esc-fc-041-1.test.ts` | 18 ESC et 5 FC comparés au relevé de la QA (poids, courant continu, S, entraxe) ; FC de pile sans ESC intégré ; contrôles du courant et de l’entraxe sur un 5 pouces 6S ; cinq ESC au courant seulement annoncé (066), jamais « ok » ; seconds entraxes et réserve de coque |

### FC et cartes tout-en-un (lot 041-5)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-fc-aio-041-5.test.ts` | 46 cartes comparées au relevé des pages (poids, S, entraxes, rôles intégrés, courant continu ou annoncé, réserve) ; FC sans aucun courant ; chaque taille du 65 mm au 7 pouces couverte ; builds 5 pouces 6S, 7 pouces 6S, 65 mm 1S et 75 mm 2S : ESC, éléments, pile, récepteur encore demandé si la carte ne le prouve pas, poids calculé à la main ; courant continu relu dans la citation de la page (« continuous », par moteur, même chiffre, jamais « up to ») ; rôle FC toujours rempli, rôle ESC seulement si la carte en contient un |

### Courant des ESC intégrés (BUG-011)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/catalogue/verification.test.ts` | complété : carte avec ESC intégré sans courant, code `courant_esc_ambigu` obligatoire ; avec courant, pièce déclarée « par moteur » écrit, ou pile à la règle des ESC (une) ; plus aucune pièce à relire |
| `tests/sauvegarde/courant-esc-bug-011-revue.test.ts` | revue : les 9 cartes sans courant dans un build d’avant le retrait, sauvegarde comprise : « ok » devient « non vérifié », le rouge reste (066) ; courant entré par le pilote gardé et utilisé ; copie d’un quad inchangée |

### Courants « up to » (ticket 072)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/courants-up-to-072.test.ts` | lecture d'une phrase : « up to » et « jusqu'à » refusés avec « continu », « max continuous » accepté, « max current » seul refusé ; cinq ESC iFlight « Max. Continuous Current » gardés en continu, « ok » pour un moteur à 35,08 A ; dans tout le catalogue, aucun courant continu dont la remarque cite une phrase « continu » avec « up to » ou « jusqu'à » ; si la remarque cite des ampères, l'une des citations prouve le continu avec le chiffre saisi |

### Courant annoncé d'un ESC (ticket 066)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/courant-esc-066.test.ts` | bornes pour un moteur à 40 A, avec un ESC seul puis une carte à ESC intégré ; courant continu prioritaire ; deux batteries, données absentes ou illisibles ; ESC posé à part, chiffre de la carte jamais lu ; TAKER F722 35A et « Vapor-D5 » des maquettes en rouge ; **règle réécrite à part, sur les 46 pièces (27 avant le 041-5), chaque moteur et chaque S** : jamais « ok », rouge et orange identiques au même courant mis en continu ; chiffre comparé à la remarque, au nom et à l'adresse, pointes et totaux nommés ; deux cartes sans chiffre ; courant prouvé ou annoncé des huit dernières cartes du BUG-011 |
| `tests/sauvegarde/courant-esc-066.test.ts` | courant continu corrigé puis vidé, courant annoncé jamais enregistré ni corrigeable ; aller-retour avec un quad qui le contient ; sauvegardes v1 et v2 |
| `tests/ui/courant-esc-066.test.tsx` | « Vapor-D5 » : alerte rouge, risque visible même repliée ; alerte orange entière ; fiche sans le chiffre, avec la réserve |
| `tests/ui/courant-esc-066-revue.test.tsx` | revue : « Il manque : » devant la donnée absente sous une alerte (ESC, décharge du 065, batterie d'un quad, lue d'un trait), jamais sous un « non vérifié » ; alerte comptée dans la comparaison |

Comme au 065, le test du domaine change d'hélice à chaque montage. Toutes les hélices ont été passées par script : résultat dans la fiche du 066.

### Plusieurs entraxes (ticket 045)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/autres-entraxes.test.ts` | exemples du PO avec la pile TBS Lucid ; entraxe commun refusé par le châssis, châssis mal connu, valeur illisible, tolérance, remarque du VTX, moteur dont seul le second entraxe convient, entraxes cités dans les messages |
| `tests/domaine/autres-entraxes-revue.test.ts` | revue : contrôles 2 et 3 comparés à une règle réécrite à part, 20 000 tirages chacun avec valeurs illisibles ; châssis en partie illisible |

Champ vérifié aussi dans les tests du catalogue, de la correction, de la sauvegarde et de la fiche pièce.

### VTX et unités vidéo (ticket 041-4)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-vtx.test.ts` | chaque VTX du catalogue dans un build 6S : alerte, « non vérifié » ou ok comparés à une règle réécrite à part ; unité avec caméra sans format publié : jamais « ok » ; caméra et VTX comptés une seule fois ; O4 Wide Pro ok en 2S et 3S seulement. Ne dépend pas du nombre de pièces |

### Batteries 4S et 6S (ticket 041-7)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-batteries-041-7.test.ts` | toutes les 4S et 6S du catalogue, sauf la longue distance (041-16) : taux continu non publié, donc décharge jamais « ok », orange si même le taux maximal ne suffit pas (065) ; chaque taux absent expliqué, `decharge_max` si la page ne donne qu’un maximum ; énergie de 95 à 185 Wh/kg ; LiHV dans le nom des seules batteries vendues comme telles |

### Whoops de 65 et 75 mm (ticket 041-10)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-whoops-041-10.test.ts` | toutes les pièces 65 et 75 mm : poids d’une seule batterie (95 à 185 Wh/kg) et d’une seule hélice (0,1 à 0,7 g) ; taux continu, pas la pointe, quand la page donne les deux ; châssis du lot : seulement les montages publiés ; repère KV des hélices de 35 et 45 mm vendues en pouces arrondis (BUG-016), « ok » retirés à 35, 40 et 45 mm (BUG-018) ; chaque châssis « ok » avec l’hélice de sa taille, écrite des deux façons (BUG-017) ; en 2S, un moteur annoncé 1S reste signalé par le contrôle des éléments |
| `tests/domaine/kv-whoops-revue.test.ts` | revue du BUG-016 : au centième de pouce, seuls 1,4 et 1,8 changent de ligne KV ; hélice du pilote, du formulaire au contrôle ; moteur 1S en 2S toujours rouge |
| `tests/domaine/whoops-regles-revue.test.ts` | revue des BUG-017 et BUG-018, complétée au BUG-019 : règles du PO réécrites sans le code testé, comparées à chaque centième de pouce ; KV de 0,8 à 1,81 pouce en 1S à 6S, hélice et châssis de 0,8 à 2,2 pouces, unités comprises |
| `src/catalogue/verification.test.ts` (041-10) | marge publiée supérieure à la moitié du poids : `poids_approche`, jamais le code de marge |

### Pièces de 2 à 3 pouces (ticket 041-12)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-2-3-pouces-041-12.test.ts` | valeurs publiées et tailles annoncées des pièces ajoutées ou reclassées ; batterie sans taille annoncée : voisine nommée ; énergie de 95 à 185 Wh/kg ; « ok » en éléments seulement avec un moteur annoncé pour ce nombre de S ; KV et décharge jamais « ok » sans hélice ; alerte avec un VTX en 5 V seulement |
| `tests/domaine/catalogue-helices-2-3-pouces.test.ts` | 46 hélices : valeurs publiées, poids d'une seule hélice, filtre par taille ; nombre de pales pris dans le nom égal au suffixe et signalé ; s'il manquait, jamais de poussée « exacte » ni de « ok » en ESC et décharge |
| `tests/ui/helices-2-3-pouces.test.tsx` | revue du second lot : build de 3 pouces complet, poids calculé à la main, contrôles et affichage ; « ok » en ESC et décharge comparés à la règle réécrite à part, pour tous les moteurs de 2 à 3 pouces sans essai |
| `tests/ui/catalogue.test.tsx` | vrai catalogue : filtre 2, 2,5 et 3 pouces sur les batteries, les VTX, les hélices et les châssis |
| `tests/domaine/chassis-2-3-pouces-041-12.test.ts` | 29 châssis, dont quatre sans entraxe, jamais « ok » en fixation : valeurs publiées et rien de plus, réserves de poids, filtre par taille ; contrôles hélice, moteur, pile et caméra aux niveaux tirés des pages ; donnée absente ou contradictoire : « non vérifié » |
| `tests/domaine/chassis-2-3-pouces-revue.test.ts` | revue du troisième lot : pour chaque châssis, « ok » en hélice, moteur, pile et caméra comparé aux valeurs relues sur les pages, avec toutes les hélices, moteurs, FC et ESC du catalogue |

### Batteries longue distance (ticket 041-16)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-batteries-longue-distance-041-16.test.ts` | 28 batteries de 7 pouces, dont 12 Li-ion : valeurs publiées ; taille écrite ou voisine nommée ; nom et type d'accord ; taux continu absent expliqué ; énergie plausible pour le type (95 à 190 Wh/kg, 170 à 300 en Li-ion) ; quad 7 pouces d'exemple : décharge jamais « ok » en Li-ion, aucun « ok » de plus qu'une lipo ; même chose avec chaque pièce alimentée du catalogue ; 11 Li-ion sans taux continu : jamais « ok » avec chaque moteur |
| `tests/domaine/helice-trop-grande.test.ts` | complété : diamètre maximal du 7 pouces, 7,4 |
| `tests/domaine/helice-petite.test.ts` | complété : seuil du 7 pouces, 4,44 pouces |
| `tests/ui/catalogue.test.tsx` | complété : filtre 7 pouces sur les batteries du vrai catalogue, place dans la liste, état vide des autres catégories |

### Taux de décharge sans « continu » (ticket 064)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-taux-continu-064.test.ts` | règle réécrite à part, sur tout le catalogue : aucune batterie avec un taux n'a de jumelle qui le donne comme maximum (même S, capacité et type, poids à 5 % près), sauf huit pages nommées qui écrivent « continu » ; aucun taux d'une gamme douteuse, sauf la CNHL Pizza 4S 600 ; 25 taux retirés : raison juste dans la remarque, nom sans taux, identifiant inchangé, décharge jamais « ok » et taux demandé avec chaque moteur ; cinq CNHL relues gardées |
| `tests/ui/taux-continu-064.test.tsx` | build déjà enregistré : batterie gardée, courant « Non vérifié » ; taux entré par le pilote utilisé |
| `tests/sauvegarde/taux-continu-064-revue.test.ts` | revue : builds avec les 25 batteries sauvegardés puis importés, aucune pièce perdue ; taux entré par le pilote avant le retrait gardé, sauvegarde comprise ; quad construit avant : ancien nom et ancien taux gardés |

### Taux maximal d'une batterie (ticket 065)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/taux-maximum-065.test.ts` | bornes à 160 A demandés, en lipo, Li-ion et petite hélice ; taux continu prioritaire ; plusieurs batteries et données illisibles inchangées ; **règle réécrite à part, sur les 62 batteries concernées et chaque moteur** : jamais « ok », orange si et seulement si le même taux continu donnerait orange ; 23 et 39 réserves, chiffre de la remarque et de l'adresse de la page, sept batteries sans aucun taux |
| `tests/sauvegarde/taux-maximum-065.test.ts` | taux continu corrigé puis vidé, maximum jamais enregistré ni corrigeable ; sauvegarde et import identiques ; recherche « 150c », « r-line v5 150c », « fullsend 150c », « auline 120c » : au moins les batteries d'avant le 064 |
| `tests/ui/taux-maximum-065.test.tsx` | alerte orange et sa remarque visibles sans appui ; fiche sans chiffre, avec la réserve ; recherche dans le catalogue et dans le choix d'une pièce |
| `tests/sauvegarde/taux-maximum-065-revue.test.ts` | revue : recherche d'un nombre seul (« 150 », « 15 »…), en plus seulement des batteries à ce taux, autres catégories inchangées ; quad d'avant le ticket et taux corrigé importés tels quels |
| `tests/ui/taux-maximum-065-revue.test.tsx` | revue : alerte et remarque lues d'un seul tenant ; « 1 à vérifier » dans les résultats et la comparaison |

Le montage du test du domaine change d'hélice à chaque couple batterie et moteur. Toutes les hélices ont été passées une fois par script : résultat dans la fiche du 065.

### Repère KV du 7 pouces relevé (ticket 067)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/i18n/textes-compatibilite.test.ts` | complété : phrases à 1 500, 1 501, 1 800 et 1 801 KV ; la plage affichée est 980–1 500 KV |

Tests adaptés : `electrique.test.ts` et `pieces-7-pouces-041-15.test.ts`, voir leurs lignes.

### Châssis, hélices et moteurs 7 pouces (ticket 041-15)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/pieces-7-pouces-041-15.test.ts` | 68 pièces : valeurs publiées et rien de plus, réserves, neuf essais T-Motor (tous les points) ; hélices de 7,5 et 8 pouces jamais « ok » en ESC et décharge ; « ok » en hélice, entraxes, ESC et décharge comparés à des règles réécrites à part ; moteurs signalés par le repère KV (067 : 25 « ok », 4 orange, 1 rouge) ; trois quads complets, poids calculés à la main |
| `src/catalogue/verification.test.ts` | complété : rendement jusqu'à 8 g/W pour une hélice de 7 pouces, à 40 % des gaz au plus |
| `tests/ui/catalogue.test.tsx` | complété : filtre 7 pouces sur les châssis, les hélices et les moteurs du vrai catalogue |
| `tests/domaine/compatibilite-catalogue.test.ts` | 045 : FC H743 Pro, maximum de S ambigu, tension jamais « ok » |

### Moteurs 5 pouces (ticket 041-8)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-moteurs-5-pouces.test.ts` | poids et sommes de chaque tableau de poussée ; moteurs sans tableau : poussée manquante, temps de vol par le repli ; courant maximal refusé (sous l'essai, recopié, à confirmer) : absent, ESC et batterie « non vérifiés » ; un calcul complet et un calcul sur deux points |

### Moteurs 3,5 pouces et whoops (ticket 041-9)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-moteurs-35-whoops.test.ts` | poids, S, hélice et sommes de chaque tableau de poussée ; courant, entraxe et S de ces moteurs ; KV égal à celui du nom, pour tout le catalogue ; moteurs sans tableau : valeurs publiées, données volontairement absentes (courant, entraxe, S) et contrôles « non vérifiés » ; points et fiche écartés ; un rapport en 3,5 pouces et un en whoop |

### Moteurs 2 à 3 pouces (ticket 041-13)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-moteurs-2-3-pouces.test.ts` | tailles, poids, courant, entraxe et S de chaque moteur ; données volontairement absentes et contrôles « non vérifiés » ; essais calculés du F2203.5 3550KV refusés ; classe 2 pouces ajoutée à cinq moteurs ; « /3″ » de GEPRC lu comme 3 secondes |
| `tests/ui/catalogue.test.tsx` | filtre 3, 2,5 et 2 pouces sur le vrai catalogue : libellés, compte, moteur présent et moteur absent |

### Tailles de moteurs déjà présents (ticket 041-17)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/tailles-moteurs-041-17.test.ts` | 13 moteurs : classes figées, proposés par le filtre pour ces tailles seulement ; contrôles, rapport et temps de vol identiques à ceux d'avant |
| `tests/domaine/plages-completees-041-17.test.ts` | 3 batteries annoncées pour 3 à 5 pouces : filtre, résultats identiques à ceux d'avant |

### Poussée des moteurs de 2 à 3 pouces (ticket 041-18)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-poussee-2-3-pouces-041-18.test.ts` | essais de 7 moteurs : S, hélice, tension et sommes ; poussée « exacte » égale au plein gaz avec chaque hélice d’essai, pour les 12 moteurs ; réserve si l’hélice est nommée en partie ; essais refusés absents ; chaque « ok » de l’ESC et de la décharge comparé aux règles du BUG-007 et du BUG-039 réécrites à part, avec toutes les hélices |
| `tests/domaine/catalogue-moteurs-35-whoops.test.ts` | essais en 3 pouces des 5 moteurs qui en avaient déjà en 3,5 pouces |

### Type des batteries du catalogue (ticket 041-19)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-type-batteries-041-19.test.ts` | types figés, sauf la longue distance (041-16) : 128 lipo, 59 LiHV, 49 sans type ; avant / après avec chaque pièce alimentée du catalogue : pour une lipo, seule la remarque LiHV disparaît ; poussée, rapport et temps de vol identiques |
| `src/catalogue/verification.test.ts` | un nom avec « LiHV » ou « HV » et un autre type est refusé ; type absent accepté |

### Hélices des essais et fils courts (ticket 050)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-helices-fil-court-050.test.ts` | T5143S et ses 17 essais ; rapport et courant calculés à la main ; essai le plus faible retenu entre hélices de mêmes dimensions ; six moteurs pesés avec des fils courts : valeurs, réserve, données volontairement absentes ; Wasp Major V2 sans essai ni courant ; aucun moteur avec deux tensions calculées l'une d'après l'autre ; Datura en 5 pouces 4S : KV rouge ; texte exact de la réserve, poids total |
| `tests/domaine/essais-calcules.test.ts` | aucun essai calculé à partir d'un autre : un seul rapport en poussée et en courant, arrondi compris, entre tableaux, entre deux moteurs (tableaux courts réunis) ou entre deux tensions ; éprouvé sur les cas refusés (F2203.5 3550KV, Wasp Major, Supernova et Vanover) ; huit GTS V3 sans essai ni courant maximal, ESC et décharge « non vérifié » avec toutes les hélices, batteries et cartes du catalogue (BUG-021) |
| `tests/ui/moteurs-sans-essai.test.tsx` | build déjà enregistré avec l'un des huit GTS V3 : il s'ouvre, la fiche dit « Donnée manquante » pour la poussée ; courant corrigé par le pilote gardé (BUG-021) |

### Hélices 5 et 3,5 pouces (ticket 041-6)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/catalogue-helices-041-6.test.ts` | vraies hélices du lot : poids d'une seule hélice, compté quatre fois ; poussée exacte, approchée ou manquante selon les dimensions publiées ; contrôle du châssis ; donnée non publiée : jamais « ok » ; Gemfan « 5in » mesurées à 5,1 pouces et Gemfan de 5,3 pouces : niveaux et poussées du tableau du PO ; ces dernières, sans essai à leurs dimensions : jamais « exacte » |

### Hélices de vol 3D (ticket 048)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/helices-vol-3d.test.ts` | poussée selon le profil de l'hélice et de l'essai, et le texte qui l'explique ; temps au repli ; contrôles 4 et 8 : jamais « ok » sans essai 3D, alertes gardées, ordre des refus ; les quatre pièces du catalogue, avec chaque moteur en 4S et 6S ; 200 moteurs tirés au hasard |
| `tests/ui/helices-vol-3d.test.tsx` | vraie appli : case cochée, décochée, retrouvée après fermeture, puis après export et import ; pièce du catalogue corrigée puis rétablie ; zone tactile |
| `src/catalogue/schema.test.ts`, `src/ui/pieces/saisie.test.ts`, `tests/pieces/correction.test.ts`, `tests/i18n/` | complétés : `false` refusé au catalogue ; aller-retour du formulaire ; case décochée gardée dans une correction ; textes mot pour mot |

### Cartes tout-en-un (ticket 034, ADR 0011)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/domaine/modele/build.test.ts` | `rolesCouverts` et `pieceQuiAssure` : rôle posé, rôle intégré, priorité à la pièce posée à part, données abîmées |
| `src/domaine/calcul/poids.test.ts`, `prix.test.ts` | complétés : carte comptée une fois, rôle intégré jamais signalé, rôle aussi posé à part compté |
| `src/catalogue/schema.test.ts`, `verification.test.ts` | complétés : `roles_integres`, `courant_continu_a` et `format` acceptés ou refusés ; poids d'un `fc` jusqu'à 100 g |
| `tests/domaine/cartes-tout-en-un.test.ts` | whoop avec AIO, AIO avec unité caméra + VTX, AIO avec ESC séparé, calculés à la main ; rôles intégrés absurdes ; types lus par les contrôles 4 et 7 ; pièces du schéma assignables à `Piece` |

### Contrôles de compatibilité (ticket 004, CAL-5)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/compatibilite-exemples-po.test.ts` | les 26 exemples du PO pour les contrôles 2, 3, 5 et 8, puis ceux de sa réponse à la revue (plusieurs batteries, tableau sans plein gaz) |
| `src/domaine/compatibilite/mecanique.test.ts` | contrôles 1, 2, 3 et 7 : exemples du PO, limites exactes des deux côtés (dont 0,5 mm), listes du châssis en partie illisibles ; whoops comparés et écrits en mm, 1 mm de trop jamais « ok » de 20 à 60 mm (BUG-017), ni 1 mm d’écart réel entre deux pièces de la même taille vendue (BUG-019) |
| `src/domaine/compatibilite/electrique.test.ts` | contrôles 4, 5, 6 et 8 : marge de 20 %, bornes de S et de tension par type de pièce, remarque LiHV, tableau KV complet et bornes de diamètre ; pouces arrondis des whoops lus 31, 35, 40 ou 45 mm, à 0,8 mm au plus (BUG-016) ; pas de « ok » tiré d'une hélice plus petite, moteurs 06xx et 07xx avec 36 à 40 mm, KV très élevé en 2S et 3S avec 31 à 35 mm (BUG-018) ; moteur sans taille lisible avec 36 à 40 mm (BUG-019) |
| `src/domaine/compatibilite/controler.test.ts` | tri rouge, orange, non vérifié, ok ; build vide ou abîmé : tout « non vérifié », sans exception |
| `src/domaine/calcul/courant-max.test.ts` | règle générale du courant moteur : tableau exact, fiche (relevée, prévue pour moins de S ou essayée seulement à moins de S, BUG-008), minimum, S illisible ; tableaux abîmés |
| `tests/domaine/courant-moteur-po.test.ts` | les 13 lignes d'exemples du PO sur cette règle, et le cas hors catalogue du BUG-008 ; 2 × 20 000 tirages (graine fixe) : jamais « ok » si une mesure moins exigeante est plus forte, jamais « non vérifié » avec des données complètes et cohérentes |
| `tests/domaine/helice-gourmande.test.ts` | hélice peut-être plus gourmande que celles des essais (BUG-007) : exemples du PO aux contrôles 4 et 8, hélice couverte ou non, courant prudent, plafond du pas, pas inconnu sous 2 pouces (BUG-022), dimensions inconnues, moteur sans essai, aucune hélice choisie et ordre des refus, essai sans courant lisible, ESC et batterie juste à la limite |
| `tests/domaine/pas-inconnu-revue.test.ts` | revue de BUG-022 : chaque « ok » de la Gemfan 1609-4 recalculé à part à l'ESC sur le catalogue, même réponse que la 1636-4, jamais « ok » à la décharge ; pas connu jamais plus sévère, moteurs au hasard ; aucun moteur dans le cas d'exception (essai sous 2 pouces qui s'arrête avant le S maximal) ; F1203 en 2S et 3S (041-18) ; cas limites aux deux contrôles (2 pouces pile, pas et pales inconnus, vol 3D, plusieurs batteries, moteur sans essai) |
| `tests/domaine/helice-trop-grande.test.ts` | hélice plus grande que celles prévues pour le moteur, sans essai (BUG-023) : limites de chaque taille, ordre des refus, alertes gardées, hélices sans diamètre, moteur du pilote, catalogue entier ; échoue si une taille du catalogue n'a pas de diamètre maximal. Avec essai (BUG-039) : exemples du PO, limite relevée par l'essai retenu le plus grand et bord compris, essais ignorés, vol 3D, palier redevenu orange, catalogue entier : aucun « ok » au-dessus, rien de changé jusqu'à la limite |
| `tests/domaine/whoop-helice-plus-grande.test.ts` | moteur de whoop sans essai (071) : limite de 31 et 40 mm des deux côtés, plusieurs tailles annoncées, texte et chiffres, alertes, palier et essais inchangés, diamètre inconnu demandé, exemple de S1 non couvert, les 9 moteurs concernés du catalogue avec toutes les hélices |
| `tests/ui/helice-trop-grande.test.tsx` | mêmes cas dans la vraie appli : risque visible sans appui, remarque une seule fois sous les OK, pièce corrigée, compte de la comparaison (BUG-023) ; moteur avec essai, hélice corrigée puis poussée saisie (BUG-039) ; whoop sans essai, de 31 à 40 mm : raison sans appui, chiffres et conseil au dépliage (071) |
| `tests/domaine/helice-petite.test.ts` | remarque « hélice petite pour ce moteur » (055) : seuil de chaque taille au centième, plus petite taille du moteur, diamètre ou taille inconnus, plusieurs batteries ; catalogue entier de 1S à 6S : seule la remarque s'ajoute, aucun niveau changé, aucune remarque avec l'hélice d'un essai ni quand moteur et hélice ont une taille commune ; 8 montages réalistes, dont des cas proches du seuil |
| `tests/ui/helice-petite.test.tsx` | même remarque dans la vraie appli : lue sans appui, aussi sans batterie choisie, le build devient quand même un quad ; rien avec une hélice de 5 pouces ; une seule fois avec deux batteries ; hélice et moteur saisis par le pilote (055) |
| `tests/domaine/compatibilite-catalogue.test.ts` | build 5 pouces 6S de vraies pièces du catalogue, variante sans repère KV, build commencé |
| `tests/i18n/textes-compatibilite.test.ts` | textes du PO identiques à `docs/besoins.md` et à la fiche 004 (textes réécrits et textes gardés), et à celle du BUG-007 ; chaque message et chaque donnée manquante s'affiche sans trou |
| `tests/domaine/compatibilite-revue.test.ts` | revue : 3,5 pouces, whoop tout-en-un (et ses variantes) et build volontairement mauvais, calculés à la main ; chaque champ abîmé un par un (jamais « ok », jamais d'alerte inventée ni masquée) ; 0,501 mm refusé ; B1 et I1 corrigés, leurs tests réactivés |
| `tests/domaine/decharge-palier.test.ts` | palier « non vérifié » de la décharge (062) : bornes de 80 et 100 % au millième d'ampère, type de batterie, taille d'hélice, chaque doute sur le courant garde l'orange, comptes dans les résultats, le résumé, la comparaison et la validation, catalogue |
| `tests/domaine/decharge-palier-revue.test.ts` | revue du 062 : sur le catalogue, « proche » exige un « ok » avec une batterie sans limite ; donnée aberrante jamais « ok » ni « proche » ; capacité et C entiers, jamais deux fois le même courant affiché sans « ok » |
| `tests/domaine/compatibilite-regles.test.ts` | contrôles 4, 5, 6 et 8 comparés à des règles réécrites à part, sur 50 000 builds (graine fixe, environ 4 s), palier de la décharge compris (062) : quantité de batteries, seconde ligne, tableaux sans plein gaz, à moins ou plus de S, contradictoires, avec une autre hélice, `s_max` du moteur, S de batterie inconnu et hélice incomplète (règles 3 et 4 du 038), essais seulement à moins de S (BUG-008), hélice plus gourmande (BUG-007), hélice trop grande avec ou sans essai (BUG-023, BUG-039), pas inconnu sous 2 pouces (BUG-022), hélice petite (055), whoop sans essai au-dessus de sa plus petite taille (071) ; échoue si un cas prévu n'est pas atteint |

Build d'essai : `tests/jeux/compatibilite.ts`, dont les 8 contrôles sont ok, à dérégler champ par champ. Pour chaque donnée lue, `NOMBRES_ILLISIBLES` (absente, null, NaN, infinie, négative, nulle, texte, objet) doit donner « non vérifié », sauf l'entraxe du VTX et le S minimum absent d'un moteur, qui ne manquent pas.

### Résultats du build (ticket 016)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/resultats.test.tsx` | vraie appli : résumé, builds de la maquette, style de vol, manques, prix, poussée saisie, explications, version diffusée, zones tactiles |
| `tests/ui/resultats-revue.test.tsx` | trois builds recalculés à la main (whoop, 3,5 et 5 pouces) dans les trois styles et sur les trois écrans ; saisies difficiles ; double appui et retour pendant une écriture ; pièce absente ou introuvable : aucun chiffre |
| `tests/ui/bloc-temps.test.tsx`, `src/ui/builds/resultats.test.ts` | textes à la place du temps ; arrondis du temps et du rapport ; ce qui est cité |
| `src/domaine/calcul/poussee-douteuse.test.ts` | seuils de l'avertissement sur une poussée saisie |
| `tests/i18n/textes-resultats.test.ts` | textes du PO mot pour mot (016 et 017) |

### Alertes dans les résultats (ticket 017)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/ui/builds/compatibilite.test.ts` | les 8 contrôles toujours retrouvés, ligne propre ou en attente de pièces, rappel, remarques réunies, sujet du KV |
| `tests/i18n/textes-compatibilite.test.ts` | découpage : visible + replié = texte exact pour chaque message du moteur ; un nouveau texte sans découpage prévu fait échouer le test ; le risque n'est jamais seulement au dépliage |
| `tests/ui/alertes.test.tsx` | vraie appli : build Vapor-D5 de la maquette, lecture et dépliage, rappel, changement de pièce, non vérifiés, sept rouges, pièces illisibles, zones tactiles |
| `tests/ui/alertes-revue.test.tsx` | 400 builds de vraies pièces au hasard, dont 200 à moitié vides, comparés au moteur : chaque contrôle une fois, risque visible, un non vérifié jamais vert ni OK ; même rappel dans les résultats et le résumé ; état des lignes quand une pièce change ; remarque d'un contrôle en attente visible sans appui, une seule fois |

### Comparer deux builds (ticket 018)
| Fichier | Ce qui est vérifié |
|---|---|
| `src/ui/builds/comparaison.test.ts` | compte des contrôles (le plus grave, puis tous les non vérifiés), style imposé sans toucher au build, « Non calculé » |
| `tests/ui/comparer.test.tsx` | vraie appli : entrées et choix, mêmes valeurs que les résultats dans les trois styles, style commun sans écriture, manques, phrase de sécurité, même dessin des deux côtés, ordre de lecture, noms fixes, zones tactiles, version diffusée ; réserve d'une poussée saisie pour d'autres pièces, ici et sous les pièces |
| `tests/ui/comparer-revue.test.tsx` | 40 paires de vraies pièces au hasard : tout est identique à l'écran des résultats, base inchangée ; jamais le même build des deux côtés ; build modifié ou supprimé entre-temps ; double appui ; poussée saisie à vérifier, dans la comparaison et le résumé, jusqu'à « La garder » |
| `tests/i18n/textes-resultats.test.ts` | textes `build.comparer.*` du PO, mot pour mot |

### Quads (ticket 020)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/quads.test.tsx` | vraie appli : validation (alertes, build vide, pièces introuvables, nom, date, double appui, pannes), fiche inchangée quand le catalogue ou le build change, pièces illisibles sans total, notes, renommer, date, suppression, liste, version diffusée, zones tactiles |
| `tests/quads/supprimer-quad.test.ts` | suppression réelle, en base et dans une nouvelle sauvegarde ; cycles gardés sans quad ; une panne à chaque écriture n'efface rien |
| `tests/i18n/textes-quads.test.ts` | textes `quad.*` du PO, mot pour mot |
| `tests/ui/remplacer-piece.test.tsx` | 022, vraie appli : remplacer, choisir, retirer, « Annuler » (tout revient ; deux appuis avant le redessin n'annulent qu'une fois), double appui, corriger ici sans toucher au catalogue, au build, à un autre quad ni à l'historique, divers, doublon d'ESC, pièces illisibles, pannes, historique (200 changements, même jour, lignes illisibles) |
| `tests/quads/changements.test.ts` | 022, en base : 9 rôles et divers, une ligne par geste, panne à chaque écriture, annuler deux fois sans effet |
| `tests/quads/changements-revue.test.ts` | 022, revue : 400 gestes au hasard avec totaux recalculés à part, « Annuler » à l'identique, panne à chaque écriture, quad supprimé, export puis import, dates à l'heure de Paris |
| `tests/ui/remplacer-piece-revue.test.tsx` | 022, revue, vraie appli : gestes croisés, doubles appuis, quad ou pièce changés pendant le choix, doublons de quatre rôles, prix incomplet, zones tactiles à 320 |
| `tests/ui/quads-revue.test.tsx` | revue : totaux de builds au hasard recalculés à part, fiche figée, export et import, gestes rapides, suppression pendant un renommage, pièce devenue illisible, noms et dates limites, 60 quads |
| `src/domaine/batteries/quad.test.ts` | ticket 029 : contrôle du nombre d'éléments d'une vraie batterie, ordre, abrégé au-delà de 6 |
| `tests/ui/batteries-quad.test.tsx` | ticket 029, vraie appli : alertes sur la fiche, page complète, choix, état changé pendant le choix, panne, associations gardées |
| `tests/domaine/batteries-quad-revue.test.ts` | revue du 029 : 8 000 quads du catalogue comparés à une règle réécrite et à un build ; 600 listes au hasard, rien de dangereux caché. Graine fixe |
| `tests/ui/batteries-quad-revue.test.tsx` | revue du 029 : batterie écartée écran ouvert, pièce retirée ou corrigée, deux quads par l'import, case bleue dans les deux thèmes, saisies gardées au retour dans l'appli. |
| `tests/ui/quads-relecture.test.tsx` | BUG-030 : relecture en échec sur les cinq écrans d'un quad, nom en cours de saisie gardé, autre quad, lot annulé par-dessus la fiche |
| `tests/ui/batteries-enlever-revue.test.tsx` | revue du 056 et du BUG-030 : enlever ne change que le lien (toute la base comparée), gestes au hasard à graine fixe comparés à un modèle, remise selon l'état au retrait (25 cas), appuis rapides, état périmé toujours signalé, autres écrans de batterie. |
| `tests/quads/valider-revue.test.ts` | revue : une panne à chaque écriture de la création ne laisse rien ; build changé pendant la validation |
| `tests/ui/delai-annuler.test.tsx` | 051 : pour chaque geste qui a un « Annuler », appui ignoré avant une seconde sans fermer la confirmation, tout revient après ; 6 s inchangées ; heure du téléphone reculée. Les autres tests passent la seconde par `passerDelaiAnnuler` (`lancer-appli.tsx`) |
| `tests/ui/quads-cycles-revue.test.tsx` | revue, avec le 026 : délai et lecture d’« Annuler » dans la confirmation ; quad créé, utilisé dans un cycle, supprimé, exporté et importé ; BUG-025 |
| `tests/ui/confirmation-pied.test.tsx` | BUG-025 : la confirmation au-dessus du bouton fixe de l'écran visible, au retour d'un autre et après plusieurs allers-retours ; place par défaut sans bouton ; BUG-026 : bouton qui suit la liste en police agrandie |
| `tests/ui/confirmation-police.test.tsx` | BUG-033 : police agrandie, la confirmation de la fiche batterie se pose sur le bouton fixe avec un texte court, texte entier lu ; « Annuler » inchangé ; échecs et valeur refusée entiers ; fermée au toucher avec un lecteur d'écran |
| `tests/ui/confirmation-police-revue.test.tsx` | revue de BUG-033 : « Annuler » vise le cycle du message ; écriture lente, autre fiche, liste ouverte pendant le message, scanner, police changée appli ouverte ; BUG-037, « -1 » juste après « +1 cycle » |
| `tests/ui/double-appui-charge.test.tsx` | BUG-037 : la ligne « Chargée » apparaît ou disparaît ; le bouton amené sous le doigt est sans effet une seconde, écriture lente et « Annuler » compris ; appui ignoré sans trace ; batterie non chargée, heure changée, autre batterie : réponse aussitôt |
| `tests/ui/double-appui-charge-revue.test.tsx` | revue de BUG-037 : deux batteries chargées à la suite, par le scanner, la liste ou directement, chaque vol compte ; charge changée ailleurs, écriture refusée, heure décalée : jamais bloqué |
| `tests/ui/confirmation-revue.test.tsx` | revue du 051 et de BUG-025 : place de la confirmation sur chaque écran à bouton fixe et dans les onglets ; « Annuler » avec deux messages qui se suivent, l'heure du téléphone changée, un lecteur d'écran |
| `tests/ui/police-agrandie-revue.test.tsx` | revue de BUG-026 et BUG-027 : place de la confirmation quand la police change appli ouverte, build vide ou introuvable ; hauteur, écart et chevron des lignes tactiles de Plus, de la fiche batterie et de la démonstration |

### Scanner et cycles (ticket 026)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/donnees/cycles-batterie.test.ts` | « +1 », « -1 » et « Annuler » sur une vraie base : bon cycle, charge remise, rien si l'état a changé ; ce que vaut chaque QR code |
| `tests/ui/scanner.test.tsx` | vraie appli, caméra simulée : code trouvé, étranger, inconnu, gonflée, illisible, autorisation, panne, lampe, ajout depuis une étiquette ; « Scanner » absent d'une liste vide, là dans tous les autres cas (057) |
| `tests/ui/textes-premiere-version-revue.test.tsx` | revue du 057 : D37 dans tous les textes qui parlent de stockage, « Scanner » qui suit la liste après un import ou une panne, taille et écart des trois boutons d'une batterie chargée. `it.failing` : remarque 1 du 057 |
| `tests/ui/cycle-batterie.test.tsx` | vraie appli : un appui un cycle, échecs, gonflée et retirée, lignes facultatives et sorties de la fiche ; BUG-028 : écriture lente, réussie ou en échec. `renderRouter` fige l'heure : l'avancer avec `jest.setSystemTime` |
| `tests/ui/ecriture-lente-revue.test.tsx` | revue de BUG-028, sur « +1 cycle » et « Noter un vol déjà fait » : écriture lente ou en échec, double appui, « -1 », « Annuler », heure changée, batterie supprimée ou devenue gonflée, valeur facultative refusée ou non écrite |
| `tests/ui/scanner-revue.test.tsx` | revue : gestes rapides, une seule caméra, lectures croisées, QR étrangers, 300 gestes au hasard, sorties de la fiche, index de la liste ; « Annuler » avec un lecteur d'écran, valeur refusée dite une seule fois, menu et « Scanner » ensemble ; « État » avec une valeur refusée ou une base en panne (BUG-024) |
| `src/ui/batteries/facultatifs.test.ts`, `dernierCycle.test.ts` | durée et tension lues ou refusées ; date du dernier cycle |
| `tests/ui/chaine-qr.test.tsx` | de la planche (025) à la fiche : chaque code imprimé, relu par `jsqr`, ouvre la bonne batterie ; gonflée, supprimée ; créée depuis une étiquette, puis réimprimée |
| `src/qr/couper-au-milieu.test.ts` | numéro long en tête de la fiche : début et derniers chiffres gardés |

### Résistance interne (ticket 028)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/resistance-interne.test.tsx` | vraie appli : saisie, total, dates, historique, courbe, suppression et « Annuler », pannes, gonflée et retirée, ligne de la fiche, retour en un appui |
| `tests/ui/resistance-revue.test.tsx` | revue : gestes rapides, état changé pendant la saisie, aucun jugement sur la valeur ; atelier entier exporté puis importé, avec quads, cycles et résistances |

### Accessibilité de tous les écrans (ticket 033)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/accessibilite.test.tsx` | chaque écran de `app/` et ses états utiles, vraie appli, en nuit police × 1 et en terrain police × 2 : contrastes, zones de 48, noms, rôles et états, icônes muettes, titre, texte tronqué lu en entier, couleur jamais seule, groupes de choix nommés (BUG-036), écart de BUG-034 |
| `tests/i18n/textes-lus.test.ts` | BUG-036 : le nom lu de « +1 cycle », « -1 » et « Voir ce build » commence par le texte affiché |
| `tests/ui/numero-insecable.test.tsx`, `src/ui/textes.test.ts` | BUG-035 : numéro insécable à l'écran ; ordinaire dans ce qui est lu, tapé, enregistré, exporté et imprimé ; loupe absente d'un petit écran en police agrandie |
| `tests/ui/numero-insecable-revue.test.tsx` | revue de BUG-035 : aucun signe invisible dans la base, le brouillon ni l'annonce d'un échec après modification |
| `src/ui/theme/agrandissement.test.ts` | BUG-035 : plafond des titres, ordre des tailles de × 1 à × 3,5 |
| `tests/ui/audit-accessibilite.ts` | les règles elles-mêmes, `auditer(racine, apparence)`, utilisables dans un autre test |
| `tests/jeux/ecrans.ts`, `atelier-complet.ts` | registre des écrans et téléphone rempli |

**Nouvel écran** : ajouter sa ligne dans `tests/jeux/ecrans.ts`, avec ses états vide, rempli, erreur et alerte. Sans elle, le premier test échoue. Jest ne calcule pas la mise en page : écarts, chevauchements et mots coupés se regardent sur captures, à 412 et à 320 police × 2.

### À propos (ticket 033a)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/a-propos.test.tsx` | vraie appli : ouvert depuis Plus, textes mot pour mot et dans l'ordre, sans appui ; nom et version de l'appli ; somme écrite par source égale au total ; pièces mesurées ; catalogue illisible ; iPhone sans promesse sur les données (BUG-001) ; ni prix ni site ; zones tactiles |
| `tests/ui/a-propos.test.tsx` | complété au 059a : phrase sur ML Kit, Android seulement, même avec les batteries cachées ; « Rien n'en part » n'existe plus |
| `tests/ui/glossaire.test.tsx` | ticket 058 : 18 entrées mot pour mot, coupe au premier « : », lecteur d'écran, batterie gonflée ; ligne de Plus dans les 16 combinaisons d'interrupteurs ; retour au build intact, par l'écran et par le téléphone ; place du lien ; deux appuis rapides, build disparu |
| `tests/ui/double-appui.test.tsx` | BUG-032 : deux appuis rapides sur chaque bouton ou ligne qui ouvre une page : une seule page, un seul retour ; deux lignes différentes vers la même saisie ; même page déjà ouverte plus bas. Nouvelle page : `router.navigate`, pas `push`, et une ligne dans la table `CAS` |
| `tests/ui/double-appui-revue.test.tsx` | revue de BUG-032 : deux boutons différents touchés très vite, la page affichée est celle de son adresse ouverte à neuf ; état illisible choisi depuis un quad ; deux batteries scannées à la suite, le cycle va à la seconde |
| `src/catalogue/sources.test.ts` | comptes par source, catalogue réel et d'essai, pièces retirées écartées |

### Licences (tickets 054a et 054b)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/outillage/licences.test.ts` | `scripts/licences.mjs` lancé sur un petit projet d'essai (`tests/jeux/licences.ts`) : résultat, même fichier sous Windows et Linux, un essai par cas d'échec, dont les auteurs et licences cités en commentaire, contrôle avant publication |
| `src/licences/licences.test.ts` | fichier livré : chaque entrée complète, mentions attendues, rien du développement ; paragraphes : mots d'origine exacts pour tous les textes |
| `tests/ui/licences.test.tsx` | vraie appli : depuis « À propos » et retour, double appui, un rang par entrée, chaque texte affiché mot pour mot, zones tactiles, textes de la fiche |
| `tests/outillage/licences-android.test.ts` | 054b : relevé des parties natives sur un projet d'essai (`tests/jeux/releve-android.ts`) : résultat, un essai par cas d'échec, refus de `licences:publication` ; concordance de l'arbre et de l'APK, licence propre à chaque module ; 063 : empreinte absente, illisible, d'un autre APK ou d'un autre arbre, refusée sans rien écrire |
| `tests/outillage/construire-android.test.ts` | 063 : `scripts/construire-android.mjs` avec un faux `gradlew` : options données à Gradle, APK et AAB, fichiers acceptés par le relevé, arbre d'un build avec l'APK d'un autre refusé, rien d'utilisable après un build raté, autres fichiers du dossier gardés, sortie qui ramène dans le dépôt par un lien refusée, plusieurs APK refusés, demandes refusées avant de construire |
| `tests/outillage/premier-build-revue.test.ts` | 054b : liste exacte des autorisations retirées, aucune fonction qui en a besoin dans notre code, aucun verrou d'éveil dans la partie Android d'`expo-notifications` |

La conformité de `licences.json` au vrai export se vérifie avec `npm run licences:verifier`, en CI après la construction. Celle de `licences-android.json` demande un APK : `npm run licences:android` (`docs/premier-build-android.md`, §6), puis `git diff` ; ce contrôle n'est pas en CI. Le vrai Gradle n'est lancé par aucun test : la commande `android:construire` se vérifie sur le poste de build (fiche 063).

### Poids pesé et photo d'un quad (ticket 021)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/domaine/pesee.test.ts`, `tests/ui/quads-pesee.test.tsx` | écart, avertissement « avec batterie », « À vérifier », saisies refusées, liste |
| `tests/photos/photos.test.ts`, `jpeg.test.ts`, `tests/ui/quads-photo.test.tsx` | copie sans métadonnées, retrait et « Annuler », nettoyage, autorisations, pannes ; 053 : vraies photos comparées à une sauvegarde, avant et après un import |
| `tests/ui/quads-pesee-remplacement.test.tsx` | avec le 022 : chaque changement de pièce et son « Annuler », ordre de la fiche, suppression, sauvegarde |
| `tests/photos/photos-revue.test.ts` | revue : import en panne à chaque écriture, appli tuée, téléphone plein, fichiers hostiles, 20 photos, gestes au hasard, métadonnées |
| `tests/ui/photos-rappels-revue.test.tsx` | revue, avec le 027b : « Annuler » en échec répété, import pendant le bandeau, photos et rappels ensemble |
| `tests/quads/pesee-revue.test.ts` | revue : écart et avertissement recalculés à part, « À vérifier » comparé à un modèle, export et import |

### Version diffusée (tickets 019, 023, 030, 060)
| Fichier | Ce qui est vérifié |
|---|---|
| `tests/ui/version-diffusee.test.tsx` | `__DEV__` faux et vrais interrupteurs, pour les quatre fonctions visibles et trois cas où une ou plusieurs sont cachées de nouveau : toutes les adresses de `app`, onglets, rappels au lancement, textes des écrans, menus et questions ; parcours complet du calculateur. Un nouveau texte partagé qui parle d'une autre fonction doit être ajouté à sa liste. `__DEV__` n'est permis que dans trois fichiers |
| `tests/ui/version-diffusee-revue.test.tsx` | revue : premier lancement sans demande ni rappel, build, quad, batterie et relance d'une traite avec les retours, sauvegarde ouverte (Plus, adresses, rappel touché), consignes de besoins §6.6 affichées |
| `tests/ui/parcours-atelier.test.tsx` | ticket 023, `__DEV__` faux : build validé, fiche complétée, remplacement et « Annuler », pesée, photo, notes, relances, suppression |
| `tests/ui/parcours-batteries.test.tsx` | ticket 030, `__DEV__` faux : série, planche relue par un décodeur, scan, cycles, charge, lot, rappel touché, gonflée, retirée, quad associé, relances |
| `tests/ui/parcours-changement-appli.test.tsx` | ticket 060 : export dans Expo Go, puis import dans une appli neuve, `__DEV__` faux, autre dossier et autre forme de manifeste ; toutes les tables, photo, rappels, nouvel export |
| `tests/ui/parcours-changement-appli-revue.test.tsx` | revue, `__DEV__` faux : fichier abîmé, trop récent, import interrompu à la dernière table ; tables, photo et rappels intacts, aussi après une relance ; rappel de sauvegarde, appli vide et notifications refusées |
| `src/fonctions.test.ts` | fonctions visibles dans une version diffusée : toutes |
