# 033 — Finitions du MVP

> **Validé par le porteur le 2026-12-25** : maquette de l'écran « À propos ».

- Taille : M — Écran : oui
- Dépend de : 019, 023, 030, 031, 032. BUG-001 avant toute version diffusée.
- Statut : **033a terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** ; points 2 à 4 **à faire**.

| Partie | Contenu | Dépend de | Statut |
|---|---|---|---|
| **033a** | point 1, écran « À propos » | 013 | terminé |
| **033** (reste) | points 2 à 4, relecture, accessibilité et parcours complet | 019, 023, 030, 031, 032, BUG-001 | à faire |

## But
Dire d'où viennent les chiffres et jusqu'où leur faire confiance, puis vérifier l'appli entière en conditions réelles.

Références : `docs/design/maquettes-031-033.md` §6.2, §6.3, §7.3 et §9 ; `docs/besoins.md` §3 et §6.6 ; `identite.md` §3.2.

## Dans ce ticket
1. Écran « À propos », depuis l'onglet Plus. **(033a)**
2. Relecture de tous les textes de `fr.json`.
3. Contraste, taille des zones tactiles, police agrandie, lecteur d'écran, sur chaque écran.
4. Parcours complet sur le téléphone du porteur.

Un défaut trouvé aux points 2 à 4 est corrigé ici s'il tient en quelques lignes ; sinon il devient un bug.

## Règles
- **Avertissements visibles en entier**, sans dépliage : `apropos.estimations.securite`, `apropos.batteries.rappels` et `glossaire.batterie_gonflee`.
- **Nombres calculés** depuis le catalogue embarqué, par type de source. Les pièces mesurées par l'équipe ont leur phrase, seulement s'il y en a. Catalogue illisible : texte général, sans nombre.
- **Aucun mot « acheter », aucun prix, aucun lien de boutique** dans « À propos » (D20).
- **`apropos.donnees.texte`** (texte remplacé au 059) n'est vrai que si BUG-001 est corrigé, sur Android et sur iPhone. Sinon la phrase est retirée de toute version diffusée.
- **Licences** des bibliothèques et de la police : l'architecte dit ce qui doit être affiché ; s'il faut un écran, il passe par une maquette et un ticket à part, avant la publication.

## Textes
`apropos.*`, §7.3 de la maquette, mot pour mot. `glossaire.batterie_gonflee` : besoins §6.6.

## Critères d'acceptation

### 033a, vérifiés par des tests
- [x] Version affichée : celle de l'appli, sans valeur recopiée.
- [x] La somme des pièces par source est égale au total, avec le catalogue réel et avec un catalogue d'essai contenant une pièce mesurée.
- [x] Aucune pièce mesurée : pas de phrase « 0 pièce ».
- [x] Catalogue illisible : la section reste, sans nombre, et l'écran s'ouvre.
- [x] Les trois avertissements sont affichés sans appui.
- [x] Toute clé utilisée existe dans `fr.json` ; aucun texte en dur.
- [ ] Zones tactiles ≥ 48 × 48 (vérifié) ; l'export Android + iOS passe (vérifié) ; `npm run verifier` : suite complète à lancer par la QA.

### Reste du 033 : relecture des textes, notée dans cette fiche
- [ ] Tutoiement, français simple, aucun terme technique inutile, aucun mot « acheter » (D20).
- [ ] Aucune promesse : ni « garanti », ni « sans risque », ni « compatible » affirmé sans contrôle.
- [ ] Textes de sécurité batterie identiques à `docs/besoins.md` §6.6 et à la maquette.
- [ ] Une donnée absente s'affiche partout « Donnée manquante » ou « Non vérifié ».

### Reste du 033 : vérifiés sur le Galaxy S25 Ultra
- [ ] Parcours complet, en mode avion : créer un build, le comparer, le valider en quad, ajouter une batterie, imprimer et scanner son QR, « +1 cycle », sauvegarder, importer.
- [ ] Chaque écran en plein soleil, mode terrain : textes et états lisibles. Fait par le porteur ; sinon « Non vérifié ».
- [ ] Chaque écran avec la police au maximum et avec TalkBack : rien de coupé, rien d'inaccessible.
- [ ] Captures de « À propos », nuit et terrain, jointes pour le porteur.
- [ ] iPhone : essayé, ou « Non vérifié sur iPhone » écrit ici.

