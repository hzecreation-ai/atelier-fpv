# 019 — Rendre visible le calculateur

- Taille : S — Écran : oui — US : CAL-1 à CAL-6, CAT-1, CAT-2
- Dépend de : 015, 016, 017, 018, 045.
- Branche : `feature/019-calculateur-visible`
- Statut : **terminé** (2026-12-26), revue + QA verte, fusionné dans `develop` en local — **Non vérifié sur appareil** : critères du Galaxy encore ouverts

## But
Dans une version diffusée, le pilote compose un build, lit ses résultats et ses alertes, et compare deux builds. Rien ne mène aux fonctions encore cachées (atelier, batteries, sauvegarde), et rien ne les promet.

Dans Expo Go, rien ne change : toutes les fonctions y restent visibles (ADR 0010).

## Avant toute diffusion réelle
**`sauvegarde` doit être rendue visible avant, ou en même temps.** Sinon le pilote enregistre des builds et des pièces qu'il ne peut pas sauver (fiche 031). Ce ticket ne la change pas.

Attention : les textes de la sauvegarde parlent des batteries et des quads (`sauvegarde.contenu`, `sauvegarde.export.rien`, `sauvegarde.export.aide`), et un import peut préparer des rappels. La combinaison « calculateur + sauvegarde » n'est donc pas prête telle quelle.

**Décision du chef de projet (2026-12-26)** : les quatre fonctions seront diffusées **ensemble**. Rien n'est diffusé tant que `sauvegarde` est cachée ; elle sera rendue visible après le 032 et l'essai sur le téléphone.

## Critères d'acceptation

### Vérifiés par des tests
- [x] Version diffusée : `calculateur` visible, `atelier`, `batteries` et `sauvegarde` cachés.
- [x] Onglets Builds et Plus ; l'appli s'ouvre sur Builds.
- [x] Chaque adresse de l'appli, lue dans le dossier `app` : un écran caché mène à un écran visible, jamais vide.
- [x] Aucun texte, bouton ou aide ne promet une fonction cachée, y compris dans les menus et les questions.
- [x] Batteries cachées : aucun rappel préparé au lancement.
- [x] Même contrôle pour les combinaisons suivantes : + atelier, + batteries, + sauvegarde.
- [x] Parcours complet : premier lancement, pièce ajoutée, build de neuf pièces, résultats, copie avec une alerte, comparaison, relance.

### À essayer sur le Galaxy S25 Ultra
Dans Expo Go, toutes les fonctions sont visibles : les quatre premiers essais y sont possibles, les trois derniers demandent une version installable.
- [ ] Mode avion : créer un build de neuf pièces, lire ses résultats, ouvrir « D'où viennent ces chiffres ? ».
- [ ] Remplacer le châssis par un trop petit : l'alerte s'affiche, l'enregistrement reste possible.
- [ ] Dupliquer, changer une pièce, comparer, changer le style de vol.
- [ ] Fermer complètement l'appli, la rouvrir : builds et pièces sont là. Mêmes écrans en police maximale et en mode terrain.
- [ ] Version installable : deux onglets seulement, ouverture sur Builds, aucune demande d'autorisation (caméra, photos, notifications).
- [ ] Version installable : supprimer un build, retirer une pièce, lire « À propos » : ni quad, ni rappel, ni sauvegarde.
- [ ] Version installable : temps du premier lancement et du premier affichage du catalogue.

## Réalisation (2026-12-26)
- `src/fonctions.ts` : `calculateur: true`.
- **Ce qui fuyait, corrigé** :

| Où | Fonction cachée promise | Correction |
|---|---|---|
| Question de suppression d'un build | « Tes fiches quad ne changent pas. » | `build.supprimer.question_sans_quad` |
| Correction ou modification d'une pièce utilisée | même phrase | `perso.corriger.effet_sans_quad` |
| Retrait d'une pièce du pilote | « Les builds et les quads… » | `perso.retirer.aide_sans_quad` |
| « À propos » | « Les rappels de l'appli… » | phrase absente sans les batteries ; celle sur la batterie gonflée reste |
| Lancement de l'appli | rappels préparés auprès du téléphone | seulement si les batteries sont visibles |
| Suppression d'un quad (atelier sans batteries) | « tes batteries restent », cycles | `quad.supprimer.question_sans_batterie` |
| Fiche quad (029), sans batteries | « Mes batteries pour ce quad », « Choisir les batteries » | section absente, même si des batteries sont déjà associées |
| `quad/[id]/batteries` et `/choisir` (029) | s'ouvraient par leur adresse, même avec le calculateur seul : absents de `app/_layout.tsx` | déclarés, visibles seulement avec l'atelier et les batteries |
| Photo d'un quad (sans sauvegarde) | « quand tu fais une sauvegarde » | `quad.photo.aide_sans_sauvegarde` |

- **Rien à corriger** : « Valider en quad » (menu, résultats, adresse), onglets, lignes de Plus, scanner, adresses directes.
- **Rien à corriger dans le 027c** : le lot et l'écran ouvert par un rappel étaient déjà gardés.
- **M1 du 033a** : clos. Le texte « ouvre sa fiche pour la voir » n'était faux que sans le calculateur, cas qui n'existe plus.

