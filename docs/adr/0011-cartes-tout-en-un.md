# ADR 0011 — Cartes tout-en-un : une seule pièce qui déclare les rôles qu'elle intègre

Date : 2026-12-25 — État : accepté

## Contexte
Le modèle prévoit une pièce par rôle. Une carte tout-en-un (AIO : FC + ESC, parfois + récepteur et VTX), courante en whoop, n'a qu'un poids et qu'un prix. La saisir en plusieurs pièces fausse les totaux ; la saisir en FC simple fait signaler l'ESC comme absent et empêche le contrôle 4. Même problème pour une unité vidéo vendue caméra + VTX, et pour une pile FC + ESC vendue en lot.

## Décision
**Une pièce physique = une pièce = une ligne de build.** Elle est rangée dans un rôle hôte et déclare, dans ses `caracteristiques`, les autres rôles qu'elle assure.

| Pièce hôte | `roles_integres` possibles | Champ ajouté, facultatif |
|---|---|---|
| `fc` (toute carte qui contient un FC) | `esc`, `vtx`, `recepteur` | `courant_continu_a` (par moteur), seulement avec `esc` |
| `vtx` | `camera` | `format`, seulement avec `camera` |

- Pas de nouvelle catégorie ni de nouveau rôle. Aucune autre catégorie n'a `roles_integres`.
- `s_min` / `s_max` et `entraxe_mm` de l'hôte valent pour toute la carte : ils ne sont pas répétés par rôle intégré.

### Poids et prix
Somme des lignes, inchangée : la carte compte une fois. Un rôle intégré n'est ni manquant ni « non compté ».

### Contrôles CAL-5
- **Contrôles 3 et 5** (entraxe, S) : sur les **pièces physiques** du build. Un rôle intégré n'ajoute pas de vérification et n'est pas « non vérifié » : la carte hôte est déjà contrôlée.
- **Contrôles 4 et 7** (courant ESC, format de caméra) : sur la **pièce qui assure le rôle**, soit la ligne de ce rôle, sinon l'hôte qui l'intègre. Donnée absente : « non vérifié ».
- Contrôles 1, 2, 6 et 8 : non concernés.

### Rôle à la fois intégré et posé à part
Cas réel (récepteur externe préféré à celui de la carte). C'est permis : les deux pièces sont à bord, donc les deux poids comptent, et la pièce posée à part l'emporte pour les contrôles 4 et 7.

### Remplacement dans une fiche quad (QUAD-3)
- La carte se remplace en entier, dans son rôle hôte : une ligne d'historique.
- AIO remplacée par un FC simple : les rôles qui ne sont plus assurés redeviennent vides et sont signalés ; le pilote ajoute les pièces.
- FC simple remplacé par une AIO : l'appli **propose** de retirer les pièces devenues en double, sans jamais le faire d'elle-même. Chaque retrait a sa ligne d'historique.
- L'instantané contient `caracteristiques`, donc les rôles intégrés au moment de la pose.

### Piles FC + ESC vendues en lot
- Poids publié **par carte** : deux pièces, `fc` et `esc` (cas général). Chaque carte reste remplaçable seule. Prix du lot : le saisir sur l'une des deux et 0 sur l'autre.
- Seul le poids **du lot** est publié : une pièce `fc` avec `roles_integres: ["esc"]`. Ne jamais répartir le poids à l'estime.

## Options écartées
- **Une ligne par rôle vers la même pièce** : poids et prix à dédoublonner partout, plusieurs lignes à tenir ensemble lors d'un remplacement.
- **Pièces fantômes à 0 g** : donnée fausse, et le moteur traite un poids nul comme manquant.
- **Nouvelle catégorie `aio`** : change les contraintes de rôle en base et permet un build avec AIO et FC en double.

## Conséquences
- **Aucun changement de table ni de migration** : tout tient dans le JSON `caracteristiques` (`piece_perso`) et `instantane` (`quad_piece`). Format de sauvegarde inchangé.
- Le modèle, le schéma du catalogue et le calcul du poids changent un peu, avant les contrôles (004) et les données whoops (008).
- Une AIO se trouve dans la catégorie FC : le choix d'un ESC doit le rappeler, et l'écran d'un build affiche « intégré à … » pour un rôle couvert.
- Une AIO ajoutée par le pilote sans déclarer ses rôles garde un poids juste, mais l'ESC reste signalé et le contrôle 4 « non vérifié » : le formulaire « Mes pièces » (014) doit proposer ces cases.