## Hors périmètre
Version installable et publication, fiche du Play Store, politique de confidentialité, relecture par un pilote expérimenté (avant la publication publique), nouvelle fonction.

## Réalisation du 033a (2026-12-26)
Branche `feature/033a-a-propos`. Statut : **en revue**.

- **Écran** `app/(onglets)/plus/a-propos.tsx`, ouvert par la dernière ligne du premier groupe de Plus. Il garde la barre d'onglets, comme la planche.
- **Nombres** : `src/catalogue/sources.ts`. Aujourd'hui 1 113 pièces, 795 et 318. Le catalogue est celui déjà lu par `usePieces`.
- **Nom, version, icône** : lus dans la configuration de l'appli (`expo-constants`, déjà installé) et dans `assets/images/icon.png`. Rien n'est recopié.
- **Textes** : §7.3 de la maquette et besoins §6.6, comparés mot pour mot par un test.

### Choix faits le 2026-12-26
1. **« Tes données » sur Android seulement.** BUG-001 est corrigé pour Android, ouvert pour l'iPhone, où la base peut partir dans iCloud. Sur iPhone, la section entière est absente. À rétablir dans `a-propos.tsx` avec la correction de BUG-001, pas avant.
   - Le réglage de BUG-001 n'agit pas dans Expo Go : la phrase est vraie dans une version installée, pas garantie pendant les essais. Manifeste final à contrôler au premier build.
   - Transfert direct vers un nouveau téléphone : lancé par le pilote, donc compatible avec « sans que tu le décides ».
2. **Pas de titre « À propos » dans la page**, comme sur la planche : le nom de l'appli en tient lieu. `apropos.titre` nomme la ligne de Plus.
3. **Pièces retirées non comptées** : le total est celui que montre le catalogue. Il n'y en a aucune aujourd'hui.
4. **« Voir le catalogue »** suit l'interrupteur `calculateur`, comme l'écran qu'il ouvre. Dans le catalogue, « Plus » ramène à Plus ; le geste de retour ramène à « À propos ».
5. **« À propos » est toujours visible**, même dans une version diffusée où les autres fonctions sont cachées.

### Licences à afficher avant la publication (pas d'écran ici)
Relevé du 2026-12-26 sur les fichiers installés et sur le contenu réel de l'export Android et iOS : 68 paquets JavaScript embarqués. Les outils de construction et de test n'y sont pas.

| Licence | Paquets | À afficher |
|---|---|---|
| MIT | 67, dont Figtree pour son code : React, React Native, Expo et ses modules, i18next, react-i18next, zod, qrcode, react-native-svg, react-native-screens, react-native-safe-area-context, datetimepicker, vector-icons, leurs dépendances | mention de copyright et texte de la licence, pour chacun |
| ISC | 1 : `@ungap/structured-clone` | mention de copyright et texte |
| SIL OFL 1.1 | la police Figtree (`LICENSE_FONT`) | « Copyright 2022 The Figtree Project Authors » et texte de la licence |

- **Sans fichier de licence installé**, MIT d'après leur `package.json` : `expo-router`, `standard-navigation`, `@react-native/asset-utils`, `@react-native/js-polyfills`, `@react-native/normalize-colors`, `@react-native/virtualized-lists`. Mention de copyright à chercher à la source.
- **Police d'icônes MaterialCommunityIcons** : le fichier installé ne couvre que le code de react-native-vector-icons (MIT, Joel Arvidsson), pas la police. Licence à vérifier à la source.
- **Parties natives non relevées** : par exemple la lecture de QR d'expo-camera utilise ML Kit et CameraX (Google). À relever sur le premier build.
- **Suite proposée** : liste produite automatiquement à partir de l'export, écran « Licences » avec maquette, dans un ticket à part avant la publication. À confirmer par l'architecte.