### Textes, acceptés tels quels par le chef de projet le 2026-12-26
Ce sont les textes validés, moins la phrase sur la fonction cachée. Ajoutés aux tableaux des maquettes 013 à 015 et 020 à 022.

| Clé | Texte |
|---|---|
| `build.supprimer.question_sans_quad` | Supprimer « {nom} » ? C'est définitif. |
| `perso.corriger.effet_sans_quad` | Utilisée dans {n} build : ses calculs suivront. / Utilisée dans {n} builds : leurs calculs suivront. |
| `perso.retirer.aide_sans_quad` | Elle ne sera plus proposée. Les builds qui l'utilisent la gardent. |
| `quad.supprimer.question_sans_batterie` | Supprimer la fiche de « {nom} », avec ses notes, sa photo et son historique ? C'est définitif. Tes builds restent. |
| `quad.photo.aide_sans_sauvegarde` | L'appli garde sa propre copie, sur ton téléphone. |

Ces variantes ne servent plus une fois toutes les fonctions visibles : à retirer à ce moment-là.

### Points d'attention
- **Autorisations** : une version avec le calculateur seul déclarerait quand même la caméra, les photos et les notifications (`app.json`, bibliothèques), visibles sur la fiche du Play Store. Une raison de plus de diffuser les quatre fonctions ensemble.
- `tests/ui/version-diffusee.test.tsx` lit les adresses dans `app` et les textes dans `fr.json` : un nouvel écran ou un nouveau texte qui promet une fonction cachée le fait échouer.

### Comment tester
`npx jest tests/ui/version-diffusee src/fonctions`.

Contre-épreuve : seize défauts introduits un par un, quatorze détectés par ce fichier. Les deux autres : l'aide du scanner, déjà contrôlée par `scanner.test.tsx` ; la garde de `sauvegarde/importer`, sans effet visible, car l'écran renvoie de lui-même tant qu'aucun fichier n'est choisi.

Suite complète non lancée (QA).

## Revue + QA (2026-12-26)
Une seule passe pour les 019, 023 et 030, sur la tête de la branche, `develop` réuni (BUG-022).

**Verdict : vert pour les trois.** Aucun défaut bloquant ni important.

**Vérifié**
- **Version diffusée** : `__DEV__` faux et vrais interrupteurs. Dans le code d'un export Android de production, `__DEV__` vaut `false`, calculateur, atelier et batteries sont à `true`, sauvegarde à `false`, et l'écran de démonstration est fermé.
- **Sauvegarde introuvable** : ni onglet, ni ligne, ni texte. Ses deux adresses mènent à Plus, au lancement comme appli ouverte. Un rappel qui porterait son nom ouvre l'appli normalement.
- **Test des adresses** : trois faux écrans jamais déclarés (à la racine, sous un quad, dans `sauvegarde`) sont trouvés seuls et le font échouer. Un faux texte dans « Plus » aussi. Un faux texte dans le glossaire passait : point 1.
- **Premier lancement**, base vide : aucune demande de caméra, de photos ni de notifications, aucun rappel prévu. L'appli relit ses rappels au lancement, sans rien demander.
- **Parcours d'une traite** : build de neuf pièces, quad, batterie associée, première charge, relance. Aucune impasse, chaque retour testé mène au bon écran.
- Suite complète : 228 suites, 8 774 tests verts. Types, lint, expo-doctor (20/20) et construction verts.

**Ajouté** : `tests/ui/version-diffusee-revue.test.tsx`, 7 tests.

**Contre-épreuves** (code remis ensuite) : dix défauts, neuf détectés par ce fichier. Le dixième, la garde de `sauvegarde/importer` retirée, n'a pas d'effet visible : l'écran renvoie de lui-même à Plus.

| N° | Classe | Remarque |
|---|---|---|
| 1 | Mineur, corrigé | Les parties `glossaire`, `onglets` et `apparence` de `fr.json` n'étaient pas contrôlées. Un test lit maintenant tout le fichier, sauf la partie de la sauvegarde. |
| 2 | Mineur, corrigé | Douze avertissements de lint dans trois tests : onze imports ou variables inutiles et un import par défaut. |
| 3 | Mineur, au chef de projet | `npm run lint`, donc la CI, ne lit pas le dossier `tests` : ces avertissements n'apparaissent qu'avec `npx eslint .`. Proposition : `expo lint app src tests` dans `package.json`. |
| 4 | Mineur, au PO | Mots qu'un débutant ne comprendrait pas, jamais expliqués dans l'appli : FC, ESC, VTX, KV, « S », « C », « cycle », « Résistance interne ». Le bouton « Terrain » ne dit pas à l'écran qu'il change l'affichage. |
| 5 | Mineur, au PO | Bas de la liste des batteries : « Ces rappels t'aident… », alors qu'aucun rappel n'est affiché au-dessus. |
| 6 | Mineur, au PO | Liste des batteries vide : « Scanner » est proposé, et demande la caméra, avant qu'une étiquette existe. |

**Non vérifié** : essais sur appareil des trois fiches ; version installable, donc les vraies demandes du téléphone et le temps du premier lancement ; iPhone.
