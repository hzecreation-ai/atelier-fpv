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