### Comment tester
`npx jest tests/ui/a-propos src/catalogue/sources`. Sur le téléphone : Plus, puis À propos.

### Vérifications
Tests ciblés, types, lint, export Android et iOS : verts. Neuf contre-épreuves, toutes détectées. Captures web à 412 et à 320 police × 2, nuit et terrain : rien de coupé dans l'écran.
Suite complète non lancée (QA). **Non vérifié sur appareil**, ni avec TalkBack. **Non vérifié sur iPhone.**

## Revue + QA du 033a (2026-12-26)

**Verdict : vert pour le code. Une phrase validée est inexacte (I1) : à trancher par le PO avant toute version diffusée.** Relu : f90993b, réuni avec `develop` (1ff2352). Code de production non modifié.

### Bloquant
Aucun.

### Important
**I1 — « Un chiffre non publié reste « Donnée manquante » » n'est pas toujours vrai.** 79 pièces du catalogue montrent un nombre d'éléments maximal **déduit** par l'équipe (réserve `s_max_deduit`), et leur fiche le dit. L'écran suit la maquette mot pour mot : c'est le texte qui est à revoir. Proposition : « Un chiffre non publié reste « Donnée manquante » ; s'il est déduit, la fiche le dit. » À changer dans la maquette §7.3 et dans `fr.json`.

### Mineur
- **M1** — Calculateur caché, le lien vers le catalogue disparaît, mais le texte dit encore « ouvre sa fiche pour la voir », et le pilote n'a aucune fiche à ouvrir. Sans effet si la première version diffusée montre le calculateur.
- **M2** — `expo-camera` embarque ML Kit (Google) pour lire les QR. À ma connaissance, ML Kit envoie à Google des mesures d'usage, sans les images : **à vérifier à la source** avant la fiche du Play Store et la politique de confidentialité. La phrase de l'écran parle des données du pilote : elle reste vraie.

### « Rien n'en part sans que tu le décides »
| Sortie possible | Constat |
|---|---|
| Copie automatique d'Android | coupée (`allowBackup: false`, BUG-001). Sans effet dans Expo Go ; manifeste du premier build à contrôler |
| Lien vers une source | ouvert par un appui, dans le navigateur ; seule l'adresse de la page est transmise |
| Sauvegarde, planche de QR | partage ou impression lancés par le pilote |
| Notifications | locales ; aucune fonction « push » appelée |
| Autre envoi | aucun appel réseau dans `app/` ni `src/`. Une bibliothèque envoie, elle, des mesures techniques sur Android : ML Kit (059) |
| iPhone | section absente, vérifié |

### Vérifié
- **Nombres**, recomptés à part dans les fichiers : 1 113 pièces, 795 et 318, aucune retirée, version 2026.12.24. Version de l'appli : 0.1.0. Toutes les pièces ont une date et une adresse.
- **Cas particuliers** : catalogue illisible, base du pilote illisible (les nombres restent), pièce mesurée, pièce retirée.
- **Textes** identiques à la maquette et aux besoins ; les trois avertissements visibles sans appui, jamais tronqués.
- **Retour** vers Plus : depuis l'écran, depuis un lien direct, et depuis le catalogue ouvert par « Voir le catalogue ».
- **Accessibilité** : zones de 48, titres déclarés, logo muet. Captures relues à 412 et à 320 police × 2, nuit et terrain : rien de coupé dans l'écran.
- **`jetons.ts`** : une constante ajoutée, `LOGO`, utilisée par ce seul écran. Aucune valeur existante ne change.

### Tests
- Types, lint sans cache : 0 erreur. **203 suites, 8 217 tests verts**, en six parts. `expo-doctor` 20/20, export Android et iOS réussi, dossier supprimé.
- **Aucun test ne dépend du nombre de pièces.** Un seul supposait qu'aucune pièce n'est mesurée par l'équipe : corrigé.
- Ajoutés dans `a-propos.test.tsx` : pièce retirée et base illisible, lien direct en version diffusée, retour depuis le catalogue, logo et textes non tronqués.
- **Contre-épreuves : 12 sur 12 détectées**, code restauré.

