# ADR 0004 — Moteur de calcul et de compatibilité en fonctions pures

Date : 2026-12-18 — État : proposé

## Contexte
Les calculs (section 7 de la fiche) et les 8 contrôles CAL-5 sont le cœur de la valeur et de la crédibilité. Ils doivent être exacts, expliqués, et leurs paramètres ajustables (D11).

## Décision
- Module `src/domaine` sans aucune dépendance à React Native ni Expo (règle de lint).
- Chaque fonction renvoie une estimation structurée : valeur, qualité (exacte, approchée, saisie, très approximative, manquante), données manquantes, clé d'explication.
- Un contrôle sans donnée est `non_verifie`, jamais `ok`.
- Tous les seuils et facteurs dans `src/domaine/parametres.ts`, valeurs issues de `docs/besoins.md` section 7.
- Paramètre `facteurCorrection` (1 par défaut) dans le temps de vol, pour le recalage V2.
- Tests en tableaux d'exemples calculés à la main ; couverture ≥ 95 % des lignes de `src/domaine`.

## Conséquences
- Calculs vérifiables sous Windows en quelques secondes.
- Un changement de valeur par le product-owner = une ligne dans `parametres.ts` + les tests concernés.
- Les écrans affichent la qualité et l'explication fournies par le moteur (principe « honnête sur les chiffres »).
