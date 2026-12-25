# 042 — Corrections et pièces du pilote, côté données

> **Attend le porteur** : choix M2, portée d'une correction. Fiche écrite sur la proposition par défaut (tous les builds). Ne pas commencer avant sa réponse.

- Taille : S (M si M2 change) — Écran : non — US : CAT-2, CAT-3
- Dépend de : 005, 009, 011. **À passer avant 014 et 015.**
- Statut : à faire

## But
Donner aux écrans des pièces prêtes à l'emploi : catalogue, pièces ajoutées et corrections du pilote réunis au même endroit.

Référence : **ADR 0012**, qui fait foi pour le détail.

## Dans ce ticket
1. Fonction pure qui fusionne une pièce du catalogue et sa correction.
2. Dépôt : enregistrer et effacer une correction, dans une transaction.
3. Module `src/pieces` : listes, recherche, fiche, build résolu.
4. `format.ts` : pour une correction, `caracteristiques` est contrôlé sans les règles entre champs.

Restent au 014 : écrans, formulaire, brouillon (ADR 0013), bornes de plausibilité. Au 015 : liste des builds en une requête, duplication.

## Critères d'acceptation, vérifiés par des tests

### Fusion
- [ ] XING2 2306 1755KV corrigé à 33,1 g : poids 33,1 g, toutes les autres valeurs du catalogue ; la valeur d'origine, 32,5 g, reste accessible.
- [ ] Le catalogue change une valeur non corrigée : la pièce la reçoit. La valeur corrigée reste.
- [ ] Champs liés (`s_min` et `s_max`, les deux tensions, les entraxes moteur d'un châssis) : si l'un est corrigé, tout le groupe vient de la correction.
- [ ] `roles_integres` et `poussee` présents dans une correction : ignorés.
- [ ] Résultat refusé par le schéma : caractéristiques du catalogue gardées, avec le poids et le prix du pilote.

### Enregistrement
- [ ] Corriger deux fois la même pièce : une seule ligne en base.
- [ ] Valeur égale à celle du catalogue : pas une correction. Champ vidé : rétabli. Plus aucune valeur ni prix : la ligne est effacée.
- [ ] Un prix seul suffit à garder la correction, y compris un prix de 0.
- [ ] Plusieurs lignes pour une même pièce (fichier modifié à la main) : la plus récente compte ; les autres sont effacées au prochain enregistrement.

### Listes et recherche
- [ ] Une pièce corrigée sort une seule fois, avec sa mention d'origine.
- [ ] Une pièce ajoutée sort quel que soit le filtre de taille, et la recherche la trouve sans accents ni casse.
- [ ] Pièce ajoutée puis retirée : absente des listes et de la recherche, présente dans les builds qui l'utilisent.
- [ ] Pièce abîmée en base : comptée à part, les autres sortent.
- [ ] Correction d'une pièce inconnue de ce catalogue : gardée en base et dans la sauvegarde, sans être affichée.

### Builds et quads
- [ ] Deux builds avec la même pièce corrigée : les deux suivent. Rétablir : les deux reprennent le catalogue.
- [ ] Un build renvoie à l'identifiant du catalogue ; le dépôt refuse de poser une correction. Un renvoi vers une correction, dans un fichier modifié à la main, mène à la pièce d'origine corrigée.
- [ ] L'instantané d'un quad ne change ni à la correction ni au rétablissement.
- [ ] Pièce introuvable ou illisible : signalée pour son rôle, le reste du build est rendu. **Sa ligne est gardée, avec une pièce vide**, jamais retirée : sinon les contrôles liraient l'ESC de la carte et diraient « ok » à tort (B1 du 038). Test : ESC à part introuvable et carte avec ESC intégré → contrôles 3, 4 et 5 « non vérifié », poids « manquante ».

### Base et sauvegarde
- [ ] Aucune migration, aucune nouvelle version de format, `reference-v1.json` inchangé.
- [ ] Corriger le seul courant d'une AIO : la correction est identique après export puis import.
- [ ] `npm run verifier` passe.

## Si le porteur choisit « seulement les prochains builds »
Voir l'ADR 0012 : chaque correction devient une version figée. Le ticket passe en M ; critères « Enregistrement » et « Builds » à réécrire, ajouts dans 014, 015 et 018, maquette à compléter.

## Hors périmètre
Tout écran, tout texte affiché, correction d'une pièce déjà montée sur un quad (022).