### Non vérifié
Appareil Android, TalkBack, iPhone, CI (pas de dépôt distant). Captures faites par le développeur, non refaites.

### Suites données (2026-12-26)
- **I1** : corrigé. Texte retenu : « Un chiffre non publié reste « Donnée manquante » ; s'il est déduit, la fiche le dit. »
- **M1** : laissé, le cas n'existe que dans une version diffusée sans le calculateur. Clos au 019 : le calculateur est visible.
- **M2** : vérifié à la source par l'architecte. ML Kit envoie bien des mesures à Google sur Android, avec un identifiant d'installation, sans l'image ni le contenu du code. La phrase « Rien n'en part sans que tu le décides » pouvait tromper : remplacée au **059**, avant toute distribution.
- **Licences** : écran, liste automatique et relevé natif au **054**, avant toute distribution.

## Revue + QA du point 3, accessibilité (2026-12-26)

**Verdict : vert, avec réserves.** Aucun défaut bloquant. Contrastes et tailles de zones conformes partout ; quatre fiches ouvertes, deux de gravité moyenne. **Non vérifié sur appareil**, ni avec TalkBack, ni sur iPhone.

### Écrans et états contrôlés
52 écrans, 124 états, licences comprises depuis la seconde passe. Hors tableau : les quatre cadres `_layout` et `app/index.tsx`, qui renvoie au premier onglet. Chaque état est contrôlé par un test, et capturé en nuit et en terrain, à 412 police × 1 et à 320 police × 2.

| Fichier de `app/` | États | Lesquels |
|---|---|---|
| `(onglets)/atelier` | 3 | rempli ; vide ; erreur |
| `(onglets)/batteries` | 5 | rempli, dont gonflée ; rappels coupés, tri ouvert ; menu ; vide ; erreur |
| `(onglets)/builds` | 3 | rempli ; vide ; erreur |
| `(onglets)/plus/index` | 1 | rempli |
| `(onglets)/plus/a-propos` | 1 | rempli |
| `(onglets)/plus/licences/index` | 1 | rempli |
| `(onglets)/plus/licences/[cle]` | 3 | nom le plus long ; sans mention de copyright ; plusieurs textes |
| `(onglets)/plus/glossaire` | 1 | rempli |
| `(onglets)/plus/catalogue` | 4 | rempli ; recherche ; recherche sans résultat ; pièces du pilote illisibles |
| `(onglets)/plus/rappel` | 3 | rempli ; rappels coupés ; erreur |
| `(onglets)/plus/sauvegarde` | 4 | rempli ; rappels coupés ; vide ; erreur |
| `batteries/ajouter` | 4 | erreurs ; série ; abandon ; erreur |
| `batteries/marquer/[sens]` | 3 | charger ; stocker, rien de coché ; vide |
| `batteries/planche/index` | 2 | rempli ; vide |
| `batteries/planche/apercu` | 2 | rempli ; vide |
| `batteries/scanner` | 4 | viser ; autre code ; étiquette inconnue ; caméra refusée |
| `batteries/[id]/etat` | 5 | bonne ; à surveiller ; gonflée ; gonflée, question ; illisible |
| `batteries/[id]/index` | 6 | cycle noté ; à surveiller ; gonflée ; retirée ; menu ; gonflée, suppression |
| `batteries/[id]/modifier` | 1 | rempli |
| `batteries/[id]/resistance/ajouter` | 2 | erreur ; par élément |
| `batteries/[id]/resistance/index` | 3 | mesure ouverte ; vide ; gonflée |
| `build/[id]/ajouter/[role]` | 1 | erreurs |
| `build/[id]/choisir/[role]` | 2 | pièce en place ; sans résultat |
| `build/[id]/comparer/index` | 1 | rempli |
| `build/[id]/comparer/[autre]` | 2 | alerte rouge ; incomplet |
| `build/[id]/divers` | 2 | erreurs ; modifier |
| `build/[id]/glossaire` | 1 | rempli |
| `build/[id]/index` | 7 | complet ; alerte rouge ; incomplet, poussée à vérifier ; vide ; pièce introuvable ; menu ; suppression |
| `build/[id]/origine` | 2 | complet ; incomplet |
| `build/[id]/piece/[piece]` | 1 | corrigée |
| `build/[id]/poussee` | 2 | erreur ; douteuse |
| `build/[id]/resultats` | 4 | complet ; alerte rouge ; incomplet, poussée à vérifier ; vide |
| `build/[id]/valider` | 3 | alerte rouge ; pièce introuvable ; nom manquant |
| `catalogue/ajouter` | 1 | erreurs |
| `catalogue/mes-pieces` | 3 | rempli ; vide ; erreur |
| `catalogue/modifier/[id]` | 3 | pièce corrigée ; pièce du pilote ; châssis |
| `catalogue/piece/[id]` | 2 | corrigée ; pièce du pilote |
| `catalogue/[categorie]` | 2 | filtre ouvert ; sans résultat |
| `demonstration` | 1 | rempli |
| `quad/[id]/ajouter/[role]` | 1 | vide |
| `quad/[id]/batteries/choisir` | 1 | rempli, dont gonflée |
| `quad/[id]/batteries/index` | 1 | rempli, dont gonflée |
| `quad/[id]/choisir/[role]` | 1 | remplacer |
| `quad/[id]/corriger/[piece]` | 1 | erreur |
| `quad/[id]/divers` | 2 | erreurs ; corriger |
| `quad/[id]/historique` | 1 | rempli |
| `quad/[id]/index` | 5 | pesé, batterie gonflée ; sans pièce ; pièce et photo abîmées ; photo ; suppression |
| `quad/[id]/notes` | 1 | rempli |
| `quad/[id]/pesee` | 3 | écart ; avec la batterie ; erreur |
| `quad/[id]/piece/[piece]` | 2 | moteur ; illisible |
| `quad/[id]/voir/[voir]` | 1 | rempli |
| `sauvegarde/importer` | 3 | pertes ; refus ; bilan |

Le registre est dans `tests/jeux/ecrans.ts`. **Un écran ajouté à `app/` sans sa ligne fait échouer `tests/ui/accessibilite.test.tsx`.**

États vus seulement par d'autres tests, sans capture ici : panne de la caméra, export incomplet, série ajoutée, import en cours. « Bilan » de l'import : réussi sous Jest ; la capture montre l'échec, le navigateur n'ayant pas le dossier des photos.

### Résultats
| Sujet | Résultat |
|---|---|
| Contraste | conforme. Plus faible texte : 6,4:1 en nuit, 6,7:1 en terrain, pour 4,5 demandés ; icônes au-dessus de 3:1. Dessins vectoriels et image de la caméra non mesurés |
| Zones d'appui | toutes ≥ 48 × 48. Écarts inférieurs à 8 : BUG-034 |
| Coupé, recouvert, inaccessible | tout s'atteint en défilant, fenêtres comprises. Confirmation en police × 2 : BUG-033. Mots coupés : BUG-035, onglets : BUG-031 |
| Couleur seule | jamais : chaque état a son icône et son mot |
| Lecteur d'écran, d'après le rendu | nom, rôle et état partout ; icônes muettes ; texte tronqué toujours lu en entier. Détails : BUG-036 |

### Corrigé dans cette passe
- Titre manquant pour le lecteur d'écran : écrans vides, erreurs de lecture (`EtatVide`) et aperçu de planche vide. Rien ne change à l'œil.

### Bloquant
Aucun.

### Important
- **BUG-033** : à 320 et police × 2, la confirmation recouvre le compteur et « +1 cycle ».
- **BUG-034** : zones d'appui qui se touchent, dont « Choisir » et « Retirer du build ».

### Mineur
- **BUG-035** : mots et numéros coupés en deux en police × 2.
- **BUG-036** : groupes de choix sans nom, erreur de lecture non annoncée.
- Écran de scan, police agrandie, après un mauvais QR code : plus de titre. Choix déjà fait, la place va à l'image. Exception inscrite dans le registre, comme l'écran de démonstration.
- À 320 et police × 2, le crayon du nom d'un build long sort de 10 du bord. Vu dans le navigateur, probablement pas sur un téléphone : à regarder pendant l'essai.

### Contre-épreuves
Six, toutes détectées, code restauré : écran retiré du registre, titre sans rôle, zone tactile à 40, texte secondaire trop pâle, icône lue, état qui ouvre un autre écran.

### Tests
Tests ciblés : 28 suites, 993 tests verts, dont 248 pour l'accessibilité (7 reproducteurs `it.failing`, essayés avec une correction temporaire : tous le signalent). Types et lint : 0 erreur. **Suite complète, export et `expo-doctor` non lancés.**

### Limites du contrôle automatique
Jest ne calcule pas la mise en page : largeurs, écarts, chevauchements et mots coupés viennent des captures dans un navigateur, à refaire à la main. L'ordre de lecture et le retour du focus après une fenêtre ne sont vérifiés qu'au téléphone.

### Seconde passe, après BUG-033 à BUG-036 (2026-12-26)
**Verdict : vert.** Détail dans chaque fiche. « À propos » modifié et les deux écrans de licences ajoutés : aucun défaut, rien de coupé ; seules des adresses web et des noms de paquets se coupent à 320 en police × 2. Captures refaites et regardées pour les écrans changés, aux deux largeurs et dans les deux thèmes. Trouvé en plus : BUG-037, qui existait avant.

### Essai sur le Galaxy S25 Ultra (15 minutes au plus)
À préparer : deux batteries chargées avec leur étiquette, une gonflée, un build complet.

**1. Police et affichage au maximum, 5 min**
- [ ] Barre du bas : « Batteries » et « Atelier » en entier (BUG-031).
- [ ] Batterie chargée, « +1 cycle » : le compteur et le bouton restent visibles, le message est en bas. Puis « Annuler » : le cycle part (BUG-033).
- [ ] « B-07 », en haut de la fiche et dans la liste : ni carré, ni espace autour du trait (BUG-035).
- [ ] Une batterie, Caractéristiques, puis Plus, Sauvegarde : titres entiers. Catalogue : « Nom ou marque » entier (BUG-035).
- [ ] Un build au nom long : crayon entier. Ses résultats : le grand rapport tient sur une ligne.

**2. TalkBack, police normale, 6 min**
- [ ] Onglet Batteries, balayer vers la droite : l'ordre suit l'écran, la gonflée est dite « Gonflée : ne plus utiliser », « B-07 » est lu normalement.
- [ ] « +1 cycle » et « -1 » : compris à l'oreille. Le message est lu une seule fois, « Annuler » s'atteint sans se presser, un double appui sur le texte ferme le message (BUG-033, BUG-036).
- [ ] « Tri : état » ouvert, puis Plus, Apparence : on sait ce qu'on choisit, et le nom n'est pas lu deux fois (BUG-036).
- [ ] Menu « … », Supprimer, puis Annuler : la lecture reste dans la fenêtre, puis revient sur « … » ou tout près.

**3. Plein soleil, mode terrain, police normale, au doigt, 4 min**
- [ ] Batteries, une fiche, les résultats d'un build : textes gris et couleurs d'état lisibles.
- [ ] Deux batteries chargées à la suite, d'une seule main : scanner, « +1 cycle », « Scanner la suivante », « +1 cycle ». Les deux vols comptent (BUG-037).
- [ ] « Marquer chargée », attendre, puis deux appuis très rapides tout en bas de « +1 cycle », à gauche : un seul cycle de plus, il reste noté (BUG-037).
- [ ] Toucher « Ajouter », puis la première batterie de la liste : aucun appui ne part à côté (BUG-034).

Seulement s'il reste du temps : TalkBack, Ajouter une batterie, tout vider, Enregistrer : l'erreur est lue. Voice Access : « appuie sur Voir ce build ».
